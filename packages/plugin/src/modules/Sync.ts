import { convertMoves, dehydrateTask, syncCancelledError, taskMap } from '@/sync';
import { NONE_STRATEGY, prepareGlobMatch } from '@/utils/glob-match';
import { REGRET_ERROR_MESSAGE } from '@/utils/pipe';
import { toError } from '@repo/shared/error';
import { createObj } from '@repo/shared/miscellaneous';
import { isSub } from '@repo/shared/path';
import { ref } from 'synthkernel';
import type { Dispatch, On } from './EventBus';
import type { Snippet, Translate } from './I18n';
import type { Infras } from './Registrar';
import type { Events, Translations } from '@';
import type { ListOptions, ListReporter } from '@/fs';
import type {
	ConflictResolver,
	Task,
	TaskFactory,
	TaskNames,
	TaskOptionsMap,
	TaskResult,
} from '@/sync';
import type {
	GlobStrategy,
	MaybePromise,
	Progress,
	RecordStat,
	RecordStatsMap,
	Stat,
	StatsMap,
	TogglableValue,
} from '@/types';
import type { GlobMatchResult } from '@/utils/glob-match';
import type { Ref } from 'synthkernel';

export type ExecutionOutcome = 'cancelled' | 'completed' | Error;
export type PlanningOutcome = 'cancelled' | 'noop' | Array<Task> | Error;
export type SyncOutcome = 'noop' | 'completed' | 'cancelled' | Error;

export type RemoteLister = (info: Infras & { reporter: ListReporter }) => MaybePromise<Array<Stat>>;
export type PlanningOptions = {
	remoteLister?: RemoteLister;
	conflictResolver?: ConflictResolver;
	detectMoves?: boolean;
	syncStrategy?: Array<GlobStrategy>;
};

// The "public interface" of a sync
export type SyncEvents = {
	syncInitialized: Infras & { match: (path: string) => GlobMatchResult; id: string };
	planningProgress: { progress: Progress; id: string };
	planningCompleted: { tasks: Array<Task>; id: string; confirm: boolean };
	executionStarted: { tasks: Array<Task>; id: string };
	executionProgress: { result: TaskResult; id: string };
	syncTerminated: { outcome: SyncOutcome; id: string };
};

// The events dispatched by low-level planning and execution, the trigger proxies those events to Sync Events
export type PlanningInternalEvents = {
	planningInitialized: Infras & { match: (path: string) => GlobMatchResult };
	remoteWalkProgress: Progress;
	planningOutcome: PlanningOutcome;
};
export type ExecutionInternalEvents = {
	executionStarted: Array<Task>;
	taskResult: TaskResult;
	executionOutcome: ExecutionOutcome;
};

export default class Sync {
	constructor(
		private readonly ctx: {
			dispatch: Dispatch<Events>;
			initializeSync: () => Promise<Infras>;
			on: On<Events>;
			translate: Translate<Translations>;
			getConflictResolver: () => ConflictResolver;
			decideTasks: (mapping: StrategyMapping, factory: TaskFactory) => Array<Task>;
		},
	) {}

	declare readonly events: {
		syncCanceled: undefined;
		syncStarted: { isCancelled: Ref<boolean>; trigger: string; id: string };
	} & SyncEvents;
	declare readonly settings: { maxFileSize: TogglableValue; syncStrategy: Array<GlobStrategy> };
	declare readonly i18n: { xOperationsFailed: Snippet<number> };

	private readonly postProcess: PostProcess = ({ local, records, remote }) => {
		const { enabled, value } = this.settings.maxFileSize;
		if (!enabled) return { local, records, remote };
		const oversized = new Set<string>();
		for (const stat of [...local, ...remote])
			if (!stat.isDir && stat.size > value) oversized.add(stat.key);
		if (oversized.size === 0) return { local, records, remote };
		const keep = ({ key }: Stat) => !oversized.has(key);
		return {
			local: local.filter(keep),
			records: records.filter(([key]) => !oversized.has(key)),
			remote: remote.filter(keep),
		};
	};

	private readonly planSync = async (
		isCancelled = ref(false),
		dispatch?: Dispatch<PlanningInternalEvents>,
		options: PlanningOptions = {},
	): Promise<PlanningOutcome> => {
		const { settings, ctx, postProcess } = this;
		const { initializeSync, getConflictResolver, decideTasks, dispatch: dispatchGlobal } = ctx;
		let outcome!: PlanningOutcome;
		try {
			const {
				remoteLister = async ({ remoteFs, record, reporter, localFs }) => {
					try {
						return await remoteFs.list('/', reporter);
					} catch (error) {
						if (await remoteFs.exists('/')) throw error;
						dispatchGlobal('logSync', 'Remote root deleted, recreating.');
						record.clear();
						await remoteFs.mkdir(
							'/',
							{
								isDir: true,
								key: '/',
								meta: async () => (await localFs.stat('/')).meta(),
							},
							true,
						);
						return [];
					}
				},
				conflictResolver = getConflictResolver(),
				detectMoves = true,
				syncStrategy = settings.syncStrategy,
			} = options;

			const infras = await initializeSync();
			if (isCancelled()) throw syncCancelledError;

			const { record: recordStore, localFs } = infras;
			const match = prepareGlobMatch(syncStrategy);
			dispatch?.('planningInitialized', { ...infras, match });

			const { mapping, recordList } = await list({
				listLocal: (reporter) => localFs.list('/', reporter),
				listRecord: () => recordStore.entries(),
				listRemote: (reporter) =>
					remoteLister({
						...infras,
						reporter: (progress) => {
							dispatch?.('remoteWalkProgress', progress);
							return reporter(progress);
						},
					}),
				match,
				postProcess,
			});
			if (isCancelled()) throw syncCancelledError;

			const taskFactory = createTaskFactory({
				baseOptions: infras,
				resolver: conflictResolver,
			});
			let tasks = decideTasks(mapping, taskFactory);

			if (detectMoves) {
				const initialTasks = tasks.length;
				tasks = convertMoves(tasks, new Map(recordList));
				const convertedTasks = initialTasks - tasks.length;
				if (convertedTasks)
					dispatchGlobal(
						'logSync',
						`Discovered and converted ${convertedTasks} move task(s).`,
					);
			}

			dispatchGlobal('logSync', `Planning finished with ${tasks.length} task(s).`);

			const [nonDisplayableTasks, displayableTasks] = partition(
				tasks,
				(task) => task.name === 'addRecord' || task.name === 'removeRecord',
			);
			if (nonDisplayableTasks.length) nonDisplayableTasks.forEach((task) => task.exec());
			if (!displayableTasks.length) return (outcome = 'noop');
			return (outcome = displayableTasks);
		} catch (error) {
			return (outcome = isCancelled() ? 'cancelled' : toError(error));
		} finally {
			dispatch?.('planningOutcome', outcome);
		}
	};

	private readonly executeTasks = async (
		tasks: Array<Task>,
		isCancelled = ref(false),
		dispatch?: Dispatch<ExecutionInternalEvents>,
	): Promise<ExecutionOutcome> => {
		const { translate } = this.ctx;
		sortTasks(tasks);
		dispatch?.('executionStarted', tasks);

		// Concurrency control, task ordering, and whatever things are handled by middlewares and optimizers, not here
		let failedCount = 0;
		await Promise.all(
			tasks.map(async (task) => {
				const emit = (result: TaskResult['type'], error?: Error) =>
					dispatch?.('taskResult', dehydrateTask(task, result as never, error as never));
				try {
					await task.exec();
					emit('succeeded');
				} catch (error_) {
					if (isCancelled()) {
						emit('cancelled');
						return;
					}
					const error = toError(error_);
					if (error.message === REGRET_ERROR_MESSAGE) {
						emit('succeeded');
						return;
					}
					failedCount++;
					emit('failed', error);
				}
			}),
		);

		const outcome = isCancelled()
			? 'cancelled'
			: failedCount
				? new Error(translate('xOperationsFailed', failedCount))
				: 'completed';

		dispatch?.('executionOutcome', outcome);
		return outcome;
	};

	readonly root = { executeTasks: this.executeTasks, planSync: this.planSync };
}

function createTaskFactory({
	baseOptions,
	resolver,
}: {
	baseOptions: Infras;
	resolver: ConflictResolver;
}): TaskFactory {
	return (<N extends TaskNames>(name: N, options: TaskOptionsMap[N]) => {
		const task =
			name === 'resolveConflict'
				? new taskMap[name]({ ...options, ...baseOptions, resolver } as never)
				: new taskMap[name]({ ...options, ...baseOptions } as never);
		return task;
	}) as TaskFactory;
}

function partition<T, U extends T>(
	items: ReadonlyArray<T>,
	predicate: (item: T, index: number) => item is U,
): [Array<U>, Array<Exclude<T, U>>] {
	const truthy: Array<T> = [];
	const falsy: Array<T> = [];
	for (let i = 0; i < items.length; i++) (predicate(items[i], i) ? truthy : falsy).push(items[i]);
	return [truthy as Array<U>, falsy as Array<Exclude<T, U>>];
}

function sortTasks(tasks: Array<Task>) {
	const region = (task: Task) => {
		const isFolder = task.local?.isDir === true || task.remote?.isDir === true;
		if (task.name === 'removeLocal' || task.name === 'removeRemote') return isFolder ? 3 : 0;
		if (task.name === 'createLocalDir' || task.name === 'createRemoteDir') return 1;
		return task.name === 'moveLocal' || task.name === 'moveRemote' ? 2 : 4;
	};
	tasks.sort((a, b) => {
		const aRegion = region(a);
		const bRegion = region(b);
		if (aRegion !== bRegion) return aRegion - bRegion;
		if (aRegion === 3) return b.key.length - a.key.length;
		if (aRegion === 1 || aRegion === 2) return a.key.length - b.key.length;
		return 0;
	});
}

type ReporterLister = (reporter: ListReporter) => MaybePromise<Array<Stat>>;
type Lists = { local: Array<Stat>; remote: Array<Stat>; records: Array<[string, RecordStat]> };
type PostProcess = (lists: Lists) => Lists;
export type StrategyMapping = Record<
	string,
	{ localStats: StatsMap; remoteStats: StatsMap; records: RecordStatsMap }
>;
async function list({
	listLocal,
	listRecord,
	listRemote,
	match,
	postProcess,
}: {
	listLocal: ReporterLister;
	listRemote: ReporterLister;
	listRecord: () => Array<[string, RecordStat]>;
	match: (path: string) => GlobMatchResult;
	postProcess: PostProcess;
}) {
	const matchCache = createObj<Dict<GlobMatchResult>>();
	const cachedMatch = (path: string): GlobMatchResult => {
		const cache = matchCache[path];
		if (cache) return cache;
		const result = match(path);
		matchCache[path] = result;
		return result;
	};
	const keptProbes = new Set<string>();
	const separateProbes = { local: new Set<string>(), remote: new Set<string>() };
	const mapping: StrategyMapping = {};
	const ensureStrategy = (strategy: string) =>
		(mapping[strategy] ??= {
			localStats: new Map(),
			records: new Map(),
			remoteStats: new Map(),
		});
	const reporter = ({ current }: { current: string }, side: 'local' | 'remote'): ListOptions => {
		const { advance, strategy } = cachedMatch(current);
		if (advance) {
			if (strategy === NONE_STRATEGY) separateProbes[side].add(current);
			return 'advance';
		}
		if (strategy === NONE_STRATEGY) return 'exclude';
		return 'include';
	};
	const organizer = (stats: Array<Stat>, side: 'local' | 'remote') => {
		const probes = separateProbes[side];
		const content = stats.filter(({ key }) => !probes.has(key));
		if (content.length === 0) return;
		for (const probe of probes)
			if (content.some(({ key }) => isSub(probe, key, false))) keptProbes.add(probe);
	};
	const synthesizer = (stats: Array<Stat>, side: 'local' | 'remote') => {
		const pruned = stats.filter(
			({ key }) => !separateProbes[side].has(key) || keptProbes.has(key),
		);
		for (const stat of pruned) {
			const { key } = stat;
			const { strategy } = cachedMatch(key);
			ensureStrategy(strategy);
			mapping[strategy][`${side}Stats`].set(key, stat);
		}
	};
	const recordSynthesizer = (records: Array<[string, RecordStat]>) =>
		records.forEach(([key, stat]) => {
			const { strategy } = match(key);
			if (strategy === NONE_STRATEGY && !keptProbes.has(key)) return;
			ensureStrategy(strategy);
			mapping[strategy].records.set(key, stat);
		});
	// Getting records must be after remote listing, since remote listing may modify records
	const listRemoteAndRecord = async () => ({
		// oxlint-disable sort-keys
		remoteList: await listRemote((prog) => reporter(prog, 'remote')),
		recordList: listRecord(),
		// oxlint-enable sort-keys
	});
	const [localList, { recordList, remoteList }] = await Promise.all([
		listLocal((prog) => reporter(prog, 'local')),
		listRemoteAndRecord(),
	]);
	const { local, records, remote } = postProcess({
		local: localList,
		records: recordList,
		remote: remoteList,
	});
	organizer(local, 'local');
	organizer(remote, 'remote');
	synthesizer(local, 'local');
	synthesizer(remote, 'remote');
	recordSynthesizer(records);
	return { localList, mapping, recordList, remoteList };
}
