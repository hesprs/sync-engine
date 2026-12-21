// oxlint-disable class-methods-use-this typescript/require-await : Obsidian ItemView contract
import { renderSyncView } from '@/components/sync-view';
import { BaseTask, dehydrateTask } from '@/sync';
import { ItemView } from 'obsidian';
import { createStore, produce } from 'solid-js/store';
import type { On } from './EventBus';
import type { SyncOutcome } from './Sync';
import type { Context, Events } from '@';
import type { SyncViewContext, SyncViewTranslations } from '@/components/sync-view';
import type { Task, TaskNames, TaskResult } from '@/sync';
import type { App, ViewCreator, WorkspaceLeaf } from 'obsidian';

const MAX_SYNCS = 100;
const VIEW_NAME = 'sync-overview';

export type SyncStats = {
	id: string;
	trigger: string;
	started: number;
	outcome?: SyncOutcome;
	ended?: number;
	tasks?: Record<string, Task | TaskResult>;
};
export type ConfirmReturn = { selected: Array<Task>; deselected: Array<Task> } | 'cancelled';

function toId({ name, key }: { name: TaskNames; key: string }) {
	return `${name}~${key}`;
}

export default class SyncView {
	private readonly cleanup: Array<() => void> = [];
	readonly root;

	declare readonly events: { tasksConfirmed: ConfirmReturn };
	declare readonly i18n: SyncViewTranslations;

	constructor(
		private readonly ctx: {
			on: On<Events>;
			app: App;
			registerView: (type: string, viewCreator: ViewCreator) => void;
		},
	) {
		const { on, registerView } = ctx;
		const [syncs, setSyncs] = createStore<Record<string, SyncStats>>({});
		registerView(VIEW_NAME, (leaf) => new SyncOverview(ctx as Context, leaf));

		this.cleanup.push(
			on('syncStarted', ({ trigger, id }) =>
				setSyncs(
					produce((draft) => {
						const existing = Object.entries(draft);
						for (const key of Object.keys(draft)) delete draft[key];
						draft[id] = { id, started: Date.now(), trigger };
						for (const [key, stats] of existing) if (key !== id) draft[key] = stats;
						const keys = Object.keys(draft);
						if (keys.length > MAX_SYNCS) delete draft[keys.last() as string];
					}),
				),
			),
			on('planningCompleted', ({ id, tasks }) =>
				setSyncs(id, 'tasks', Object.fromEntries(tasks.map((task) => [toId(task), task]))),
			),
			on('executionStarted', ({ id, tasks }) => {
				const currentTasks = Object.fromEntries(tasks.map((task) => [toId(task), task]));
				const { tasks: existingTasks } = syncs[id];
				if (!existingTasks) {
					setSyncs(id, 'tasks', currentTasks);
					return;
				}
				setSyncs(
					id,
					'tasks',
					produce((draft) => {
						type Draft = Record<string, Task | TaskResult>;
						for (const key of Object.keys(draft as Draft))
							if (!(key in currentTasks)) delete (draft as Draft)[key];
						for (const [key, value] of Object.entries(currentTasks))
							(draft as Draft)[key] = value;
					}),
				);
			}),
			on('executionProgress', ({ id, result }) =>
				setSyncs(id, 'tasks', toId(result), result),
			),
			on('syncTerminated', ({ id, outcome }) =>
				setSyncs(
					id,
					produce((sync) => {
						sync.ended = Date.now();
						sync.outcome = outcome;
						const { tasks } = sync;
						if (tasks)
							for (const [taskId, task] of Object.entries(tasks))
								if (task instanceof BaseTask)
									tasks[taskId] = dehydrateTask(task, 'cancelled');
					}),
				),
			),
		);

		this.root = { openSyncView: this.openSyncView, syncs };
	}

	private readonly openSyncView = async () => {
		const { workspace } = this.ctx.app;
		const existing = workspace.getLeavesOfType(VIEW_NAME);
		if (existing.length > 0) {
			await workspace.revealLeaf(existing[0]);
			return;
		}
		if (workspace.rightSplit.collapsed) workspace.rightSplit.expand();
		const leaf = workspace.getRightLeaf(false);
		if (!leaf) return;
		await leaf.setViewState({ active: true, type: VIEW_NAME });
		await workspace.revealLeaf(leaf);
	};

	readonly dispose = () => {
		this.cleanup.splice(0).forEach((fn) => fn());
		this.ctx.app.workspace.detachLeavesOfType(VIEW_NAME);
	};
}

class SyncOverview extends ItemView {
	private dispose?: () => void;

	constructor(
		private readonly ctx: SyncViewContext,
		leaf: WorkspaceLeaf,
	) {
		super(leaf);
	}

	getViewType() {
		return VIEW_NAME;
	}
	getIcon() {
		return 'refresh-cw';
	}
	getDisplayText() {
		return this.ctx.translate('syncView');
	}

	async onOpen() {
		this.dispose = renderSyncView(this.contentEl, this.ctx);
	}

	async onClose() {
		this.dispose?.();
	}
}
