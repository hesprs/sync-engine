import Entry from './Entry';
import { Icon } from './icon';
import Summary from './Summary';
import { solidifyRef } from '@/components/utils';
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import { createStore, produce } from 'solid-js/store';
import type { SyncViewContext } from '.';
import type { SelectionApi } from './types';
import type { JSX } from 'solid-js';

const EMPTY_STATE =
	'se-flex se-flex-col se-items-center se-gap-2 se-px-4 se-pt-16 se-pb-8 se-text-center';
const VIEW_ROOT = 'se-flex se-min-h-full se-flex-col';
const ENTRY_LIST = 'se-flex se-flex-col se-gap-1';

function clearEntries(draft: Record<string, boolean>) {
	for (const id of Object.keys(draft)) delete draft[id];
}

export default function App(props: { ctx: SyncViewContext }): JSX.Element {
	const { ctx } = props;
	const translate = ctx.translate;
	const [stage] = solidifyRef(ctx.syncStage);
	const [planningProgress] = solidifyRef(ctx.planningProgress);
	const [executionProgress] = solidifyRef(ctx.executionProgress);
	const [selection, setSelection] = createSignal<SelectionApi | undefined>();
	const [expanded, setExpanded] = createStore<Record<string, boolean>>({});
	const [now, setNow] = createSignal(Date.now());
	const touched = new Set<string>();
	const ids = createMemo(() => Object.keys(ctx.syncs));
	const timer = window.setInterval(() => setNow(Date.now()), 1000);
	onCleanup(() => window.clearInterval(timer));

	const registerSelection = (api: SelectionApi) => setSelection(api);
	const unregisterSelection = (api: SelectionApi) =>
		setSelection((current) => (current === api ? undefined : current));
	const confirmTasks = () => {
		const api = selection();
		const id = ids()[0];
		if (!api || !id) return;
		ctx.dispatch('tasksConfirmed', api.getState());
	};
	const cancelTasks = () => {
		const id = ids()[0];
		if (id) ctx.dispatch('tasksConfirmed', 'cancelled');
	};
	const startSync = () => {
		void ctx.requestSync('manual');
	};
	const stopSync = () => ctx.dispatch('syncCanceled');
	const toggleEntry = (id: string) => {
		touched.add(id);
		setExpanded(id, !expanded[id]);
	};

	let knownIds = new Set<string>();
	let lastNewest: string | undefined;
	createEffect(() => {
		const currentIds = ids();
		if (!currentIds.length) {
			setExpanded(produce(clearEntries));
			touched.clear();
			knownIds = new Set();
			lastNewest = undefined;
			return;
		}
		if (currentIds.some((id) => knownIds.has(id))) {
			const newIds = currentIds.filter((id) => !knownIds.has(id));
			setExpanded(
				produce((draft) => {
					for (const id of Object.keys(draft))
						if (!currentIds.includes(id)) delete draft[id];
					if (
						lastNewest &&
						newIds.length &&
						!touched.has(lastNewest) &&
						draft[lastNewest]
					)
						draft[lastNewest] = false;
					for (const id of newIds) draft[id] = true;
				}),
			);
			for (const id of touched) if (!currentIds.includes(id)) touched.delete(id);
		} else {
			const expandedIds = new Set([
				...currentIds.filter((id) => !untrack(() => ctx.syncs[id].outcome)),
				currentIds[0],
			]);
			setExpanded(
				produce((draft) => {
					clearEntries(draft);
					for (const id of currentIds) draft[id] = expandedIds.has(id);
				}),
			);
			touched.clear();
		}
		knownIds = new Set(currentIds);
		lastNewest = currentIds[0];
	});

	return (
		<div class={VIEW_ROOT}>
			<Summary
				onCancel={cancelTasks}
				onConfirm={confirmTasks}
				onStartSync={startSync}
				onStop={stopSync}
				selection={selection()}
				stage={stage}
				translate={translate}
			/>
			<Show
				fallback={
					<div class={EMPTY_STATE}>
						<Icon
							class="se-[--icon-size:var(--icon-xl)] se-text-[--text-faint]"
							name="history"
						/>
						<div class="se-text-[length:var(--font-ui-small)] se-font-semibold se-text-[--text-muted]">
							{translate('noSyncRuns')}
						</div>
					</div>
				}
				when={ids().length > 0}
			>
				<div class={ENTRY_LIST}>
					<For each={ids()}>
						{(id) => (
							<Entry
								executionProgress={executionProgress}
								expanded={expanded[id]}
								isNewest={id === ids()[0]}
								now={now()}
								planningProgress={planningProgress}
								registerSelection={registerSelection}
								stage={stage}
								sync={ctx.syncs[id]}
								toggle={() => toggleEntry(id)}
								translate={translate}
								triggerRegistry={ctx.triggerRegistry}
								unregisterSelection={unregisterSelection}
							/>
						)}
					</For>
				</div>
			</Show>
		</div>
	);
}
