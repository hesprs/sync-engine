import { createEventBus } from '@/modules/EventBus';
import type { Task } from './tasks/interface';
import type { Events } from '@';
import type { Dispatch, On } from '@/modules/EventBus';
import type { ExecuteSync } from '@/modules/Registrar';
import type {
	ExecutionInternalEvents,
	ExecutionOutcome,
	PlanningInternalEvents,
	PlanningOptions,
	PlanningOutcome,
	SyncEvents,
	SyncOutcome,
} from '@/modules/Sync';
import type { Ref } from 'synthkernel';

export default function generateExecute(
	{
		dispatch: dispatchGlobal,
		on: onGlobal,
		executeTasks,
		planSync,
		openSyncView,
	}: {
		dispatch: Dispatch<SyncEvents>;
		on: On<Events>;
		executeTasks: (
			tasks: Array<Task>,
			isCancelled: Ref<boolean>,
			dispatch: Dispatch<ExecutionInternalEvents>,
		) => Promise<ExecutionOutcome>;
		planSync: (
			isCancelled: Ref<boolean>,
			dispatch: Dispatch<PlanningInternalEvents>,
			options?: PlanningOptions,
		) => Promise<PlanningOutcome>;
		openSyncView: () => Promise<void>;
	},
	options: () => PlanningOptions & {
		confirm?: boolean | 'deletion';
		openOverview?: boolean;
	} = () => ({}),
): ExecuteSync {
	const optionsObj = options();
	const { confirm, openOverview } = optionsObj;
	return async (id, isCancelled) => {
		const { on, dispatch } = createEventBus<ExecutionInternalEvents & PlanningInternalEvents>();
		const cleanup = [
			on('planningInitialized', (payload) =>
				dispatchGlobal('syncInitialized', Object.assign(payload, { id })),
			),
			on('remoteWalkProgress', (progress) =>
				dispatchGlobal('planningProgress', { id, progress }),
			),
			on('executionStarted', (tasks) => dispatchGlobal('executionStarted', { id, tasks })),
			on('taskResult', (result) => dispatchGlobal('executionProgress', { id, result })),
		];
		let outcome!: SyncOutcome;
		try {
			if (openOverview) void openSyncView();
			const planning = await planSync(isCancelled, dispatch, optionsObj);
			if (!Array.isArray(planning)) return (outcome = planning);
			if (isCancelled()) return (outcome = 'cancelled');

			const needConfirm =
				confirm === true ||
				(confirm === 'deletion' && planning.some(({ name }) => name === 'removeLocal'));
			dispatchGlobal('planningCompleted', { confirm: needConfirm, id, tasks: planning });
			const tasks = needConfirm
				? await new Promise<Array<Task> | 'cancelled'>((resolve) => {
						const clean = onGlobal('tasksConfirmed', (result) => {
							clean();
							resolve(result === 'cancelled' ? result : result.selected);
						});
					})
				: planning;

			if (tasks === 'cancelled') return (outcome = tasks);
			const execution = await executeTasks(tasks, isCancelled, dispatch);
			return (outcome = isCancelled() ? 'cancelled' : execution);
		} finally {
			cleanup.splice(0).forEach((fn) => fn());
			dispatchGlobal('syncTerminated', { id, outcome });
		}
	};
}
