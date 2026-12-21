import { createVaultRequest, VaultFs } from '@/fs';
import { request } from '@/utils/native';
import { fnv1a } from '@repo/shared/crypto';
import { toError } from '@repo/shared/error';
import { computed, ref, STOP_PROPAGATION } from 'synthkernel';
import type { Dispatch } from './EventBus';
import type { Snippet, Translate } from './I18n';
import type { RecordStore } from './Storage';
import type { StrategyMapping, SyncOutcome } from './Sync';
import type { Events, Translations } from '@';
import type { BatchOptimizer, Fs, RootFs, VaultRequest } from '@/fs';
import type { ConflictResolver, Decider, Task, TaskFactory } from '@/sync';
import type { General, MaybePromise } from '@/types';
import type { Request } from '@/utils/native';
import type { App, ObsidianProtocolHandler, Plugin } from 'obsidian';
import type { Ref } from 'synthkernel';

type RejectableWrapper<T> = (value: T) => T | undefined;
type OrderedWrapperEntry<T> = { priority: number; apply: RejectableWrapper<T> };
export type RemoteRequestMiddlewareEntry = OrderedWrapperEntry<Request>;
export type LocalRequestMiddlewareEntry = OrderedWrapperEntry<VaultRequest>;
export type FsWrapperEntry = OrderedWrapperEntry<Fs>;

export type RemoteFsEntry = {
	instantiate: (request: Request) => RootFs;
	prettyName: () => string;
	checkConnection: (request: Request) => MaybePromise<void | Error>;
};
export type DeciderEntry = { decider: Decider; prettyName?: () => string };
export type ConflictResolverEntry = { prettyName: () => string; resolver: ConflictResolver };

type GeneralFn = (...args: ReadonlyArray<General>) => unknown;
type RejectableApply<F extends GeneralFn> = (...input: Parameters<F>) => ReturnType<F> | undefined;
type OrderedApplyEntry<F extends GeneralFn> = { apply: RejectableApply<F>; priority: number };

export type OptimizerEntry = OrderedApplyEntry<BatchOptimizer>;

export type ExecuteSync = (id: string, isCancelled: Ref<boolean>) => MaybePromise<SyncOutcome>;
export type TriggerEntry = {
	priority: number;
	execute: ExecuteSync;
	automatic: boolean;
	prettyName: () => string;
};

export type Infras = { localFs: Fs; remoteFs: Fs; record: RecordStore };

export default class Registrar {
	readonly root;
	private readonly cleanupCallbacks: Array<() => void> = [];
	private readonly localFsWrapperRegistry = new Set<FsWrapperEntry>();
	private readonly remoteFsWrapperRegistry = new Set<FsWrapperEntry>();
	private readonly localOptimizerRegistry = new Set<OptimizerEntry>();
	private readonly remoteOptimizerRegistry = new Set<OptimizerEntry>();
	private readonly remoteRequestMiddlewareRegistry = new Set<RemoteRequestMiddlewareEntry>();
	private readonly localRequestMiddlewareRegistry = new Set<LocalRequestMiddlewareEntry>();
	private readonly globalLockRegistry = ref(new Set<Ref<boolean>>(), { equals: () => false });
	private readonly remoteFsRegistry = new Map<string, RemoteFsEntry>();
	private readonly deciderRegistry = new Map<string, DeciderEntry>();
	private readonly triggerRegistry = new Map<string, TriggerEntry>();
	private readonly conflictResolverRegistry = new Map<string, ConflictResolverEntry>();
	private readonly protocolHandlerRegistry = new Map<string, ObsidianProtocolHandler>();

	declare readonly settings: { remoteFs: string; conflictResolver: string };
	declare readonly i18n: {
		pleaseSetBackend: string;
		backendNotInstalled: Snippet<string>;
		syncStrategyNotInstalled: Snippet<string>;
		conflictResolveStrategyNotInstalled: Snippet<string>;
	};
	private readonly isBusy = computed(() => [...this.globalLockRegistry()].some((fn) => fn()));
	private localFs?: Fs;
	private remoteFs?: Fs;

	constructor(
		private readonly ctx: {
			app: App;
			getRecordStore: (namespace: string) => Promise<RecordStore>;
			translate: Translate<Translations>;
			dispatch: Dispatch<Events>;
			registerObsidianProtocolHandler: Plugin['registerObsidianProtocolHandler'];
			registerCliHandler: Plugin['registerCliHandler'];
		},
	) {
		const {
			registerObsidianProtocolHandler: originalRgProtocol,
			registerCliHandler: originalRgCli,
			app,
		} = ctx;
		this.root = {
			conflictResolverRegistry: this.conflictResolverRegistry,
			createLocalFs: this.createLocalFs,
			createRemoteFs: this.createRemoteFs,
			decideTasks: this.decideTasks,
			deciderRegistry: this.deciderRegistry,
			getCheckConnection: this.getCheckConnection,
			getConflictResolver: this.getConflictResolver,
			getNamespace: this.getNamespace,
			getRequest: this.getRequest,
			getVaultRequest: this.getVaultRequest,
			initializeSync: this.initializeSync,
			isBusy: this.isBusy,
			optimizeLocal: this.optimizeLocal,
			optimizeRemote: this.optimizeRemote,
			reduceTriggers: this.reduceTriggers,
			registerCliHandler: (...args: Parameters<Plugin['registerCliHandler']>) => {
				originalRgCli(...args);
				return () => app.cli.unregisterHandler(args[0]);
			},
			registerConflictResolver: mapRegister(this.conflictResolverRegistry),
			registerCss: (css: string) => {
				const style = createEl('style', { text: css, type: 'text/css' });
				document.head.append(style);
				return () => style.remove();
			},
			registerDecider: mapRegister(this.deciderRegistry),
			registerGlobalLock: (locker: Ref<boolean>) => {
				const registry = this.globalLockRegistry;
				const set = registry();
				set.add(locker);
				registry(set);
				return () => {
					set.delete(locker);
					registry(set);
				};
			},
			registerLocalFsWrapper: setRegister(this.localFsWrapperRegistry),
			registerLocalOptimizer: setRegister(this.localOptimizerRegistry),
			registerLocalRequestMiddleware: setRegister(this.localRequestMiddlewareRegistry),
			registerObsidianProtocolHandler: (action: string, handler: ObsidianProtocolHandler) => {
				const registry = this.protocolHandlerRegistry;
				if (!registry.has(action))
					originalRgProtocol(action, (...args) => {
						registry.get(action)?.(...args);
					});
				registry.set(action, handler);
				return () => registry.set(action, () => {});
			},
			registerRemoteFs: mapRegister(this.remoteFsRegistry),
			registerRemoteFsWrapper: setRegister(this.remoteFsWrapperRegistry),
			registerRemoteOptimizer: setRegister(this.remoteOptimizerRegistry),
			registerRemoteRequestMiddleware: setRegister(this.remoteRequestMiddlewareRegistry),
			registerTrigger: mapRegister(this.triggerRegistry),
			remoteFsRegistry: this.remoteFsRegistry,
			requestUnlock: this.requestUnlock,
			triggerRegistry: this.triggerRegistry,
		};
	}

	private readonly getVaultRequest = () =>
		wrapInOrder(createVaultRequest(this.ctx.app), this.localRequestMiddlewareRegistry);

	private readonly createLocalFs = (newInstance = false) => {
		if (!newInstance && this.localFs) return this.localFs;
		const { vault } = this.ctx.app;
		return (this.localFs = wrapInOrder(
			new VaultFs(this.getVaultRequest(), vault.getName().normalize('NFC')),
			this.localFsWrapperRegistry,
		));
	};

	// Returns the instantiated Fs or error
	private readonly createRemoteFs = (
		newInstance = false,
		remoteFs = this.settings.remoteFs,
	): Fs | Error => {
		if (!newInstance && this.remoteFs) return this.remoteFs; // Ignore remoteFs
		const { translate } = this.ctx;
		if (!remoteFs) return new Error(translate('pleaseSetBackend'));
		const entry = this.remoteFsRegistry.get(remoteFs);
		if (!entry) return new Error(translate('backendNotInstalled', remoteFs));
		try {
			return (this.remoteFs = wrapInOrder(
				entry.instantiate(this.getRequest()),
				this.remoteFsWrapperRegistry,
			));
		} catch (error) {
			return toError(error);
		}
	};

	private readonly getRequest = () => wrapInOrder(request, this.remoteRequestMiddlewareRegistry);

	private readonly getCheckConnection = (remoteFs = this.settings.remoteFs) => {
		const { translate } = this.ctx;
		if (!remoteFs) throw new Error(translate('pleaseSetBackend'));
		const entry = this.remoteFsRegistry.get(remoteFs);
		if (!entry) throw new Error(translate('backendNotInstalled', remoteFs));
		return () => entry.checkConnection(this.getRequest());
	};

	private readonly decideTasks = (mapping: StrategyMapping, taskFactory: TaskFactory) => {
		const tasks: Array<Task> = [];
		for (const [key, { localStats, records, remoteStats }] of Object.entries(mapping)) {
			const { translate, dispatch } = this.ctx;
			const entry = this.deciderRegistry.get(key);
			if (!entry) throw new Error(translate('syncStrategyNotInstalled', key));
			dispatch(
				'logSync',
				`Strategy \`${key}\` in scope: local ${localStats.size} item(s), remote ${remoteStats.size} item(s), record ${records.size} item(s).`,
			);
			entry
				.decider({ localStats, records, remoteStats, taskFactory })
				.forEach((task) => tasks.push(task));
		}
		return tasks;
	};

	private readonly optimizeLocal: BatchOptimizer = (input) =>
		applyFirst(this.localOptimizerRegistry, input);
	private readonly optimizeRemote: BatchOptimizer = (input) =>
		applyFirst(this.remoteOptimizerRegistry, input);
	private readonly reduceTriggers = (
		triggers: Array<string>,
	): TriggerEntry & { trigger: string } => {
		let highest: (TriggerEntry & { trigger: string }) | undefined;
		for (const trigger of triggers) {
			const entry = this.triggerRegistry.get(trigger);
			if (!entry) continue;
			if (!highest || entry.priority > highest.priority) highest = { trigger, ...entry };
		}
		if (!highest) throw new Error('No trigger found!');
		return highest;
	};

	private readonly getConflictResolver = () => {
		const id = this.settings.conflictResolver;
		const resolver = this.conflictResolverRegistry.get(id);
		if (!resolver)
			throw new Error(this.ctx.translate('conflictResolveStrategyNotInstalled', id));
		return resolver.resolver;
	};

	private readonly getNamespace = <R extends Fs | undefined>(
		localFs?: Fs,
		remoteFs?: R,
	): R extends Fs ? string : string | Error => {
		localFs ??= this.createLocalFs();
		if (!remoteFs) {
			const fs = this.createRemoteFs();
			if (fs instanceof Error) return fs as never;
			remoteFs = fs as never;
		}
		return fnv1a(`${localFs.getUid()}~~${remoteFs.getUid()}`);
	};

	private readonly initializeSync = async (newInstance = true): Promise<Infras> => {
		const localFs = this.createLocalFs(newInstance);
		const remoteFs = this.createRemoteFs(newInstance);
		if (remoteFs instanceof Error) throw remoteFs;
		const namespace = this.getNamespace(localFs, remoteFs);
		const record = await this.ctx.getRecordStore(namespace);
		return { localFs, record, remoteFs };
	};

	private readonly requestUnlock = async (
		locker: Ref<boolean>,
		fn: () => MaybePromise<unknown>,
	) => {
		await untilFalse(this.isBusy, true);
		locker(true);
		await Promise.resolve(fn()).finally(() => locker(false));
	};

	readonly dispose = () => this.cleanupCallbacks.splice(0).forEach((fn) => fn());
}

function wrapInOrder<T>(initial: T, set: Set<OrderedWrapperEntry<T>>) {
	const middlewares: Record<number, Array<RejectableWrapper<T>>> = {};
	for (const { apply, priority } of set) {
		middlewares[priority] ??= [];
		middlewares[priority].push(apply);
	}
	let result = initial;
	for (const orders of Object.values(middlewares))
		for (const middleware of orders) {
			const wrapped = middleware(result);
			if (wrapped) {
				result = wrapped;
				break;
			}
		}
	return result;
}

function applyFirst<F extends GeneralFn>(set: Set<OrderedApplyEntry<F>>, ...input: Parameters<F>) {
	const middlewares: Record<number, Array<RejectableApply<F>>> = {};
	for (const { apply, priority } of set) {
		middlewares[priority] ??= [];
		middlewares[priority].push(apply);
	}
	for (const orders of Object.values(middlewares))
		for (const apply of orders) {
			const result = apply(...input);
			if (result) return result;
		}
	throw new Error('No qualified apply found!');
}

export function setRegister<T>(registry: Set<T>) {
	return (entry: T) => {
		registry.add(entry);
		return () => registry.delete(entry);
	};
}

function mapRegister<T>(registry: Map<string, T>) {
	return (key: string, entry: T) => {
		registry.set(key, entry);
		return () => registry.delete(key);
	};
}

function untilFalse(track: Ref<boolean>, stop = false) {
	if (!track()) return;
	return new Promise<void>((resolve) => {
		const unsub = track.subscribe((isTrue) => {
			if (isTrue) return;
			unsub();
			resolve();
			if (stop) return STOP_PROPAGATION;
		});
	});
}
