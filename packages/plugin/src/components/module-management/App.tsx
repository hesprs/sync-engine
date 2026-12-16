import CodeInputModal from '../CodeInputModal';
import Card from './Card';
import { MODULE_EXTENSION } from '@/modules/Extensibility';
import { ExtraButtonComponent, Menu, Notice, prepareFuzzySearch, SearchComponent } from 'obsidian';
import { createEffect, createMemo, createSignal, For, onMount, Show } from 'solid-js';
import { compare } from 'verkit';
import type { ModuleManagementContext } from '.';
import type { AugmentedModuleMeta } from '@/modules/Extensibility';
import type { MaybePromise } from '@/types';
import type { MenuItem, SearchResult } from 'obsidian';

const ALTERNATIVE_MODULE_EXTENSION = '.mjs';

type MergedMeta = {
	canonical: AugmentedModuleMeta;
	installed?: AugmentedModuleMeta;
	upstream?: AugmentedModuleMeta;
};

export default function App(props: {
	el: Element;
	ctx: ModuleManagementContext;
	isUnmounted: () => boolean;
}) {
	const t = props.ctx.translate;
	const [sourceModules, setSourceModules] = createSignal<Array<AugmentedModuleMeta>>([]);
	const [query, setQuerySignal] = createSignal('');
	const [showInstalledOnly, setShowInstalledOnlySignal] = createSignal(false);
	const [hasLoaded, setHasLoaded] = createSignal(false);
	const [isLoading, setIsLoading] = createSignal(false);
	const [isPluginOutdated, setIsPluginOutdated] = createSignal(props.ctx.pluginOutdated);

	const refreshSources = async (manual = false) => {
		if (props.isUnmounted() || isLoading()) return;
		setIsLoading(true);
		try {
			const modules = await props.ctx.fetchSources(manual);
			if (props.isUnmounted()) return;
			setSourceModules(modules);
			setHasLoaded(true);
			setIsPluginOutdated(props.ctx.pluginOutdated);
		} finally {
			if (!props.isUnmounted()) setIsLoading(false);
		}
	};

	const mergedModules = createMemo<Record<string, MergedMeta>>(() => {
		const installedMeta = props.ctx.solidifiedModules;
		const sourceMap = new Map<string, Array<AugmentedModuleMeta>>();
		for (const module of sourceModules()) {
			let existing = sourceMap.get(module.id);
			if (!existing) {
				existing = [];
				sourceMap.set(module.id, existing);
			}
			existing.push(module);
		}
		const result: Record<string, MergedMeta> = {};
		const ids = new Set([...sourceMap.keys(), ...Object.keys(installedMeta)]);
		for (const id of ids) {
			const installed = installedMeta[id];
			const sourceMapModules = sourceMap.get(id);
			const upstream = sourceMapModules
				? installed
					? sourceMapModules.find(({ source }) => source === installed.source)
					: sourceMapModules.reduce((max, cur) =>
							compare(cur.version, max.version) === 1 ? cur : max,
						)
				: undefined;
			const canonical = installed ?? upstream;
			result[id] = { canonical, installed, upstream };
		}
		return result;
	});

	const visibleIds = createMemo<Array<string>>(() => {
		const entries = Object.entries(mergedModules()).filter(
			([, meta]) => !showInstalledOnly() || Boolean(meta.installed),
		);
		const normalizedQuery = query().trim();
		if (!normalizedQuery)
			return entries.sort(([a], [b]) => a.localeCompare(b)).map(([id]) => id);
		const match = prepareFuzzySearch(normalizedQuery);
		return entries
			.map(([id, meta]) => ({ id, score: getModuleScore(match, meta.canonical) }))
			.filter((entry): entry is { id: string; score: number } => entry.score !== undefined)
			.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
			.map(({ id }) => id);
	});

	createEffect(() => {
		if (isLoading()) props.el.addClass('is-loading');
		else props.el.removeClass('is-loading');
	});

	onMount(() => void refreshSources());

	return (
		<>
			<div
				class="se-flex se-items-center se-gap-2 se-py-4"
				ref={(controls) => {
					new SearchComponent(controls)
						.setPlaceholder(t('searchModules'))
						.onChange(setQuerySignal)
						.setClass('se-grow').inputEl.spellcheck = false;
					const menu = new Menu()
						.addItem((item) =>
							item
								.setIcon('hard-drive-download')
								.setTitle(t('showInstalledOnly'))
								.setChecked(showInstalledOnly())
								.onClick(() => {
									setShowInstalledOnlySignal(!showInstalledOnly());
									item.setChecked(showInstalledOnly());
								}),
						)
						.addItem((item) =>
							pickFile(
								item.setIcon('package').setTitle(t('installModuleFromFile')),
								async (fileObj) => {
									if (
										!fileObj.name.endsWith(MODULE_EXTENSION) &&
										!fileObj.name.endsWith(ALTERNATIVE_MODULE_EXTENSION)
									) {
										new Notice(t('moduleExtensionWarning'));
										return;
									}
									const { name } = await fileObj
										.text()
										.then(props.ctx.installModuleFromCode);
									new Notice(t('moduleXInstalled', name));
								},
							),
						)
						.addItem((item) =>
							item
								.setIcon('code-xml')
								.setTitle(t('installModuleFromCode'))
								.onClick(() =>
									new CodeInputModal(props.ctx, async (code) => {
										const { name } =
											await props.ctx.installModuleFromCode(code);
										new Notice(t('moduleXInstalled', name));
									}).open(),
								),
						)
						.addItem((item) =>
							item
								.setIcon('rotate-cw')
								.setTitle(t('refreshSources'))
								.onClick(() => refreshSources(true)),
						);

					new ExtraButtonComponent(controls)
						.setIcon('settings')
						.extraSettingsEl.onClickEvent((event) => menu.showAtMouseEvent(event));
				}}
			/>
			<div class="se-flex se-flex-col se-gap-3 se-pb-1">
				<Show
					when={visibleIds().length}
					fallback={
						<div class="se-flex se-min-h-40 se-items-center se-justify-center se-rounded-md se-border se-border-[--background-modifier-border] se-px-4 se-py-6 se-text-center se-text-[--text-muted] se-bg-[--background-primary-alt]">
							{getEmptyStateText({
								hasLoaded: hasLoaded(),
								isLoading: isLoading(),
								query: query(),
								showInstalledOnly: showInstalledOnly(),
								translate: t,
							})}
						</div>
					}
				>
					<div
						class="se-grid se-gap-3"
						style={{
							'grid-template-columns':
								'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
						}}
					>
						<For each={visibleIds()}>
							{(id) => {
								const get = () => mergedModules()[id];
								return (
									<Card
										ctx={props.ctx}
										upstream={get().upstream}
										canonical={get().canonical}
										installed={get().installed}
									/>
								);
							}}
						</For>
					</div>
				</Show>
				<Show when={isPluginOutdated()}>
					<div class="se-text-center se-text-[--text-faint] se-mt-4">
						{props.ctx.translate('someModulesHidden')}
					</div>
				</Show>
			</div>
		</>
	);
}

function getEmptyStateText(ctx: {
	hasLoaded: boolean;
	isLoading: boolean;
	query: string;
	showInstalledOnly: boolean;
	translate: ModuleManagementContext['translate'];
}) {
	if (ctx.isLoading && !ctx.hasLoaded) return ctx.translate('loadingModules');
	if (ctx.query.trim()) return ctx.translate('noMatchingModulesFound');
	if (ctx.showInstalledOnly) return ctx.translate('noInstalledModulesFound');
	return ctx.translate('noModulesAvailable');
}

function getModuleScore(match: (text: string) => SearchResult | null, module: AugmentedModuleMeta) {
	const nameScore = match(module.name)?.score ?? undefined;
	const descriptionScore = module.description
		? (match(module.description)?.score ?? undefined)
		: undefined;
	if (nameScore === undefined && descriptionScore === undefined) return;
	return (nameScore ?? 0) + (descriptionScore ?? 0);
}

function pickFile({ dom }: MenuItem, handler: (file: File) => MaybePromise<void>) {
	dom.addClass('se-relative');
	dom.createEl('input', {
		attr: { accept: '.js,.mjs', title: '' },
		cls: 'se-absolute se-inset-0 se-opacity-0',
		type: 'file',
	}).addEventListener('change', (e) => {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		void handler(file);
	});
}
