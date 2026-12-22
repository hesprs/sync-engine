import { TEMP_FOLDER } from './request';
import { parseTimestamp } from '@repo/shared/miscellaneous';
import type { ListReporter, RootFs } from '../interface';
import type { VaultRequest } from './request';
import type { Binary, FileStat, MaybePromise, Stat, StringKV } from '@/types';
import type { DataWriteOptions } from 'obsidian';

const MAX_WRITE_TRIAL = 5;

async function getFileUid(fs: VaultFs, key: string): Promise<string>;
async function getFileUid(
	fs: VaultFs,
	key: string,
	expectedSize: number,
): Promise<string | undefined>;
async function getFileUid(
	fs: VaultFs,
	key: string,
	expectedSize?: number,
): Promise<string | undefined> {
	const stat = await fs.stat(key);
	if (stat.isDir) throw new Error(`File "${key}" not found!`);
	if (expectedSize !== undefined && stat.size !== expectedSize) return;
	return stat.uid;
}

function extractTimes({ mtime, ctime }: StringKV): DataWriteOptions {
	return { ctime: parseTimestamp(ctime), mtime: parseTimestamp(mtime) };
}

export default class VaultFs implements RootFs {
	constructor(
		private readonly request: VaultRequest,
		private readonly name: string,
	) {}

	getUid(): string {
		return `obsidian-vault~${this.name}`;
	}

	read(key: string): Promise<Binary> {
		return this.request(key);
	}

	readStream(key: string, { size }: FileStat) {
		return this.request(key, { method: 'GET_STREAM', size });
	}

	async write(key: string, value: MaybePromise<Binary>, stat: FileStat): Promise<string> {
		// https://forum.obsidian.md/t/android-newly-written-note-reads-back-as-0-bytes-for-minutes-to-hours-then-content-reappears-fuse-writeback-cache-staleness-on-sdcard/118378
		value = await value;
		let uid: string | undefined;
		let trial = 0;
		do {
			await this.request(key, { method: 'PUT', value, ...extractTimes(await stat.meta()) });
			uid = await getFileUid(this, key, value.byteLength);
			trial++;
		} while (!uid && trial < MAX_WRITE_TRIAL);
		if (!uid) throw new Error('File write fails repeatedly, this is a known Android bug.');
		return uid;
	}

	async writeStream(
		key: string,
		value: MaybePromise<ReadableStream<Binary>>,
		stat: FileStat,
	): Promise<string> {
		value = await value;
		const tempPath = `${TEMP_FOLDER}/${crypto.randomUUID()}.part`;
		const reader = value.getReader();
		if (!(await this.exists(TEMP_FOLDER))) await this.mkdir(TEMP_FOLDER);
		try {
			const metaPromise = stat.meta();
			const removePromise = this.removeIfExist(key);
			while (true) {
				const result = await reader.read();
				if (result.done) break;
				await this.request(tempPath, { method: 'APPEND', value: result.value });
			}
			const times = extractTimes(await metaPromise);
			if (Object.values(times).some(Boolean))
				await this.request(tempPath, {
					method: 'APPEND',
					value: new Uint8Array(0),
					...times,
				});
			await removePromise;
			await this.move(tempPath, key);
			return await getFileUid(this, key);
		} catch (error) {
			await Promise.all([
				reader.cancel(),
				this.request(tempPath, {
					ignoreCancellation: true,
					method: 'DELETE',
					trash: 'permanent',
				}),
			]).catch(() => {});
			throw error;
		} finally {
			reader.releaseLock();
		}
	}

	delete(key: string): Promise<void> {
		return this.request(key, { method: 'DELETE' });
	}

	async move(oldKey: string, newKey: string): Promise<void> {
		await this.removeIfExist(newKey);
		return this.request(oldKey, { destination: newKey, method: 'MOVE' });
	}

	mkdir(key: string): Promise<void> {
		return this.request(key, { method: 'MKDIR' }); // DataAdapter.mkdir is recursive
	}

	exists(key: string) {
		return this.request(key, { method: 'EXISTS' });
	}

	async list(key: string, reporter: ListReporter): Promise<Array<Stat>> {
		const result: Array<Stat> = [];
		let completed = 1;
		let total = 1;
		const visit = async (dir: string) => {
			// https://github.com/hesprs/sync-engine/issues/222
			const { files, folders } = await this.request(dir, { cached: false, method: 'LIST' });
			completed++;
			total += files.length + folders.length;
			await Promise.all([
				...files.map(async (p) => {
					if ((await reporter({ completed, current: p, total })) === 'exclude') {
						completed++;
						return;
					}
					result.push(await this.stat(p));
					completed++;
				}),
				...folders.map(async (p) => {
					const report = await reporter({ completed, current: p, total });
					if (report !== 'advance') completed++;
					if (report === 'exclude') return;
					result.push({
						isDir: true,
						key: p,
						meta: () =>
							this.request(p, { method: 'STAT' }).then(({ mtime, ctime }) => ({
								ctime: String(ctime),
								mtime: String(mtime),
							})),
					});
					if (report === 'include') return;
					await visit(p);
				}),
			]);
		};
		await visit(key);
		return result;
	}

	async stat(key: string): Promise<Stat> {
		const { type, mtime, size, ctime } = await this.request(key, { method: 'STAT' });
		const meta = () => ({ ctime: String(ctime), mtime: String(mtime) });
		return type === 'file'
			? { isDir: false, key, meta, mtime, size, uid: `${mtime}~${size}` }
			: { isDir: true, key, meta };
	}

	removeIfExist(key: string) {
		return this.exists(key).then((exists) => {
			if (exists) return this.delete(key);
		});
	}
}
