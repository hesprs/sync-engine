import App from './App';
import { render } from 'solid-js/web';
import type { AugmentedModuleMeta } from '@/modules/Extensibility';
import type { Fragment, Snippet, Translate } from '@/modules/I18n';
import type { App as ObsidianApp } from 'obsidian';
import type { StoreSync } from 'uni-kv';

export type PendingAction = 'delete' | 'disable' | 'download' | 'enable' | 'editInfo';

export type ModuleManagementTranslations = {
	disableModule: string;
	downloadModule: string;
	enableModule: string;
	installed: string;
	loadingModules: string;
	noInstalledModulesFound: string;
	noMatchingModulesFound: string;
	noModulesAvailable: string;
	updateAvailable: string;
	updateModule: string;
	deleteModule: string;
	editModuleInformation: string;
	official: string;
	someModulesHidden: string;
	openReadme: string;
	searchModules: string;
	moduleManagement: string;
	showInstalledOnly: string;
	installModuleFromFile: string;
	installModuleFromCode: string;
	moduleExtensionWarning: Fragment;
	moduleXInstalled: Snippet<string>;
	refreshSources: string;
};

export type ModuleManagementContext = {
	installModuleFromCode: (
		module: string,
		initial?: Partial<AugmentedModuleMeta>,
	) => Promise<AugmentedModuleMeta>;
	fetchSources: (manual?: boolean) => Promise<Array<AugmentedModuleMeta>>;
	readModule: (id: string) => Promise<string>;
	modules: StoreSync<AugmentedModuleMeta>;
	loadedModules: Map<string, unknown>;
	downloadModule: (meta: AugmentedModuleMeta) => Promise<void>;
	deleteModule: (id: string) => Promise<void>;
	loadModule: (meta: AugmentedModuleMeta) => Promise<void>;
	unloadModule: (id: string) => void;
	enableModule: (id: string) => Promise<void>;
	disableModule: (id: string) => void;
	translate: Translate<ModuleManagementTranslations>;
	updateModuleMeta: (meta: AugmentedModuleMeta) => Promise<void>;
	app: ObsidianApp;
	pluginOutdated: boolean;
};

export function mountModuleManagement(el: Element, ctx: ModuleManagementContext) {
	let isUnmounted = false;
	const unmount = render(() => App({ ctx, el, isUnmounted: () => isUnmounted }), el);
	return () => {
		isUnmounted = true;
		unmount();
	};
}
