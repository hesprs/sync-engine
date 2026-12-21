import type { Task, TaskNames } from '../tasks/interface';

export type TaskInfo = { name: TaskNames; key: string; isDir: boolean };
export type FailedTaskResult = TaskInfo & { error: Error; type: 'failed' };
export type SucceededTaskResult = TaskInfo & { type: 'succeeded' };
export type CancelledTaskResult = TaskInfo & { type: 'cancelled' };
export type TaskResult = SucceededTaskResult | FailedTaskResult | CancelledTaskResult;

export default function dehydrateTask(task: Task): TaskInfo;
export default function dehydrateTask(task: Task, type: 'succeeded'): SucceededTaskResult;
export default function dehydrateTask(task: Task, type: 'cancelled'): CancelledTaskResult;
export default function dehydrateTask(task: Task, type: 'failed', error: Error): FailedTaskResult;
export default function dehydrateTask(
	{ key, name, local, remote }: Task,
	type?: TaskResult['type'],
	error?: Error,
) {
	const isDir = local?.isDir ?? remote?.isDir ?? false;
	return { error, isDir, key, name, type } as never;
}
