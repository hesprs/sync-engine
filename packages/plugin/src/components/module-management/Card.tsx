import ModuleEditorModal from '../ModuleEditorModal';
import { OFFICIAL_SOURCES } from '@/modules/Extensibility';
import { setIcon, setTooltip, ToggleComponent } from 'obsidian';
import { createEffect, Show } from 'solid-js';
import { compare } from 'verkit';
import type { ModuleManagementContext, PendingAction } from './index';
import type { AugmentedModuleMeta } from '@/modules/Extensibility';
import type { MaybePromise } from '@/types';

export default function Card(props: {
	ctx: Pick<
		ModuleManagementContext,
		| 'deleteModule'
		| 'disableModule'
		| 'downloadModule'
		| 'enableModule'
		| 'translate'
		| 'updateModuleMeta'
		| 'app'
		| 'readModule'
	>;
	upstream?: AugmentedModuleMeta;
	canonical: AugmentedModuleMeta;
	isLoaded: boolean;
	installed?: AugmentedModuleMeta;
	pendingAction?: PendingAction;
	runAction: (action: PendingAction, op: () => MaybePromise<void>) => void;
}) {
	const isInstalled = () => Boolean(props.installed);
	const hasUpdate = () =>
		props.upstream &&
		props.installed &&
		compare(props.upstream.version, props.installed.version) === 1;
	const busy = () => props.pendingAction !== undefined;
	const versionLabel = () => {
		if (hasUpdate())
			return `v${(props.installed as AugmentedModuleMeta).version}\u00A0\u00A0→\u00A0\u00A0v${(props.upstream as AugmentedModuleMeta).version}`;
		return `v${props.canonical.version}`;
	};

	return (
		<div class="se-flex se-min-h-40 se-flex-col se-gap-3 se-rounded-[--radius-s] se-border se-border-[--background-modifier-border] se-px-4 se-py-3 se-bg-[--background-primary-alt]">
			<div class="se-flex se-items-start se-justify-between se-gap-3">
				<div class="se-flex se-min-w-0 se-text-base se-font-semibold se-text-[--text-normal] se-break-words">
					<span
						class="se-flex se-items-center se-mr-2"
						ref={(el) => setIcon(el, props.canonical.icon)}
					/>
					{props.canonical.name}
				</div>
				<div class="se-flex-shrink-0 se-text-xs se-text-[--text-faint]">
					{versionLabel()}
				</div>
			</div>

			<div class="se-flex se-flex-1 se-flex-col se-gap-2">
				<div class="se-flex se-flex-wrap se-gap-2">
					<Show when={OFFICIAL_SOURCES.includes(props.canonical.source)}>
						<span class="flair se-m-0 se-prominent">
							{props.ctx.translate('official')}
						</span>
					</Show>
					<Show when={isInstalled()}>
						<span class="flair se-m-0">{props.ctx.translate('installed')}</span>
					</Show>
					<Show when={hasUpdate()}>
						<span class="flair se-m-0">{props.ctx.translate('updateAvailable')}</span>
					</Show>
				</div>
				<div class="se-flex-1 se-text-sm se-text-[--text-muted] se-break-words">
					{props.canonical.description}
				</div>
			</div>

			<div class="se-flex se-items-center se-justify-end se-gap-2">
				<Show when={props.canonical.readme}>
					<a
						class="clickable-icon se-rounded-md se-p-1"
						href={props.canonical.readme}
						ref={(ref) => {
							setIcon(ref, 'book-open-text');
							setTooltip(ref, props.ctx.translate('openReadme'));
						}}
					/>
				</Show>
				<Show when={!isInstalled() || hasUpdate()}>
					<ActionButton
						disabled={busy()}
						icon={hasUpdate() ? 'circle-fading-arrow-up' : 'download'}
						pending={props.pendingAction === 'download'}
						tooltip={
							hasUpdate()
								? props.ctx.translate('updateModule')
								: props.ctx.translate('downloadModule')
						}
						onClick={() =>
							props.runAction('download', () =>
								props.ctx.downloadModule(props.upstream ?? props.canonical),
							)
						}
					/>
				</Show>
				<Show when={isInstalled()}>
					<ActionButton
						disabled={busy()}
						icon="trash-2"
						pending={props.pendingAction === 'delete'}
						tooltip={props.ctx.translate('deleteModule')}
						onClick={() =>
							props.runAction('delete', () =>
								props.ctx.deleteModule(props.canonical.id),
							)
						}
					/>
					<ActionButton
						disabled={busy()}
						icon="pencil"
						pending={props.pendingAction === 'editInfo'}
						tooltip={props.ctx.translate('editModuleInformation')}
						onClick={() =>
							new ModuleEditorModal(props.ctx, {
								initial: props.canonical,
								onSave: (newMeta) =>
									props.runAction('editInfo', () =>
										props.ctx.updateModuleMeta(newMeta),
									),
							}).open()
						}
					/>
					<EnableToggle
						disabled={busy()}
						enabled={props.isLoaded}
						translate={props.ctx.translate}
						onEnable={() =>
							props.runAction('enable', () =>
								props.ctx.enableModule(props.canonical.id),
							)
						}
						onDisable={() =>
							props.runAction('disable', () =>
								props.ctx.disableModule(props.canonical.id),
							)
						}
					/>
				</Show>
			</div>
		</div>
	);
}

function EnableToggle(props: {
	disabled: boolean;
	enabled: boolean;
	translate: ModuleManagementContext['translate'];
	onEnable: () => void;
	onDisable: () => void;
}) {
	let toggleEl: HTMLDivElement;
	let toggle: ToggleComponent;

	createEffect(() => {
		if (toggle.getValue() !== props.enabled) toggle.setValue(props.enabled);
		toggle.setDisabled(props.disabled);
		setTooltip(
			toggleEl,
			props.enabled ? props.translate('disableModule') : props.translate('enableModule'),
		);
	});

	return (
		<div
			class="se-flex se-items-center"
			ref={(el) => {
				toggleEl = el;
				toggle = new ToggleComponent(el)
					.setValue(props.enabled)
					.setDisabled(props.disabled)
					.onChange((value) => {
						if (value) props.onEnable();
						else props.onDisable();
					});
			}}
		/>
	);
}

function ActionButton(props: {
	disabled: boolean;
	icon: string;
	onClick: () => void;
	pending: boolean;
	tooltip: string;
}) {
	let button: HTMLButtonElement;

	createEffect(() => {
		setIcon(button, props.pending ? 'loader-circle' : props.icon);
		button.ariaLabel = props.tooltip;
		setTooltip(button, props.tooltip);
		const iconSvg = button.firstElementChild;
		if (iconSvg) iconSvg.classList.toggle('se-animate-spin', props.pending);
	});

	return (
		<button
			class="clickable-icon se-rounded-md se-p-1"
			disabled={props.disabled}
			onClick={props.onClick}
			ref={(ref) => (button = ref)}
			style={{ opacity: props.disabled ? '0.45' : '1' }}
			type="button"
		/>
	);
}
