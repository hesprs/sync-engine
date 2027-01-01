// oxlint-disable typescript/no-extraneous-class
// oxlint-disable no-useless-constructor
// oxlint-disable no-empty-function
// oxlint-disable import/no-nodejs-modules
import { mock } from 'bun:test';

Object.assign(globalThis, {
	createSpan: () => {},
	sleep: (milliseconds: number) =>
		new Promise<void>((resolve) => setTimeout(resolve, milliseconds)),
	window: globalThis,
});

const obsidian = {
	App: class {},
	ButtonComponent: class {},
	ConfirmationModal: class {},
	Modal: class {},
	Notice: class {
		constructor(_message: string) {}
	},
	Platform: {
		isAndroidApp: false,
		isDesktop: true,
		isIosApp: false,
		isLinux: false,
		isMacOS: false,
		isMobile: false,
		isMobileApp: false,
		isPhone: false,
		isTablet: false,
		isWin: false,
	},
	Plugin: class {},
	PluginSettingTab: class {},
	ProgressBarComponent: class {},
	SecretComponent: class {},
	Setting: class {},
	TFile: class {},
	TFolder: class {},
	TextComponent: class {},
	Vault: class {},
	apiVersion: '1.15.1',
	getLanguage: () => 'en',
	normalizePath: (path: string) => path.replaceAll('\\', '/').replaceAll(/\/+/gu, '/'),
	requestUrl: () => ({ headers: {}, status: 200, text: '' }),
	requireApiVersion: () => true,
	setIcon: () => {},
	setTooltip: () => {},
};

void mock.module('obsidian', () => obsidian);
