import { Icon, TaskIcon } from './icon';
import createFileTreeSelection from '@/components/file-tree/selection';
import createFileTreeData from '@/components/file-tree/tree-data';
import { BaseTask } from '@/sync';
import { createEffect, createMemo, For, onCleanup, Show } from 'solid-js';
import type { SyncViewTranslations } from '.';
import type { SelectionApi, SyncTaskMap } from './types';
import type { FileTreeNode } from '@/components/file-tree/types';
import type { Translate } from '@/modules/I18n';
import type { Task } from '@/sync';
import type { JSX } from 'solid-js';

const TREE_ROW =
	'se-flex se-min-h-6 se-items-center se-gap-1 se-rounded-[--radius-s] se-py-1 se-pr-2 se-pl-1 se-text-[length:var(--font-ui-small)] se-leading-[--line-height-tight] se-text-[--text-normal]';
const CLICKABLE_ROW =
	'se-cursor-[--cursor] se-select-none se-transition-colors se-duration-100 se-ease-in-out hover:se-bg-[--nav-item-background-hover]';
const CHECKBOX_CLASS = 'se-m-0! se-cursor-pointer';
const TASK_SLOT =
	'se-inline-flex se-size-[--icon-size] se-shrink-0 se-items-center se-justify-center';
const TREE_LABEL = 'se-grow se-shrink-0 se-whitespace-nowrap';

type ConfirmRowProps = {
	node: FileTreeNode;
	nodeId: string;
	selection: ReturnType<typeof createFileTreeSelection>;
	translate: Translate<SyncViewTranslations>;
};

function isTaskDir({ local, remote }: Task): boolean {
	return local?.isDir ?? remote?.isDir ?? false;
}

function ConfirmRow(props: ConfirmRowProps): JSX.Element {
	const hasTask = props.node.task !== undefined;
	const task = createMemo(() => props.selection.getTask(props.nodeId));
	const selected = () => props.selection.isSelected(props.nodeId);
	const moveSource = () => {
		const current = task();
		return current?.name === 'moveLocal' || current?.name === 'moveRemote'
			? current.options.oldKey
			: undefined;
	};

	return (
		<div
			class={`${TREE_ROW} ${CLICKABLE_ROW}`}
			onClick={() => hasTask && props.selection.toggle(props.nodeId, !selected())}
			style={{ 'padding-left': `${props.node.depth * 20 + 4}px` }}
		>
			<Show
				when={hasTask}
				fallback={
					<span class="se-mx-1 se-size-2 se-shrink-0 se-rounded-full se-bg-[--text-muted]" />
				}
			>
				<input checked={selected()} class={CHECKBOX_CLASS} type="checkbox" />
			</Show>
			<span class={TASK_SLOT}>
				<Show
					when={task()}
					fallback={<Icon class="se-text-[--text-muted]" name="folder-open" />}
				>
					{(current) => (
						<TaskIcon
							isDir={isTaskDir(current())}
							label={props.translate(current().name)}
							name={current().name}
						/>
					)}
				</Show>
			</span>
			<span
				class={`${TREE_LABEL} ${selected() ? 'se-text-[--text-normal]' : 'se-text-[--text-muted]'}`}
			>
				{props.node.compressedLabel}
			</span>
			<Show when={moveSource()}>
				{(oldKey) => (
					<>
						<Icon
							class="se-[--icon-size:12px] se-text-[--text-faint]"
							name="arrow-left"
						/>
						<span class="se-shrink-0 se-whitespace-nowrap se-text-[length:var(--font-ui-smaller)] se-text-[--text-faint]">
							{oldKey().split('/').filter(Boolean).join(' / ')}
						</span>
					</>
				)}
			</Show>
		</div>
	);
}

export default function ConfirmBody(props: {
	registerSelection: (api: SelectionApi) => void;
	tasks: SyncTaskMap;
	translate: Translate<SyncViewTranslations>;
	unregisterSelection: (api: SelectionApi) => void;
}): JSX.Element {
	const tasks = Object.values(props.tasks).filter(
		(task): task is Task => task instanceof BaseTask,
	);
	const data = createFileTreeData(tasks);
	const selection = createFileTreeSelection(data);
	const selectedCount = () => data.taskNodeIds.filter((id) => selection.isSelected(id)).length;
	const allSelected = () => selectedCount() === data.taskNodeIds.length;
	const someSelected = () => selectedCount() > 0 && !allSelected();
	const toggleAll = () => {
		const nextSelected = selectedCount() === 0;
		for (const nodeId of data.taskNodeIds) selection.toggle(nodeId, nextSelected);
	};
	const selectionApi: SelectionApi = { getState: selection.getState, selectedCount };
	props.registerSelection(selectionApi);
	onCleanup(() => props.unregisterSelection(selectionApi));

	return (
		<div class="se-flex se-flex-col se-gap-1">
			<Show when={data.taskNodeIds.length > 1}>
				<div class={`${TREE_ROW} ${CLICKABLE_ROW}`} onClick={toggleAll}>
					<input
						checked={allSelected()}
						class={CHECKBOX_CLASS}
						ref={(el) =>
							createEffect(() => {
								el.indeterminate = someSelected();
							})
						}
						type="checkbox"
					/>
					<span class={TASK_SLOT}>
						<Icon class="se-text-[--text-normal]" name="folders" />
					</span>
					<span
						class={`${TREE_LABEL} se-flex se-items-center se-gap-2 se-text-[--text-normal]`}
					>
						{props.translate('selectAll')}
						<span class="se-text-[length:var(--font-ui-smaller)] se-text-[--text-muted]">
							{props.translate('xSelected', selectedCount())}
						</span>
					</span>
				</div>
			</Show>
			<div class="se-overflow-x-auto">
				<div class="se-flex se-w-max se-min-w-full se-flex-col">
					<For each={data.orderedNodeIds}>
						{(nodeId) => (
							<ConfirmRow
								node={data.nodes[nodeId]}
								nodeId={nodeId}
								selection={selection}
								translate={props.translate}
							/>
						)}
					</For>
				</div>
			</div>
		</div>
	);
}
