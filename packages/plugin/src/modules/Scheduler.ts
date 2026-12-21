import { NONE_STRATEGY, prepareGlobMatch } from '@/utils/glob-match';
import { ref } from 'synthkernel';
import type { Dispatch, On } from './EventBus';
import type { SyncStage } from './Observability';
import type { TriggerEntry } from './Registrar';
import type { SyncOutcome } from './Sync';
import type { Events } from '@';
import type { GlobStrategy, MaybePromise, TogglableValue } from '@/types';
import type { App, EventRef, TAbstractFile } from 'obsidian';
import type { Computed, Ref } from 'synthkernel';

type SyncRequest = { trigger: string; resolve: (result: SyncOutcome) => void };

export default class Scheduler {
	private readonly pendingRequests: Array<SyncRequest> = [];
	private readonly cleanupCallbacks: Array<() => void> = [];
	private readonly isSyncing = ref(false);
	private isScheduling = false;
	private lastSyncAt = 0;
	private realtimeSyncTimer?: number;
	private scheduledSyncTimer?: number;
	private startupSyncTimer?: number;

	constructor(
		private readonly ctx: {
			syncStage: Ref<SyncStage>;
			registerEvent: (ref: EventRef) => void;
			reduceTriggers: (triggers: Array<string>) => TriggerEntry & { trigger: string };
			app: App;
			isBusy: Computed<boolean>;
			dispatch: Dispatch<Events>;
			on: On<Events>;
			triggerRegistry: Map<string, TriggerEntry>;
			registerGlobalLock: (locker: Ref<boolean>) => () => void;
			requestUnlock: (locker: Ref<boolean>, fn: () => MaybePromise<unknown>) => Promise<void>;
		},
	) {}

	declare settings: {
		startupSync: TogglableValue;
		scheduledSync: TogglableValue;
		realtimeSync: TogglableValue;
		focusSync: TogglableValue;
		syncStrategy: Array<GlobStrategy>;
		avoidAutoSyncWhenOffline: boolean;
	};

	readonly start = () => {
		const { app, registerEvent, on, registerGlobalLock } = this.ctx;
		const { workspace, vault } = app;
		const { scheduledSync, startupSync } = this.settings;
		this.cleanupCallbacks.push(
			registerGlobalLock(this.isSyncing),
			on('pluginInitialized', () => {
				workspace.onLayoutReady(() => {
					registerEvent(vault.on('create', this.onChange));
					registerEvent(vault.on('delete', this.onChange));
					registerEvent(vault.on('modify', this.onChange));
					registerEvent(vault.on('rename', this.onChange));
				});
				window.addEventListener('focus', this.onFocus);
				document.addEventListener('visibilitychange', this.onFocus);
				const schedule = () => {
					if (scheduledSync.enabled) this.startScheduledSync();
				};
				if (startupSync.enabled)
					this.startupSyncTimer = window.setTimeout(() => {
						void Promise.resolve(this.requestSync('startup')).finally(schedule);
					}, startupSync.value);
				else schedule();
				this.cleanupCallbacks.push(() => {
					window.removeEventListener('focus', this.onFocus);
					document.removeEventListener('visibilitychange', this.onFocus);
					if (this.realtimeSyncTimer) {
						window.clearTimeout(this.realtimeSyncTimer);
						this.realtimeSyncTimer = undefined;
					}
					if (this.startupSyncTimer) {
						window.clearTimeout(this.startupSyncTimer);
						this.startupSyncTimer = undefined;
					}
					this.stopScheduledSync();
				});
			}),
		);
	};

	private readonly requestSync = (trigger: string): MaybePromise<SyncOutcome> => {
		const { dispatch, triggerRegistry } = this.ctx;
		const entry = triggerRegistry.get(trigger);
		if (!entry) return new Error('Trigger not found!');
		if (!navigator.onLine && this.settings.avoidAutoSyncWhenOffline && entry.automatic) {
			dispatch('logGeneral', `Skipped offline auto sync with trigger \`${trigger}\`.`);
			return new Error('Device is offline!');
		}
		return new Promise((resolve) => {
			this.pendingRequests.push({ resolve, trigger });
			this.scheduleFlush();
		});
	};

	private readonly startScheduledSync = () => {
		if (this.scheduledSyncTimer) window.clearInterval(this.scheduledSyncTimer);
		this.scheduledSyncTimer = window.setInterval(
			() => void this.requestSync('interval'),
			this.settings.scheduledSync.value,
		);
	};

	private readonly stopScheduledSync = () => {
		if (this.scheduledSyncTimer) {
			window.clearInterval(this.scheduledSyncTimer);
			this.scheduledSyncTimer = undefined;
		}
	};

	private readonly onFocus = () => {
		const { enabled, value } = this.settings.focusSync;
		// `visibilitychange` also fires when the app goes to the background
		if (!enabled || document.visibilityState === 'hidden') return;
		if (this.isSyncing() || Date.now() - this.lastSyncAt < value) return;
		this.lastSyncAt = Date.now();
		void this.requestSync('focus');
	};

	private readonly onChange = ({ path }: TAbstractFile, old?: string) => {
		if (this.ctx.syncStage() === 'executing') return;
		const { realtimeSync, syncStrategy } = this.settings;
		if (!realtimeSync.enabled) return;

		const match = prepareGlobMatch(syncStrategy);
		if (
			match(path).strategy === NONE_STRATEGY &&
			!(old && match(old).strategy !== NONE_STRATEGY)
		)
			return;

		if (this.realtimeSyncTimer) window.clearTimeout(this.realtimeSyncTimer);
		this.realtimeSyncTimer = window.setTimeout(
			() => void this.requestSync('realtime'),
			realtimeSync.value,
		);
	};

	private readonly scheduleFlush = () => {
		if (this.pendingRequests.length === 0 || this.isScheduling) return;
		this.isScheduling = true;
		void this.ctx.requestUnlock(this.isSyncing, () => {
			this.isScheduling = false;
			return this.flush();
		});
	};

	private readonly flush = async () => {
		const { reduceTriggers, dispatch, on } = this.ctx;
		const batch = this.pendingRequests.splice(0);
		const triggers = batch.map(({ trigger }) => trigger);
		const { trigger, execute } = reduceTriggers(triggers);
		const id = crypto.randomUUID();
		const isCancelled = ref(false);
		const cleanup = on('syncCanceled', () => isCancelled(true));
		dispatch('syncStarted', { id, isCancelled, trigger });
		const result = await execute(id, isCancelled);
		cleanup();
		// The minimum gap of focus sync is measured from the end of any sync
		this.lastSyncAt = Date.now();
		for (const request of batch) request.resolve(result);
	};

	readonly root = {
		isSyncing: this.isSyncing,
		requestSync: this.requestSync,
		startScheduledSync: this.startScheduledSync,
		stopScheduledSync: this.stopScheduledSync,
	};

	readonly dispose = () => {
		this.cleanupCallbacks.splice(0).forEach((fn) => fn());
		if (this.isSyncing()) this.ctx.dispatch('syncCanceled');
		while (this.pendingRequests.length > 0) this.pendingRequests.shift()?.resolve('cancelled');
	};
}
