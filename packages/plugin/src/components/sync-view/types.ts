import type { SyncStage } from '@/modules/Observability';
import type { Task, TaskResult } from '@/sync';

export type SyncEntryState = Exclude<SyncStage, 'none'>;

export type SyncTaskMap = Record<string, Task | TaskResult>;

export type SelectionApi = {
	getState: () => { deselected: Array<Task>; selected: Array<Task> };
	selectedCount: () => number;
};
