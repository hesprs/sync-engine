import { exchangeCodeForTokens, startAuthorization } from '@/dropbox/auth';
import { settingEntry as s } from '@hesprs/sync-engine-sdk/runtime';
import { describeError, toError } from '@repo/shared/error';
import { normalizeBaseDir } from '@repo/shared/path';
import { Modal, Notice, Platform, Setting } from 'obsidian';
import type { PendingAuthorization, TokenManager } from '@/dropbox/auth';
import type { DropboxSettings } from '@/validation';
import type {
	CallableOrObjectTree,
	Dispatch,
	Events,
	Fragment,
	LabelDefinition,
	Snippet,
	Translate,
	Translations,
} from '@hesprs/sync-engine-sdk';
import type { App, SettingGroupItem } from 'obsidian';

export type DropboxTranslations = {
	dropbox: string;
	connectAccount: string;
	connectAccountDescription: string;
	connect: string;
	disconnect: string;
	connectTitle: string;
	connectInstruction: Fragment<string>;
	openDropbox: string;
	waitingApproval: string;
	connectSuccess: string;
	baseDirectory: string;
	baseDirectoryDescription: string;
	baseDirectoryPlaceholder: string;
	useTrash: string;
	useTrashDescription: string;
	authorizationFailed: Snippet<string>;
};

type ConnectModalOptions = {
	translate: Translate<DropboxTranslations & Translations>;
	url: string;
	onClose: () => void;
};

class ConnectModal extends Modal {
	constructor(
		app: App,
		private readonly options: ConnectModalOptions,
	) {
		super(app);
	}

	onOpen(): void {
		const {
			contentEl,
			titleEl,
			options: { translate, url },
		} = this;
		titleEl.setText(translate('connectTitle'));
		contentEl.addClass('markdown-rendered');
		contentEl.createEl('p', { text: translate('connectInstruction', url) });
		contentEl.createEl('p', { cls: 'dropbox-auth-status', text: translate('waitingApproval') });
		new Setting(contentEl)
			.addButton((button) =>
				button
					.setButtonText(translate('cancel'))
					.setDestructive()
					.onClick(() => this.close()),
			)
			.addButton((button) =>
				button
					.setCta()
					.setButtonText(translate('openDropbox'))
					.onClick(() => {
						if (Platform.isLinux && Platform.isDesktop) {
							const env = { ...process.env };
							delete env.CHROME_DESKTOP;
							// oxlint-disable-next-line import/no-nodejs-modules typescript/no-require-imports typescript/no-var-requires unicorn/prefer-module : Opening a Chromium-based browser via Electron on Linux will make the browser unable to handle custom-scheme URIs: https://github.com/electron/electron/issues/56402
							(
								window.require(
									'node:child_process',
								) as typeof import('node:child_process')
							)
								.spawn('xdg-open', [url], { detached: true, env, stdio: 'ignore' })
								.unref();
							// Must open externally as Obsidian's WebViewer core plugin could intercept the link, and itself cannot handle obsidian:// scheme
						} else window.open(url, '_external');
						button.setIcon('check');
					}),
			);
	}

	onClose(): void {
		this.contentEl.empty();
		this.options.onClose();
	}
}

export default function dropboxSetting(
	{
		translate,
		saveSettings,
		app,
		matchLabel,
		refreshSettingTab,
		dispatch,
	}: {
		translate: Translate<DropboxTranslations>;
		saveSettings: () => Promise<void>;
		app: App;
		matchLabel: () => LabelDefinition;
		refreshSettingTab: () => void;
		dispatch: Dispatch<Events>;
	},
	settings: DropboxSettings,
	tokenManager: TokenManager,
	pending: PendingAuthorization,
): CallableOrObjectTree {
	const connectDropbox = async () => {
		let cancelled = false;
		try {
			const { state, url, verifier } = await startAuthorization();
			const modal = new ConnectModal(app, {
				onClose: () => {
					cancelled = true;
					pending.cancel(state);
				},
				translate,
				url,
			});
			modal.open();
			try {
				const { code } = await pending.waitFor(state);
				const { accessToken, accountId, expiresIn, refreshToken } =
					await exchangeCodeForTokens({ code, verifier });
				tokenManager.setRefreshToken(refreshToken);
				settings.accountId = accountId;
				tokenManager.setToken(accessToken, expiresIn);
				void saveSettings();
				new Notice(translate('connectSuccess'));
				refreshSettingTab();
			} finally {
				modal.close();
			}
		} catch (error) {
			if (cancelled) return;
			const parsedError = toError(error);
			new Notice(translate('authorizationFailed', parsedError.message), 5);
			dispatch('errorGeneral', describeError(parsedError, 'Dropbox auth failed'));
		}
	};

	return {
		803: s(
			(self) => ({
				heading: translate('dropbox'),
				items: Object.values(self).map((node) => node(node) as SettingGroupItem),
				type: 'group',
			}),
			{
				1000: s(() => ({
					desc: translate('connectAccountDescription'),
					id: 'connectAccount',
					name: translate('connectAccount'),
					render: (setting) => {
						setting.addButton((button) =>
							button
								.setButtonText(translate('connect'))
								.setCta()
								.onClick(() => connectDropbox()),
						);
					},
					visible: () => !tokenManager.getRefreshToken(),
				})),
				1100: s(() => ({
					desc: translate('connectSuccess'),
					id: 'accountConnected',
					name: translate('connectAccount'),
					render: (setting) => {
						setting.addButton((button) =>
							button
								.setButtonText(translate('disconnect'))
								.setDestructive()
								.onClick(async () => {
									if (tokenManager.getRefreshToken()) {
										await tokenManager.deleteRefreshToken();
										settings.accountId = '';
										tokenManager.invalidate();
										void saveSettings();
									}
									refreshSettingTab();
								}),
						);
					},
					visible: () => Boolean(tokenManager.getRefreshToken()),
				})),
				2000: s(() => ({
					desc: translate('baseDirectoryDescription'),
					labels: [matchLabel()],
					name: translate('baseDirectory'),
					render: (setting) => {
						setting.addText((text) => {
							text.setPlaceholder(translate('baseDirectoryPlaceholder'))
								.setValue(settings.baseDirectory)
								.inputEl.addEventListener('blur', () => {
									const normalized = normalizeBaseDir(text.getValue().trim());
									text.setValue(normalized);
									settings.baseDirectory = normalized;
									void saveSettings();
								});
						});
					},
				})),
				3000: s(() => ({
					desc: translate('useTrashDescription'),
					name: translate('useTrash'),
					render: (setting) => {
						setting.addToggle((toggle) =>
							toggle.setValue(settings.useTrash).onChange((value) => {
								settings.useTrash = value;
								void saveSettings();
							}),
						);
					},
				})),
			},
		),
	};
}
