import ModuleManagement from './module-management';
import { editableList, settingEntry as s, validateOnType } from './utils';
import { normalizeGlob } from '@/utils/glob-match';
import { describeError, toError } from '@repo/shared/error';
import { ExtraButtonComponent, Notice, PluginSettingTab, setTooltip } from 'obsidian';
import type { AugmentedSettingDefinitionItem, LabelDefinition } from './utils';
import type { Context, Events, Settings } from '@';
import type { Dispatch } from '@/modules/EventBus';
import type { AugmentedModuleMeta } from '@/modules/Extensibility';
import type { Fragment, Snippet, Translate } from '@/modules/I18n';
import type { ConflictResolverEntry, DeciderEntry, RemoteFsEntry } from '@/modules/Registrar';
import type { CallableOrObjectTree } from '@/modules/Setting';
import type { General, GlobStrategy, MaybePromise, StringKV } from '@/types';
import type { MemoryDBDatabase, StoreSync } from 'uni-kv';

const CHECK_CONNECTION_INTERVAL = 10_000;

export type HeadSettingTranslations = {
	moduleAutoUpdate: string;
	moduleAutoUpdateDescription: string;
	moduleManagement: string;
	moduleManagementDescription: string;
	backend: string;
	backendDescription: string;
	syncStrategy: string;
	syncStrategyDescription: string;
	globPlaceholder: string;
	checkConnectionFailed: string;
	checkConnectionSuccess: string;
	checkConnection: string;
	conflictResolveStrategy: string;
	conflictResolveStrategyDescription: string;
	xEnabled: Snippet<number>;
	xConfigured: Snippet<number>;
	settingTips: Fragment<{ labels: Array<LabelDefinition>; addLabel: typeof addLabel }>;
	syncStrategyTips: Fragment;
	addStrategy: string;
	noStrategyConfigured: string;
};

type CheckConnectionDB = MemoryDBDatabase<General, { lastCheckedFs?: string }>;

export default function headSettings(
	ctx: {
		translate: Translate<HeadSettingTranslations>;
		saveSettings: () => Promise<void>;
		settings: Settings;
		remoteFsRegistry: Map<string, RemoteFsEntry>;
		deciderRegistry: Map<string, DeciderEntry>;
		conflictResolverRegistry: Map<string, ConflictResolverEntry>;
		getCheckConnection: () => () => MaybePromise<void | Error>;
		memoryDB: CheckConnectionDB;
		matchLabel: () => LabelDefinition;
		speedLabel: () => LabelDefinition;
		dispatch: Dispatch<Events>;
		rerenderSettingTab: () => void;
		modules: StoreSync<AugmentedModuleMeta>;
	},
	getSettingTab: () => PluginSettingTab | undefined,
): CallableOrObjectTree {
	const {
		translate,
		saveSettings,
		settings,
		remoteFsRegistry,
		deciderRegistry,
		getCheckConnection,
		memoryDB,
		conflictResolverRegistry,
		matchLabel,
		speedLabel,
		dispatch,
		rerenderSettingTab,
	} = ctx;
	return {
		10: s(() => ({
			desc: translate('settingTips', { addLabel, labels: [matchLabel(), speedLabel()] }),
			name: 'dummy',
			render: (setting) => {
				setting.settingEl.addClass(
					'se-setting-hide-name',
					'se-setting-rendered-desc',
					'markdown-rendered',
				);
				queueMicrotask(() => {
					const tab = getSettingTab();
					if (!tab) return;
					const recurseLabel = (items: Array<AugmentedSettingDefinitionItem>) => {
						for (const item of items) {
							if ('labels' in item && item.labels) {
								const name = tab
									.getElementForDefinition(item)
									?.querySelector('.setting-item-name');
								if (!name) return;
								for (const label of item.labels) addLabel(name, label);
							}
							if ('items' in item) recurseLabel(item.items as never);
						}
					};
					recurseLabel(tab.settingItems);
				});
			},
			searchable: false,
		})),
		20: s(() => ({
			desc: translate('backendDescription'),
			labels: [matchLabel()],
			name: translate('backend'),
			render: (setting) => {
				let checks!: ReturnType<typeof setupCheckConnection>;
				setting
					.addExtraButton((button) => {
						checks = setupCheckConnection({
							button: button
								.setTooltip(translate('checkConnection'))
								.onClick(() => void checks.check(true)),
							getCheckConnection,
							logError: (error: Error) => dispatch('errorGeneral', error),
							memoryDB,
							settings,
							translate,
						});
						void checks.check(false);
					})
					.addDropdown((dropdown) => {
						for (const [key, { prettyName }] of remoteFsRegistry)
							dropdown.addOption(key, prettyName());
						dropdown.setValue(settings.remoteFs).onChange((value) => {
							settings.remoteFs = value;
							void checks.check();
							void saveSettings();
						});
					});
				return checks.cleanup;
			},
		})),
		30: s(() => ({
			desc: translate('moduleManagementDescription'),
			displayValue: translate(
				'xEnabled',
				ctx.modules.values().filter(({ enabled }) => enabled).length,
			),
			name: translate('moduleManagement'),
			page: () => new ModuleManagement(ctx as Context),
			type: 'page',
		})),
		40: s(() => ({
			control: { key: 'moduleAutoUpdate', type: 'toggle' },
			desc: translate('moduleAutoUpdateDescription'),
			name: translate('moduleAutoUpdate'),
		})),
		50: s(
			(self) => ({
				desc: translate('syncStrategyDescription'),
				displayValue: () => translate('xConfigured', settings.syncStrategy.length),
				items: Object.values(self).map((node) => node(node)),
				labels: [speedLabel()],
				name: translate('syncStrategy'),
				type: 'page',
			}),
			{
				1000: s(() => ({
					desc: translate('syncStrategyTips'),
					name: 'dummy',
					render: (setting) =>
						setting.settingEl.addClass(
							'se-setting-hide-name',
							'se-setting-rendered-desc',
							'markdown-rendered',
						),
					searchable: false,
				})),
				2000: s(() => {
					const options: StringKV = {};
					deciderRegistry.forEach(({ prettyName }, key) => {
						const name = prettyName?.();
						if (name) options[key] = name;
					});
					return editableList<GlobStrategy>({
						defaultValue: { expr: '', strategy: 'bidirectional' },
						identifier: 'syncStrategy',
						items: settings.syncStrategy,
						memoryDB,
						render: (setting, item, save) => {
							setting
								.addText((text) => {
									text.setPlaceholder(translate('globPlaceholder')).setValue(
										item.value.expr,
									);
									validateOnType<string>({
										immediate: true,
										onSave: (value) => {
											item.value.expr = value;
											item.valid = true;
											save();
										},
										parse: (value) => {
											item.value.expr = value;
											const normalized = normalizeGlob(value);
											if (normalized) return normalized;
											if (!item.valid) return;
											item.valid = false;
											save();
										},
										text,
									});
									if (item.new) text.inputEl.focus();
								})
								.addDropdown((dropdown) => {
									dropdown
										.addOptions(options)
										.setValue(item.value.strategy)
										.onChange((value) => {
											item.value.strategy = value;
											save();
										});
								});
						},
						reorder: true,
						rerenderSettingTab,
						saveSettings,
						translations: {
							add: translate('addStrategy'),
							empty: translate('noStrategyConfigured'),
						},
					});
				}),
			},
		),
		60: s(() => ({
			control: {
				key: 'conflictResolver',
				options: Object.fromEntries(
					[...conflictResolverRegistry].map(([key, { prettyName }]) => [
						key,
						prettyName(),
					]),
				),
				type: 'dropdown',
			},
			desc: translate('conflictResolveStrategyDescription'),
			name: translate('conflictResolveStrategy'),
		})),
	};
}

function setupCheckConnection({
	memoryDB,
	getCheckConnection,
	settings,
	translate,
	button,
	logError,
}: {
	memoryDB: CheckConnectionDB;
	getCheckConnection: () => () => MaybePromise<void | Error>;
	settings: Settings;
	translate: Translate<HeadSettingTranslations>;
	button: ExtraButtonComponent;
	logError: (error: Error) => void;
}) {
	let timeout: number | undefined;
	const possibleClasses = [
		'se-color-[--color-green]',
		'se-color-[--color-red]',
		'se-color-[--text-faint]',
		'se-animate-spin',
	];
	const setChecking = () => {
		const ele = button.setIcon('loader-circle').setDisabled(true)
			.extraSettingsEl.firstElementChild;
		if (!ele) return;
		ele.removeClasses(possibleClasses);
		ele.addClass('se-animate-spin', 'se-color-[--text-faint]');
	};
	const setSuccess = () => {
		const ele = button.setIcon('check').setDisabled(false).extraSettingsEl.firstElementChild;
		if (!ele) return;
		ele.removeClasses(possibleClasses);
		ele.addClass('se-color-[--color-green]');
	};
	const setError = () => {
		const ele = button.setIcon('cloud-off').setDisabled(false)
			.extraSettingsEl.firstElementChild;
		if (!ele) return;
		ele.removeClasses(possibleClasses);
		ele.addClass('se-color-[--color-red]');
	};
	const scheduleCheckConnection = () =>
		(timeout = window.setTimeout(() => void check(), CHECK_CONNECTION_INTERVAL));
	const cleanup = () => window.clearTimeout(timeout);

	const check = async (force = false) => {
		if (memoryDB.getMeta('lastCheckedFs') === settings.remoteFs && !force) {
			setSuccess();
			return;
		}
		if (!settings.remoteFs) {
			setError();
			return;
		}
		const onFailure = (error: Error) => {
			setError();
			if (force) new Notice(`${translate('checkConnectionFailed')}: ${error.message}`, 5000);
			logError(describeError(error, `Check connection to \`${settings.remoteFs}\` failed`));
			memoryDB.setMeta('lastCheckedFs', undefined);
			cleanup();
			scheduleCheckConnection();
		};

		try {
			setChecking();
			const failure = await getCheckConnection()();
			if (failure) onFailure(failure);
			else {
				memoryDB.setMeta('lastCheckedFs', settings.remoteFs);
				setSuccess();
				if (force) new Notice(translate('checkConnectionSuccess'));
			}
		} catch (error) {
			onFailure(toError(error));
		}
	};

	return { check, cleanup };
}

function addLabel(
	element: Element,
	{
		text,
		tooltip,
		color = 'var(--interactive-accent)',
		textColor = 'var(--text-on-accent)',
	}: LabelDefinition,
) {
	const tag = element.createSpan({ cls: 'flair', text });
	setTooltip(tag, tooltip);
	tag.style.setProperty('--flair-color', textColor);
	tag.style.setProperty('--flair-background', color);
	return tag;
}
