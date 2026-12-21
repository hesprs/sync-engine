import ConfirmBody from './ConfirmBody';
import { Icon } from './icon';
import ResultTree from './ResultTree';
import { formatTime } from '@/utils/unit-converter';
import { setTooltip } from 'obsidian';
import { createEffect, createMemo, Show, untrack } from 'solid-js';
import type { SyncViewTranslations, TaskCounts } from '.';
import type { SelectionApi, SyncEntryState } from './types';
import type { Translate } from '@/modules/I18n';
import type { SyncStage } from '@/modules/Observability';
import type { TriggerEntry } from '@/modules/Registrar';
import type { SyncStats } from '@/modules/SyncView';
import type { Progress } from '@/types';
import type { JSX } from 'solid-js';

const STATUS: Record<
	SyncEntryState,
	{ color: string; icon: string; label: keyof SyncViewTranslations; spinning?: boolean }
> = {
	awaitingConfirmation: {
		color: 'var(--color-cyan)',
		icon: 'ellipsis',
		label: 'awaitingConfirmation',
	},
	cancelled: { color: 'var(--text-faint)', icon: 'circle-slash', label: 'cancelled' },
	completed: { color: 'var(--color-green)', icon: 'circle-check', label: 'completed' },
	executing: {
		color: 'var(--text-muted)',
		icon: 'refresh-cw',
		label: 'executing',
		spinning: true,
	},
	failed: { color: 'var(--color-red)', icon: 'circle-x', label: 'failed' },
	noop: { color: 'var(--text-faint)', icon: 'circle-check', label: 'noop' },
	planning: { color: 'var(--text-muted)', icon: 'refresh-cw', label: 'planning', spinning: true },
};

const ENTRY_HEADER =
	'se-flex se-cursor-[--cursor] se-select-none se-items-center se-gap-1.5 se-rounded-[--nav-item-radius] se-px-2 se-py-1 se-text-[length:var(--nav-item-size)] se-leading-[--line-height-tight] se-text-[--nav-item-color] se-transition-colors se-duration-100 se-ease-in-out hover:se-bg-[--nav-item-background-hover] hover:se-text-[--nav-item-color-hover]';
const COLLAPSIBLE_INNER = 'se-overflow-hidden se-min-h-0';
const ENTRY_BODY =
	'se-flex se-flex-col se-gap-1 se-mb-2 se-ms-2 se-pr-1 se-pl-2 se-[border-inline-start:var(--nav-indentation-guide-width)_solid_var(--nav-indentation-guide-color)]';
const PROGRESS_BAR =
	'se-h-1 se-overflow-hidden se-rounded-[--radius-s] se-bg-[--background-modifier-border]';
const PROGRESS_FILL = 'se-h-full se-rounded-[--radius-s] se-bg-[--interactive-accent]';

function EntryProgress(props: {
	state: SyncEntryState;
	progress: () => Progress;
	translate: Translate<SyncViewTranslations>;
}): JSX.Element {
	const percent = () => {
		const { completed, total } = props.progress();
		return total ? Math.round((completed / total) * 100) : 0;
	};
	return (
		<>
			<div class="se-flex se-items-baseline se-justify-between se-gap-2 se-tabular-nums">
				<span>
					{props.state === 'planning'
						? props.translate('planningSubtitle')
						: props.translate('executingSubtitle')}
				</span>
				<span>
					{props.progress().completed}/{props.progress().total}
				</span>
			</div>
			<div
				aria-valuemax={props.progress().total}
				aria-valuemin="0"
				aria-valuenow={props.progress().completed}
				class={PROGRESS_BAR}
				role="progressbar"
			>
				<div class={PROGRESS_FILL} style={{ width: `${percent()}%` }} />
			</div>
		</>
	);
}

export default function Entry(props: {
	executionProgress: () => Progress;
	expanded: boolean;
	isNewest: boolean;
	now: number;
	planningProgress: () => Progress;
	registerSelection: (api: SelectionApi) => void;
	stage: () => SyncStage;
	sync: SyncStats;
	toggle: () => void;
	translate: Translate<SyncViewTranslations>;
	triggerRegistry: Map<string, TriggerEntry>;
	unregisterSelection: (api: SelectionApi) => void;
}): JSX.Element {
	const translate = props.translate;
	// Capture the sync proxy once; key reordering in syncs must not invalidate existing entries.
	const capturedSync = untrack(() => props.sync);
	const sync = () => capturedSync;
	const state = createMemo<SyncEntryState>(() => {
		if (props.isNewest) {
			const phase = props.stage();
			return phase === 'none' ? 'noop' : phase;
		}
		const { outcome } = sync();
		if (outcome instanceof Error) return 'failed';
		return outcome ?? 'completed';
	});
	const status = createMemo(() => STATUS[state()]);
	const isProgress = createMemo(() => state() === 'planning' || state() === 'executing');
	const progress = () =>
		state() === 'planning' ? props.planningProgress() : props.executionProgress();
	const subtitle = createMemo(() => {
		const current = state();
		if (current === 'failed') {
			const outcome = sync().outcome;
			return translate('failedSubtitle', outcome instanceof Error ? outcome.message : '');
		}
		if (current === 'awaitingConfirmation') {
			const tasks = Object.values(sync().tasks ?? {});
			const taskCounts: TaskCounts = {
				conflict: 0,
				deleteLocal: 0,
				deleteRemote: 0,
				total: tasks.length,
			};
			for (const { name } of tasks)
				if (name === 'removeLocal') taskCounts.deleteLocal++;
				else if (name === 'removeRemote') taskCounts.deleteRemote++;
				else if (name === 'resolveConflict') taskCounts.conflict++;
			return translate('awaitingConfirmationSubtitle', taskCounts);
		}
		if (current === 'completed') {
			const { started, ended = Date.now() } = sync();
			return translate('completedSubtitle', formatTime(ended - started));
		}
		return translate(`${current}Subtitle`);
	});
	const flair = () => {
		const { ended, started } = sync();
		const elapsed = Math.max(0, props.now - (ended ?? started));
		return elapsed < 5000
			? translate('justNow')
			: translate('xTimeAgo', formatTime(elapsed, 0));
	};
	const confirmTasks = () => {
		const tasks = sync().tasks;
		return state() === 'awaitingConfirmation' && tasks ? tasks : undefined;
	};
	const resultTasks = () =>
		state() !== 'awaitingConfirmation' && state() !== 'planning' ? sync().tasks : undefined;

	return (
		<div class="se-flex se-flex-col">
			<div class={ENTRY_HEADER} onClick={props.toggle}>
				<span
					class={`se-inline-flex se-size-2.5 se-shrink-0 se-items-center se-justify-center se-text-[--nav-collapse-icon-color] se-transition-transform se-duration-100 se-ease-in-out ${props.expanded ? 'se-rotate-0' : 'se-rotate-[-90deg]'}`}
				>
					<Icon
						class="se-[--icon-size:10px] [&_svg]:se-stroke-width-4!"
						name="right-triangle"
					/>
				</span>
				<span
					class="se-inline-flex se-size-4 se-shrink-0 se-items-center se-justify-center"
					ref={(element) =>
						createEffect(() => setTooltip(element, translate(status().label)))
					}
					style={{ color: status().color }}
				>
					<Icon class={status().spinning ? 'se-animate-spin' : ''} name={status().icon} />
				</span>
				<span class="se-min-w-0 se-flex-initial se-truncate">
					{props.triggerRegistry.get(sync().trigger)?.prettyName() ?? sync().trigger}
				</span>
				<span class="se-ml-auto se-shrink-0 se-pl-1 se-whitespace-nowrap se-text-[length:var(--font-ui-smaller)] se-text-[--text-faint] se-tabular-nums">
					{flair()}
				</span>
			</div>
			<div
				class={`se-grid se-transition-[grid-template-rows] se-duration-180 se-ease-[ease] ${props.expanded ? 'se-grid-rows-[1fr]' : 'se-grid-rows-[0fr]'}`}
			>
				<div
					aria-hidden={!props.expanded}
					class={COLLAPSIBLE_INNER}
					ref={(el) => createEffect(() => el.toggleAttribute('inert', !props.expanded))}
				>
					<div class={ENTRY_BODY}>
						<div
							class={`se-px-1 se-text-[length:var(--font-ui-smaller)] se-leading-[--line-height-normal] se-[overflow-wrap:anywhere] ${isProgress() ? 'se-flex se-flex-col se-gap-1' : ''} ${state() === 'failed' ? 'se-text-[--text-error]' : 'se-text-[--text-muted]'}`}
						>
							<Show when={isProgress()} fallback={subtitle()}>
								<EntryProgress
									progress={progress}
									state={state()}
									translate={translate}
								/>
							</Show>
						</div>
						<Show when={confirmTasks()}>
							{(tasks) => (
								<ConfirmBody
									registerSelection={props.registerSelection}
									tasks={tasks()}
									translate={translate}
									unregisterSelection={props.unregisterSelection}
								/>
							)}
						</Show>
						<Show when={resultTasks()}>
							{(tasks) => <ResultTree tasks={tasks()} translate={translate} />}
						</Show>
					</div>
				</div>
			</div>
		</div>
	);
}
