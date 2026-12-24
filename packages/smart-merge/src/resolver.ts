import isMergeablePath from './utils/is-mergeable-path';
import { diffCommon } from '@/diff3';
import merge from '@/utils/merge';
import {
	readWithSize,
	REGRET_ERROR_MESSAGE,
	streamThreshold,
	writeWithSize,
} from '@hesprs/sync-engine-sdk/runtime';
import { binaryEquals, binaryToText, toBinary } from '@repo/shared/binary';
import { parseTimestamp } from '@repo/shared/miscellaneous';
import type { MergeOptions } from '@/utils/merge';
import type {
	Binary,
	ConflictResolver,
	FileStat,
	Fs,
	IndexedDBDatabase,
	StringKV,
} from '@hesprs/sync-engine-sdk';

type SmartMergeStoreSchema = Record<`base-text-${string}`, string>;
type SmartMergeStoreMeta = Record<string, never>;

const REGRET_ERROR = new Error(REGRET_ERROR_MESSAGE);

export default function smartMergeResolver(
	mergeOptions: MergeOptions,
	db: IndexedDBDatabase<SmartMergeStoreSchema, SmartMergeStoreMeta>,
	getNamespace: (localFs?: Fs, remoteFs?: Fs) => string,
): ConflictResolver {
	return async ({ local, remote, key, localFs, remoteFs, record }) => {
		const store = db.getStore(`base-text-${getNamespace(localFs, remoteFs)}`);

		const latestSide = local.mtime > remote.mtime ? 'local' : 'remote';
		const mergedStat: FileStat = {
			isDir: false,
			key,
			meta: async () => {
				const [
					{ mtime: _r, ctime: rc, ...remoteRest },
					{ mtime: _l, ctime: lc, ...localRest },
				] = await Promise.all([remote.meta(), local.meta()]);
				const remoteCtime = parseTimestamp(rc);
				const localCtime = parseTimestamp(lc);
				const result: StringKV = { mtime: String(Date.now()), ...localRest, ...remoteRest };
				const mergeCtime = () => {
					if (!remoteCtime && !localCtime) return;
					if (remoteCtime && localCtime) return Math.min(remoteCtime, localCtime);
					return remoteCtime || localCtime;
				};
				const ctime = mergeCtime();
				if (ctime) result.ctime = String(ctime);
				return result;
			},
			mtime: Math.max(local.mtime, remote.mtime),
			size: latestSide === 'local' ? local.size : remote.size, // Match the latest survive fallback size to prevent writeWithSize misfiring
			uid: 'dummy', // Doesn't matter
		};

		const getMergedBuffer = async (): Promise<
			| { type: 'latest'; side: 'local' | 'remote'; latest: Binary | ReadableStream<Binary> }
			| { type: 'merge'; localBuffer: Binary; remoteBuffer: Binary; mergedBuffer: Binary }
		> => {
			if (
				!isMergeablePath(key) ||
				local.size >= streamThreshold ||
				remote.size >= streamThreshold
			)
				return {
					latest: await (latestSide === 'local'
						? readWithSize(localFs, key, local)
						: readWithSize(remoteFs, key, remote)),
					side: latestSide,
					type: 'latest',
				};
			const [localBuffer, remoteBuffer, baseText] = await Promise.all([
				readWithSize(localFs, key, local) as Promise<Binary>,
				readWithSize(remoteFs, key, remote) as Promise<Binary>,
				store.get(key),
			]);
			if (binaryEquals(localBuffer, remoteBuffer)) {
				record.set(key, { isDir: false, local: local.uid, remote: remote.uid });
				throw REGRET_ERROR;
			}

			const localText = binaryToText(localBuffer);
			const remoteText = binaryToText(remoteBuffer);
			const mergedText = merge(
				{ a: localText, b: remoteText, o: baseText ?? commonBase(localText, remoteText) },
				mergeOptions,
			);
			const mergedBuffer = toBinary(mergedText);
			return { localBuffer, mergedBuffer, remoteBuffer, type: 'merge' };
		};
		const mergePromise = getMergedBuffer();
		const content = async (side: 'local' | 'remote') => {
			const result = await mergePromise;
			if (result.type === 'latest') {
				const { side: contentSide, latest } = result;
				if (contentSide === side) throw REGRET_ERROR;
				return latest;
			}
			const { localBuffer, remoteBuffer, mergedBuffer } = result;
			if (
				(side === 'local' && binaryEquals(localBuffer, mergedBuffer)) ||
				(side === 'remote' && binaryEquals(remoteBuffer, mergedBuffer))
			)
				throw REGRET_ERROR;
			return mergedBuffer;
		};
		const write = (side: 'local' | 'remote') =>
			Promise.resolve(
				writeWithSize(
					side === 'local' ? localFs : remoteFs,
					key,
					content(side),
					mergedStat,
				),
			).catch((error: unknown) => {
				if (error === REGRET_ERROR) return side === 'local' ? local.uid : remote.uid;
				throw error;
			});

		const [localUid, remoteUid] = await Promise.all([write('local'), write('remote')]);
		record.set(key, { isDir: false, local: localUid, remote: remoteUid });
	};
}

function commonBase(a: string, b: string): string {
	return diffCommon(a.split('\n'), b.split('\n'))
		.flatMap((segment) => (segment.type === 'common' ? segment.common : []))
		.join('\n');
}
