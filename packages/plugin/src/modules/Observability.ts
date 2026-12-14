import { constructSyncIcon } from '@/components/construct-icon';
import MobileHeaderActions from '@/components/mobile-header-action';
import roundPercent from '@/utils/round-percent';
import { formatTime } from '@/utils/unit-converter';
import { describeError, toError } from '@repo/shared/error';
import { stripEndSlash } from '@repo/shared/path';
import { Notice, Platform } from 'obsidian';
import { computed, ref } from 'synthkernel';
import type { Dispatch, On } from './EventBus';
import type { Translate } from './I18n';
import type { SyncTerminateReason, TaskInfo } from './Sync';
import type { Events, Translations } from '@';
import type { SyncIconOptions } from '@/components/construct-icon';
import type { Progress } from '@/types';
import type { App, Command, Plugin } from 'obsidian';
import type { Computed, Ref } from 'synthkernel';

export type SyncStage =
	| 'none'
	| 'walkingRemote'
	| 'awaitingConfirmation'
	| 'executing'
	| 'completed'
	| 'completedNoop'
	| 'cancelled'
	| 'failed';

const MOBILE_SYNC_NOTICE_HIDE_DELAY = 2000;

export default class Observability {
	private lastSyncTime = 0;
	private lastFailure?: string;
	private readonly sinceLastSyncText = ref('');
	private readonly syncStage = ref<SyncStage>('none');
	private readonly walkProgress = ref<Progress>({ completed: 0, total: 1 });
	private readonly executionProgress = ref<Progress<TaskInfo>>({ completed: 0, total: 0 });
	private readonly cleanupCallbacks: Array<() => void> = [];
	private readonly progressText;

	// Icons
	private updateRibbon?: (options: SyncIconOptions) => void;
	private readonly mobileActions;
	private updateStatusBar?: (options: SyncIconOptions) => void;

	declare readonly settings: { noticeStatusOnMobile: boolean; exportLogsDirectory: string };
	declare readonly i18n: {
		sync: string;
		startNonInteractiveSync: string;
		stopSync: string;
		showProgress: string;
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
			requestSync: (trigger: string) => Promise<SyncTerminateReason>;
			showProgress: () => void;
			addCommand: (command: Command) => Command;
			addRibbonIcon: Plugin['addRibbonIcon'];
			getLogs: () => string;
			app: App;
		},
	) {
		const { translate, app } = ctx;
		this.mobileActions = new MobileHeaderActions(app, this.syncButtonClick, translate);
		this.progressText = computed(() => {
			const stage = this.syncStage();
			if (stage === 'walkingRemote') {
				const { completed, total } = this.walkProgress();
				return `${translate('walkingRemote')} ${completed}/${total}`;
			} else if (stage === 'awaitingConfirmation') return translate('awaitingConfirmation');
			else if (stage === 'executing') {
				const { completed, total } = this.executionProgress();
				return `${translate('executing')} ${roundPercent(completed, total)}%`;
			} else if (stage === 'cancelled') return translate('cancelled');
			else if (stage === 'completed')
				return `${translate('completed')}${this.sinceLastSyncText()}`;
			else if (stage === 'completedNoop')
				return `${translate('completedNoop')}${this.sinceLastSyncText()}`;
			else if (stage === 'failed') return `${translate('failed')}: ${this.lastFailure}`;
			return '';
		});
	}

	private readonly syncButtonClick = () => {
		const { isSyncing, requestSync, showProgress } = this.ctx;
		if (isSyncing()) showProgress();
		else void requestSync('manual');
	};

	readonly start = () => {
		const {
			ctx,
			syncStage,
			cleanupCallbacks,
			sinceLastSyncText,
			settings,
			progressText,
			walkProgress,
			executionProgress,
			setupCommands,
			setupStatus,
			setupRibbon,
			setupMobileAction,
		} = this;
		const { on } = ctx;
		let totalSyncTasks = 0;
		let completedTasks = 0;
		let updateInterval: number | undefined;
		let noticeTimeout: number | undefined;
		let mobileSyncNotice: Notice | undefined;

		setupCommands();
		setupStatus();
		setupRibbon();
		setupMobileAction();

		cleanupCallbacks.push(
			on('syncStarted', () => {
				syncStage('walkingRemote');
				this.lastFailure = undefined;
				window.clearInterval(updateInterval);
				sinceLastSyncText('');
				if (settings.noticeStatusOnMobile && Platform.isMobile) {
					window.clearTimeout(noticeTimeout);
					mobileSyncNotice ??= new Notice(progressText(), 0);
				}
			}),
			on('requestConfirmDelete', () => syncStage('awaitingConfirmation')),
			on('requestConfirmTasks', () => syncStage('awaitingConfirmation')),
			on('executionStarted', (tasks) => {
				totalSyncTasks = tasks.length;
				completedTasks = 0;
				executionProgress({ completed: 0, total: totalSyncTasks });
				syncStage('executing');
			}),
			on('remoteWalkProgress', (progress) => walkProgress(progress)),
			on('taskCompleted', (current) => {
				completedTasks += 1;
				executionProgress({ completed: completedTasks, current, total: totalSyncTasks });
			}),
			on('syncTerminated', (reason) => {
				const { result } = reason;
				if (mobileSyncNotice)
					noticeTimeout = window.setTimeout(() => {
						mobileSyncNotice?.hide();
						mobileSyncNotice = undefined;
					}, MOBILE_SYNC_NOTICE_HIDE_DELAY);
				this.lastSyncTime = Date.now();
				const setUpdateInterval = () =>
					(updateInterval = window.setInterval(() => {
						const sinceNow = Date.now() - this.lastSyncTime;
						const time = formatTime(sinceNow);
						sinceLastSyncText(` ${time} ago`);
					}, 60_000));
				if (result === 'cancelled') syncStage('cancelled');
				else if (result === 'completed') {
					syncStage('completed');
					setUpdateInterval();
				} else if (result === 'noop') {
					syncStage('completedNoop');
					setUpdateInterval();
				} else if (result === 'failed') {
					this.lastFailure = reason.error.message;
					syncStage('failed');
				}
				if (result !== 'failed') this.lastFailure = undefined;
				walkProgress({ completed: 0, total: 1 });
				executionProgress({ completed: 0, total: 0 });
			}),
			progressText.subscribe((text) => mobileSyncNotice?.setMessage(text)),
			() => {
				window.clearInterval(updateInterval);
				window.clearTimeout(noticeTimeout);
				mobileSyncNotice = undefined;
			},
			syncStage.subscribe(
				(stage) => {
					let icon: SyncIconOptions;
					const { updateRibbon, updateStatusBar } = this;
					if (
						stage === 'awaitingConfirmation' ||
						stage === 'walkingRemote' ||
						stage === 'executing'
					)
						icon = { auxiliary: false, spinning: true };
					else if (stage === 'completed' || stage === 'completedNoop')
						icon = { auxiliary: 'ok', spinning: false };
					else if (stage === 'failed') icon = { auxiliary: 'error', spinning: false };
					else icon = { auxiliary: false, spinning: false };
					updateRibbon?.(icon);
					updateStatusBar?.(icon);
					this.mobileActions.update(translateAction(stage));
				},
				{ immediate: true },
			),
		);
	};

	private readonly setupCommands = () => {
		const { translate, isBusy, isSyncing, requestSync, dispatch, showProgress, addCommand } =
			this.ctx;
		[
			{
				checkCallback: (checking: boolean) => {
					if (checking) return !isBusy();
					void requestSync('manual');
				},
				icon: 'refresh-cw',
				id: 'sync',
				name: translate('sync'),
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
					showProgress();
				},
				icon: 'activity',
				id: 'show-progress',
				name: translate('showProgress'),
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
		const { ctx, progressText } = this;
		const { addStatusBarItem, translate } = ctx;
		const statusEl = addStatusBarItem();
		statusEl.onClickEvent(this.syncButtonClick);
		statusEl.addClass('se-m--0.2', 'clickable-icon');
		this.updateStatusBar = constructSyncIcon(statusEl.createSpan());
		const status = statusEl.createSpan({
			cls: 'se-ml-1 se-max-w-250px se-truncate',
			text: translate('idle'),
		});
		this.cleanupCallbacks.push(progressText.subscribe((text) => status.setText(text)));
	};

	private readonly setupRibbon = () => {
		const { translate, addRibbonIcon, dispatch, isSyncing } = this.ctx;
		const icon = addRibbonIcon('refresh-cw', translate('sync'), this.syncButtonClick);
		icon.empty();
		this.updateRibbon = constructSyncIcon(icon.createDiv());
		const stopIcon = addRibbonIcon('square', translate('stopSync'), () =>
			dispatch('syncCanceled'),
		);
		this.cleanupCallbacks.push(
			isSyncing.subscribe(
				(syncing) => {
					if (syncing) stopIcon.show();
					else stopIcon.hide();
				},
				{ immediate: true },
			),
		);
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

	readonly dispose = () => {
		this.cleanupCallbacks.splice(0).forEach((fn) => fn());
		this.progressText.dispose();
	};

	readonly root = {
		executionProgress: this.executionProgress,
		exportLogs: this.exportLogs,
		syncStage: this.syncStage,
		walkProgress: this.walkProgress,
	};
}

function translateAction(stage: SyncStage): string {
	if (stage === 'awaitingConfirmation' || stage === 'walkingRemote' || stage === 'executing')
		return 'loader-circle';
	if (stage === 'completed' || stage === 'completedNoop') return 'circle-check';
	if (stage === 'failed') return 'x-circle';
	return 'refresh-cw';
}
