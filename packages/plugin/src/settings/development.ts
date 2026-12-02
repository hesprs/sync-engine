import { generateEditableList, reactivelyValidate, settingEntry as s } from './utils';
import { decodeBase64 } from '@repo/shared/binary';
import { formatUrl, normalizeBaseDir, parseUrl } from '@repo/shared/path';
import { Notice } from 'obsidian';
import type { Settings } from '@';
import type { ModuleSourceConfig } from '@/modules/Extensibility';
import type { Snippet, Translate } from '@/modules/I18n';
import type { CallableOrObjectTree } from '@/modules/Setting';
import type { MaybePromise } from '@/types';
import type { SettingGroupItem } from 'obsidian';
import type { FnVar, MemoryDBDatabase } from 'uni-kv';

export type DevelopmentSettingTranslations = {
	development: string;
	clearRecords: string;
	recordsCleared: string;
	clear: string;
	clearRecordsDescription: string;
	export: string;
	exportLogsDescription: string;
	exportLogsDirectoryPlaceholder: string;
	exportLogsToFile: string;
	moduleSources: string;
	moduleSourcesDescription: string;
	edit: string;
	xConfigured: Snippet<number>;
	addSource: string;
	noSourceConfigured: string;
	moduleSourcePlaceholder: string;
	moduleSourcePublicKeyPlaceholder: string;
};

export default function developmentSettings(ctx: {
	translate: Translate<DevelopmentSettingTranslations>;
	deleteRecordStore: (namespace?: string) => MaybePromise<void>;
	exportLogs: () => Promise<void>;
	settings: Settings;
	saveSettings: () => Promise<void>;
	memoryDB: MemoryDBDatabase;
	rerenderSettingTab: () => void;
	moduleSources: FnVar<Array<ModuleSourceConfig>>;
}): CallableOrObjectTree {
	const {
		translate,
		exportLogs,
		deleteRecordStore,
		settings,
		saveSettings,
		memoryDB,
		rerenderSettingTab,
	} = ctx;
	return {
		5000: s(
			(self) => ({
				heading: translate('development'),
				items: Object.values(self).map((node) => node(node) as SettingGroupItem),
				type: 'group',
			}),
			{
				1000: s(() => ({
					desc: translate('clearRecordsDescription'),
					name: translate('clearRecords'),
					render: (setting) => {
						setting.addButton((button) =>
							button
								.setButtonText(translate('clearRecords'))
								.setDestructive()
								.onClick(async () => {
									await deleteRecordStore();
									new Notice(translate('recordsCleared'));
								}),
						);
					},
				})),
				2000: s(() => ({
					desc: translate('exportLogsDescription'),
					name: translate('exportLogsToFile'),
					render: (setting) => {
						setting
							.addText((text) =>
								text
									.setValue(settings.exportLogsDirectory)
									.setPlaceholder(translate('exportLogsDirectoryPlaceholder'))
									.inputEl.addEventListener('blur', () => {
										const normalized = normalizeBaseDir(text.getValue().trim());
										if (settings.exportLogsDirectory !== normalized) {
											settings.exportLogsDirectory = normalized;
											void saveSettings();
										}
										text.setValue(normalized);
									}),
							)
							.addButton((button) => {
								button
									.setButtonText(translate('export'))
									.onClick(exportLogs)
									.setClass('se-button-shrink');
							});
					},
				})),
				3000: s(
					(self) => ({
						desc: translate('moduleSourcesDescription'),
						displayValue: () => translate('xConfigured', ctx.moduleSources().length),
						items: Object.values(self).map((node) => node(node)),
						name: translate('moduleSources'),
						type: 'page',
					}),
					{
						1000: s(() =>
							generateEditableList({
								defaultValue: { publicKey: '', url: '' },
								identifier: 'moduleSources',
								items: ctx.moduleSources(),
								memoryDB,
								render: (setting, item, save) => {
									let urlValid = item.valid;
									let pubValid = item.valid;
									const andValid = (
										target: 'url' | 'pub',
										value: boolean,
									): undefined => {
										if (target === 'pub') pubValid = value;
										else urlValid = value;
										const newValid = urlValid && pubValid;
										if (item.valid === newValid && !newValid) return;
										item.valid = newValid;
										save();
									};
									setting
										.addText((text) => {
											text.setPlaceholder(
												translate('moduleSourcePlaceholder'),
											).setValue(formatUrl(item.value.url));
											reactivelyValidate<string>({
												format: formatUrl,
												immediate: true,
												onSave: (value) => {
													item.value.url = value;
													andValid('url', true);
												},
												parse: (value) => {
													item.value.url = value;
													return (
														parseUrl(value) ?? andValid('url', false)
													);
												},
												text,
											});
											if (item.new) text.inputEl.focus();
										})
										.addText((text) => {
											text.setPlaceholder(
												translate('moduleSourcePublicKeyPlaceholder'),
											).setValue(item.value.publicKey);
											reactivelyValidate<string>({
												immediate: true,
												onSave: (value) => {
													item.value.publicKey = value;
													andValid('pub', true);
												},
												parse: (value) => {
													item.value.publicKey = value;
													const trimmed = value.trim();
													try {
														const bytes = decodeBase64(trimmed);
														if (bytes.byteLength === 65) return trimmed;
													} catch {
														// Pass-through
													}
													andValid('pub', false);
												},
												text,
											});
										});
								},
								reorder: true,
								rerenderSettingTab,
								saveSettings: (items) => ctx.moduleSources(items),
								translations: {
									add: translate('addSource'),
									empty: translate('noSourceConfigured'),
								},
							}),
						),
					},
				),
			},
		),
	};
}
