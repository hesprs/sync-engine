import { Icon, TaskIcon } from './icon';
import createResultTreeData, { parseTaskId } from './result-tree-data';
import { setTooltip } from 'obsidian';
import { createEffect, For, Show, untrack } from 'solid-js';
import type { SyncViewTranslations } from '.';
import type { ResultTreeData } from './result-tree-data';
import type { SyncTaskMap } from './types';
import type { Translate } from '@/modules/I18n';
import type { Task, TaskResult } from '@/sync';
import type { JSX } from 'solid-js';

const RESULT_STATES = {
	cancelled: { color: 'var(--text-faint)', icon: 'minus', label: 'cancelled', spinning: false },
	failed: { color: 'var(--color-red)', icon: 'x', label: 'failed', spinning: false },
	running: { color: 'var(--text-muted)', icon: 'refresh-cw', label: 'executing', spinning: true },
	succeeded: { color: 'var(--color-green)', icon: 'check', label: 'succeeded', spinning: false },
} as const;

function getResultState(task: Task | TaskResult | undefined) {
	return RESULT_STATES[task && 'type' in task ? task.type : 'running'];
}

const RESULT_ICON =
	'se-sticky se-right-0 se-ml-auto se-inline-flex se-size-[--icon-size] se-shrink-0 se-items-center se-justify-center se-box-content se-bg-[--background-secondary] se-pl-1 se-pr-2 se-[--icon-size:var(--icon-xs)]';
const TASK_SLOT =
	'se-inline-flex se-size-[--icon-size] se-shrink-0 se-items-center se-justify-center';
const TREE_LABEL = 'se-grow se-shrink-0 se-whitespace-nowrap';
const ERROR_LINE =
	'se-mr-2 se-mb-1 se-text-[length:var(--font-ui-smaller)] se-leading-[--line-height-normal] se-text-[--text-error] se-[overflow-wrap:anywhere]';
const RESULT_ROW =
	'se-flex se-min-h-6 se-items-center se-gap-1 se-rounded-[--radius-s] se-py-1 se-pr-0 se-pl-1 se-text-[length:var(--font-ui-small)] se-leading-[--line-height-tight] se-text-[--text-normal]';

type ResultBadgeProps = { color: string; icon: string; label: string; spinning: boolean };

function ResultBadge(props: ResultBadgeProps): JSX.Element {
	return (
		<span
			aria-label={props.label}
			class={RESULT_ICON}
			ref={(element) => createEffect(() => setTooltip(element, props.label))}
			style={{ color: props.color }}
		>
			<Icon class={props.spinning ? 'se-animate-spin' : ''} name={props.icon} />
		</span>
	);
}

type ResultRowProps = {
	data: ResultTreeData;
	nodeId: string;
	tasks: SyncTaskMap;
	translate: Translate<SyncViewTranslations>;
};

function ResultRow(props: ResultRowProps): JSX.Element {
	const node = props.data.nodes[props.nodeId];
	const taskId = node.taskId;
	const meta = taskId === undefined ? undefined : parseTaskId(taskId);
	const task = () => (taskId === undefined ? undefined : props.tasks[taskId]);
	const info = () => getResultState(task());
	const failure = () => {
		const current = task();
		if (!current || !('type' in current) || current.type !== 'failed') return;
		return current.error.message;
	};

	return (
		<>
			<div class={RESULT_ROW} style={{ 'padding-left': `${node.depth * 20 + 4}px` }}>
				<span class={TASK_SLOT}>
					<Show
						when={meta}
						fallback={<Icon class="se-text-[--text-muted]" name="folder-open" />}
					>
						{(current) => (
							<TaskIcon
								isDir={current().key.endsWith('/')}
								label={props.translate(current().name)}
								name={current().name}
							/>
						)}
					</Show>
				</span>
				<span class={TREE_LABEL}>{node.compressedLabel}</span>
				<Show when={taskId !== undefined}>
					<ResultBadge
						color={info().color}
						icon={info().icon}
						label={props.translate(info().label)}
						spinning={info().spinning}
					/>
				</Show>
			</div>
			<Show when={failure()}>
				{(message) => (
					<div class={ERROR_LINE} style={{ 'padding-left': `${node.depth * 16 + 28}px` }}>
						{message()}
					</div>
				)}
			</Show>
		</>
	);
}

export default function ResultTree(props: {
	tasks: SyncTaskMap;
	translate: Translate<SyncViewTranslations>;
}): JSX.Element {
	// Result keys are fixed once execution starts; progress updates only replace task values.
	const data = untrack(() => createResultTreeData(Object.keys(props.tasks)));

	return (
		<div class="se-overflow-x-auto">
			<div class="se-flex se-w-max se-min-w-full se-flex-col">
				<For each={data.orderedNodeIds}>
					{(nodeId) => (
						<ResultRow
							data={data}
							nodeId={nodeId}
							tasks={props.tasks}
							translate={props.translate}
						/>
					)}
				</For>
			</div>
		</div>
	);
}
