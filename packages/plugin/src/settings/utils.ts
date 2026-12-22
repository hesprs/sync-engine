import { formatFileSize, formatTime, parseFileSize, parseTime } from '@/utils/unit-converter';
import { setIcon } from 'obsidian';
import type { CallableOrObjectTree, SettingTree } from '@/modules/Setting';
import type { General, MaybePromise, TogglableValue } from '@/types';
import type {
	ExtraButtonComponent,
	Setting,
	SettingDefinition,
	SettingDefinitionGroup,
	SettingDefinitionList,
	SettingDefinitionPage,
	SettingGroupItem,
	TextComponent,
} from 'obsidian';
import type { MemoryDBDatabase, MemoryDBStore } from 'uni-kv';

type InputType = 'number' | 'time' | 'fileSize';
type EphemeralEditableItem<T> = { valid: boolean; new: boolean; value: T };
export type AugmentedSettingDefinitionItem<K extends string = string> =
	| SettingDefinitionGroup<K>
	| SettingDefinitionList<K>
	| (SettingDefinitionPage<K> & { labels?: Array<LabelDefinition> })
	| (SettingDefinition<K> & { labels?: Array<LabelDefinition> });
export type LabelDefinition = { text: string; tooltip: string; color?: string; textColor?: string };

export function settingEntry(
	parent: (self: SettingTree) => AugmentedSettingDefinitionItem,
	children?: CallableOrObjectTree,
): CallableOrObjectTree {
	return children ? Object.assign(parent, children) : (parent as never);
}

function setWarningIfNotExist(): void {
	const name = '--sync-engine-warning';
	if (activeDocument.body.style.getPropertyValue(name)) return;
	const dummy = createDiv();
	setIcon(dummy, 'triangle-alert');
	(dummy.firstElementChild as SVGSVGElement).setAttr(
		'stroke',
		getComputedStyle(activeDocument.body).getPropertyValue('--text-warning'),
	);
	activeDocument.body.style.setProperty(
		name,
		`url("data:image/svg+xml,${encodeURIComponent(dummy.innerHTML)}")`,
	);
}

export function validateOnType<T>({
	text,
	parse,
	onSave,
	format = String,
	immediate = false,
}: {
	text: TextComponent;
	parse: (value: string) => T | undefined;
	format?: (value: T) => string;
	onSave: (value: T) => void;
	immediate?: boolean;
}) {
	setWarningIfNotExist();
	let validValue: T | undefined;
	const invalid = 'se-invalid-input';
	const handleInput = (value: string) => {
		validValue = parse(value);
		if (validValue === undefined) text.inputEl.addClass(invalid);
		else text.inputEl.removeClass(invalid);
	};
	text.onChange(handleInput).inputEl.addEventListener('blur', () => {
		if (validValue === undefined) return;
		onSave(validValue);
		text.setValue(format(validValue));
	});
	if (immediate) handleInput(text.getValue());
}

export function togglableValue({
	placeholder,
	field,
	type,
	saveSettings,
	rejectZero,
	onChange,
	onToggle,
}: {
	placeholder: string;
	field: TogglableValue;
	type: InputType;
	saveSettings: () => Promise<void>;
	rejectZero?: boolean;
	onChange?: (value: number) => void;
	onToggle?: (value: boolean) => void;
}): (setting: Setting) => void {
	return (setting) => {
		setting
			.setClass('se-column')
			.addText((text) => {
				text.setPlaceholder(placeholder).setValue(formatType(field.value, type));
				validateOnType<number>({
					format: (value) => formatType(value, type),
					onSave: (value) => {
						field.value = value;
						onChange?.(value);
						void saveSettings();
					},
					parse: (value) => {
						const parsedValue = parseType(value, type);
						if (
							parsedValue !== undefined &&
							!Number.isNaN(parsedValue) &&
							parsedValue >= 0 &&
							(!rejectZero || parsedValue)
						)
							return parsedValue;
					},
					text,
				});
			})
			.addToggle((toggle) => {
				toggle.setValue(field.enabled);
				toggle.onChange((value) => {
					if (value !== field.enabled) {
						field.enabled = value;
						onToggle?.(value);
						void saveSettings();
					}
				});
			});
	};
}

export function editableList<T>({
	memoryDB,
	items,
	identifier,
	saveItems,
	defaultValue,
	render,
	translations: { add, empty, heading },
	rerenderSettingTab,
	extraButtons,
	reorder,
}: {
	memoryDB: MemoryDBDatabase<General, General>;
	items: Array<T>;
	identifier: string;
	saveItems: (items: Array<T>) => MaybePromise<void>;
	rerenderSettingTab: () => void;
	defaultValue: T;
	render: (
		setting: Setting,
		item: EphemeralEditableItem<T>,
		save: () => void,
	) => void | (() => void);
	translations: { add: string; empty: string; heading?: string };
	extraButtons?: Array<
		(
			button: ExtraButtonComponent,
			list: Array<EphemeralEditableItem<T>>,
			save: () => void,
		) => void
	>;
	reorder?: boolean;
}): SettingDefinitionList {
	const ephemeralStore = memoryDB.getStore('ephemeralEditableLists') as MemoryDBStore<
		Array<EphemeralEditableItem<General>>
	>;
	let list: Array<EphemeralEditableItem<T>> | undefined = ephemeralStore.get(identifier);
	if (!list) {
		list = items.map((value) => ({ new: false, valid: true, value }));
		ephemeralStore.set(identifier, list);
	}
	ephemeralStore.set(identifier, list);
	const saveEdit = () => {
		items.length = 0;
		items.push(...list.filter(({ valid }) => valid).map(({ value }) => value));
		void saveItems(items);
	};
	const listItems: Array<SettingGroupItem> = [];
	const repopulateItems = () => {
		listItems.length = 0;
		listItems.push(
			...list.map((item) => ({
				name: '',
				render: (setting: Setting) => {
					setting.settingEl.addClass('se-editable-list');
					const cleanup = render(setting, item, saveEdit);
					if (item.new) item.new = false;
					return cleanup;
				},
				searchable: false,
			})),
		);
	};
	repopulateItems();
	return {
		addItem: {
			action: () => {
				list.push({ new: true, valid: false, value: structuredClone(defaultValue) });
				rerenderSettingTab();
			},
			name: add,
		},
		emptyState: empty,
		extraButtons: extraButtons
			? extraButtons.map((fn) => (button: ExtraButtonComponent) => fn(button, list, saveEdit))
			: undefined,
		heading,
		items: listItems,
		onDelete: (index) => {
			list.splice(index, 1);
			saveEdit();
			rerenderSettingTab();
		},
		onReorder: reorder
			? (oldIndex, newIndex) => {
					const [moved] = list.splice(oldIndex, 1);
					list.splice(newIndex, 0, moved);
					saveEdit();
					repopulateItems();
				}
			: undefined,
		type: 'list',
	};
}

function formatType(value: number, type: InputType): string {
	switch (type) {
		case 'number': {
			return value.toString();
		}
		case 'time': {
			return formatTime(value);
		}
		case 'fileSize': {
			return formatFileSize(value);
		}
	}
}

function parseType(value: string, type: InputType): number | undefined {
	switch (type) {
		case 'number': {
			return Number.parseFloat(value);
		}
		case 'time': {
			return parseTime(value);
		}
		case 'fileSize': {
			return parseFileSize(value);
		}
	}
}
