import { constructSyncIcon } from '@/components/construct-icon';
import MobileHeaderActions from '@/components/mobile-header-action';
import { describeError, toError } from '@repo/shared/error';
import { stripEndSlash } from '@repo/shared/path';
import { Notice, Platform } from 'obsidian';
import { ref } from 'synthkernel';
import type { Dispatch, On } from './EventBus';
import type { Translate } from './I18n';
import type { SyncOutcome } from './Sync';
import type { Events, Translations } from '@';
import type { SyncIconOptions } from '@/components/construct-icon';
import type { MaybePromise, Progress } from '@/types';
import type { App, Command, Plugin } from 'obsidian';
import type { Computed, Ref } from 'synthkernel';

export type SyncStage =
	| 'none'
	| 'planning'
	| 'awaitingConfirmation'
	| 'executing'
	| 'completed'
	| 'noop'
	| 'cancelled'
	| 'failed';

export default class Observability {
	private readonly syncStage = ref<SyncStage>('none');
	private readonly planningProgress = ref<Progress>({ completed: 0, total: 1 });
	private readonly executionProgress = ref<Progress>({ completed: 0, total: 0 });
	private readonly cleanupCallbacks: Array<() => void> = [];

	// Icons
	private updateRibbon?: (options: SyncIconOptions) => void;
	private readonly mobileActions;
	private updateStatusBar?: (options: SyncIconOptions) => void;

	declare readonly settings: { exportLogsDirectory: string };
	declare readonly i18n: {
		startSync: string;
		startNonInteractiveSync: string;
		stopSync: string;
		openSyncView: string;
		exportLogsToFile: string;
		exportLogsFailed: string;
		idle: string;
	};

	constructor(
		private readonly ctx: {
			addStatusBarItem: () => HTMLElement;
			on: On<Events>;
			translate: Translate<Translations>;
			isBusy: Computed<boolean>;
			isSyncing: Ref<boolean>;
			dispatch: Dispatch<Events>;
			requestSync: (trigger: string) => MaybePromise<SyncOutcome>;
			openSyncView: () => Promise<void>;
			addCommand: (command: Command) => Command;
			addRibbonIcon: Plugin['addRibbonIcon'];
			getLogs: () => string;
			app: App;
		},
	) {
		const { translate, app, openSyncView } = ctx;
		this.mobileActions = new MobileHeaderActions(app, () => void openSyncView(), translate);
	}

	readonly start = () => {
		const {
			ctx,
			syncStage,
			cleanupCallbacks,
			planningProgress,
			executionProgress,
			setupCommands,
			setupStatus,
			setupRibbon,
			setupMobileAction,
		} = this;
		const { on } = ctx;
		let totalSyncTasks = 0;
		let completedTasks = 0;

		setupCommands();
		setupStatus();
		setupRibbon();
		setupMobileAction();

		cleanupCallbacks.push(
			on('syncStarted', () => syncStage('planning')),
			on('planningCompleted', ({ confirm }) => {
				if (confirm) syncStage('awaitingConfirmation');
				else syncStage('executing');
			}),
			on('executionStarted', ({ tasks }) => {
				totalSyncTasks = tasks.length;
				completedTasks = 0;
				executionProgress({ completed: 0, total: totalSyncTasks });
				syncStage('executing');
			}),
			on('planningProgress', ({ progress }) => planningProgress(progress)),
			on('executionProgress', ({ result }) => {
				if (result.type !== 'succeeded') return;
				completedTasks += 1;
				executionProgress({ completed: completedTasks, total: totalSyncTasks });
			}),
			on('syncTerminated', ({ outcome }) => {
				if (outcome instanceof Error) syncStage('failed');
				else syncStage(outcome);
				planningProgress({ completed: 0, total: 1 });
				executionProgress({ completed: 0, total: 0 });
			}),
			syncStage.subscribe(
				(stage) => {
					let icon: SyncIconOptions;
					const { updateRibbon, updateStatusBar } = this;
					if (stage === 'planning' || stage === 'executing')
						icon = { auxiliary: false, spinning: true };
					else if (stage === 'none') icon = { auxiliary: false, spinning: false };
					else icon = { auxiliary: stage, spinning: false };
					updateRibbon?.(icon);
					updateStatusBar?.(icon);
					this.mobileActions.update(translateAction(stage));
				},
				{ immediate: true },
			),
		);
	};

	private readonly setupCommands = () => {
		const { translate, isBusy, isSyncing, requestSync, dispatch, openSyncView, addCommand } =
			this.ctx;
		[
			{
				checkCallback: (checking: boolean) => {
					if (checking) return !isBusy();
					void requestSync('manual');
				},
				icon: 'refresh-cw',
				id: 'start-sync',
				name: translate('startSync'),
			},
			{
				checkCallback: (checking: boolean) => {
					if (checking) return !isBusy();
					void requestSync('nonInteractiveManual');
				},
				icon: 'refresh-ccw-dot',
				id: 'start-non-interactive-sync',
				name: translate('startNonInteractiveSync'),
			},
			{
				checkCallback: (checking: boolean) => {
					if (checking) return isSyncing();
					dispatch('syncCanceled');
				},
				icon: 'x-circle',
				id: 'stop-sync',
				name: translate('stopSync'),
			},
			{
				checkCallback: (checking: boolean) => {
					if (checking) return isSyncing();
					void openSyncView();
				},
				icon: 'activity',
				id: 'open-sync-overview',
				name: translate('openSyncView'),
			},
			{
				callback: () => void this.exportLogs(),
				icon: 'scroll-text',
				id: 'export-logs',
				name: translate('exportLogsToFile'),
			},
		].forEach(addCommand);
	};

	private readonly setupStatus = () => {
		const { addStatusBarItem, openSyncView } = this.ctx;
		const statusEl = addStatusBarItem();
		statusEl.onClickEvent(() => void openSyncView());
		statusEl.addClass('mod-clickable');
		this.updateStatusBar = constructSyncIcon(statusEl.createSpan());
	};

	private readonly setupRibbon = () => {
		const { translate, addRibbonIcon } = this.ctx;
		const icon = addRibbonIcon('refresh-cw', translate('startSync'), () => {
			const { isSyncing, requestSync, openSyncView } = this.ctx;
			if (isSyncing()) void openSyncView();
			else void requestSync('manual');
		});
		icon.empty();
		this.updateRibbon = constructSyncIcon(icon.createDiv());
	};

	private readonly setupMobileAction = () => {
		if (!Platform.isMobile) return;
		const { syncStage, cleanupCallbacks, ctx, mobileActions } = this;
		const { workspace } = ctx.app;
		cleanupCallbacks.push(() => mobileActions.cleanup());
		const updateActions = () => mobileActions.update(translateAction(syncStage()));
		workspace.onLayoutReady(() => {
			const leafRef = workspace.on('active-leaf-change', updateActions);
			const layoutRef = workspace.on('layout-change', updateActions);
			cleanupCallbacks.push(() => {
				workspace.offref(leafRef);
				workspace.offref(layoutRef);
			});
			updateActions();
		});
	};

	private readonly exportLogs = async () => {
		const { getLogs, app, dispatch, translate } = this.ctx;
		const { adapter } = app.vault;
		const log = getLogs();
		const timestamp = new Date().toISOString().replaceAll(/[:.]/gu, '-');
		const fileName = `${timestamp}.md`;
		const { exportLogsDirectory } = this.settings;
		const filePath = `${exportLogsDirectory === '/' ? '' : exportLogsDirectory}${fileName}`;
		const nativePath = stripEndSlash(exportLogsDirectory);
		try {
			if (!(await adapter.exists(nativePath))) await adapter.mkdir(nativePath); // DataAdapter.mkdir is recursive
			const file = await app.vault.create(filePath, log);
			await app.workspace.getLeaf().openFile(file);
		} catch (error) {
			const parsedError = toError(error);
			new Notice(`${translate('exportLogsFailed')}: ${parsedError.message}`);
			dispatch('errorGeneral', describeError(parsedError, 'Export log failed'));
		}
	};

	readonly dispose = () => this.cleanupCallbacks.splice(0).forEach((fn) => fn());

	readonly root = {
		executionProgress: this.executionProgress,
		exportLogs: this.exportLogs,
		planningProgress: this.planningProgress,
		syncStage: this.syncStage,
	};
}

function translateAction(stage: SyncStage): string {
	if (stage === 'planning' || stage === 'executing') return 'sync-small';
	if (stage === 'awaitingConfirmation') return 'circle-dot-dashed';
	if (stage === 'completed' || stage === 'noop') return 'check-small';
	if (stage === 'failed') return 'x-circle';
	return 'refresh-cw';
}
