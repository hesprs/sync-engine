import App from './App';
import { render } from 'solid-js/web';
import type { SyncEntryState } from './types';
import type { Events } from '@';
import type { Dispatch } from '@/modules/EventBus';
import type { Snippet, Translate } from '@/modules/I18n';
import type { SyncStage } from '@/modules/Observability';
import type { TriggerEntry } from '@/modules/Registrar';
import type { SyncOutcome } from '@/modules/Sync';
import type { SyncStats } from '@/modules/SyncView';
import type { TaskNames } from '@/sync';
import type { MaybePromise, Progress } from '@/types';
import type { Ref } from 'synthkernel';

export type TaskCounts = {
	total: number;
	conflict: number;
	deleteLocal: number;
	deleteRemote: number;
};

export type SyncViewTranslations = {
	cancel: string;
	confirm: string;
	justNow: string;
	noSyncRuns: string;
	selectAll: string;
	startSync: string;
	stopSync: string;
	syncView: string;
	xSelected: Snippet<number>;
	xTimeAgo: Snippet<string>;
	// Task states
	cancelled: string;
	failed: string;
	succeeded: string;
	executing: string;
	// Subtitles
	planningSubtitle: string;
	executingSubtitle: string;
	failedSubtitle: Snippet<string>;
	awaitingConfirmationSubtitle: Snippet<TaskCounts>;
	completedSubtitle: Snippet<string>;
	noopSubtitle: string;
	cancelledSubtitle: string;
} & Record<TaskNames | SyncEntryState, string>;

export type SyncViewContext = {
	dispatch: Dispatch<Events>;
	executionProgress: Ref<Progress>;
	planningProgress: Ref<Progress>;
	requestSync: (trigger: string) => MaybePromise<SyncOutcome>;
	syncStage: Ref<SyncStage>;
	syncs: Record<string, SyncStats>;
	translate: Translate<SyncViewTranslations>;
	triggerRegistry: Map<string, TriggerEntry>;
};

export function renderSyncView(el: HTMLElement, ctx: SyncViewContext) {
	return render(() => <App ctx={ctx} />, el);
}
