import 'tsdown/client';
import { bearerMiddleware, PendingAuthorization, TokenManager } from '@/dropbox/auth';
import checkConnection from '@/dropbox/check-connection';
import DropboxFs from '@/dropbox/fs';
import { en, ko, ru, zh, zhTW } from '@/i18n';
import dropboxOptimizer from '@/optimizer';
import dropboxSetting from '@/setting';
import styles from '@/styles.css?inline';
import { DEFAULT_SETTINGS, validation } from '@/validation';
import { digOriginal, prefixWrapper } from '@hesprs/sync-engine-sdk';
import type { DropboxTranslations } from '@/setting';
import type { DropboxSettings } from '@/validation';
import type {
	Context,
	FsWrapperEntry,
	ObsidianLanguageCode,
	OptimizerEntry,
	RemoteFsEntry,
	RemoteRequestMiddlewareEntry,
	SelectFromContext,
	SettingEntry,
	Settings,
	Translate,
	TranslationResource,
	Translations,
} from '@hesprs/sync-engine-sdk';
import type { App, ObsidianProtocolHandler } from 'obsidian';

export default class Dropbox {
	private readonly cleanup: Array<() => void> = [];
	private readonly tokenManager: TokenManager;
	private readonly pending = new PendingAuthorization();
	readonly moduleSettings = DEFAULT_SETTINGS;
	declare settings: Settings;

	constructor(
		private readonly ctx: SelectFromContext<{
			translate: Translate<Translations & DropboxTranslations>;
			registerRemoteFs: (id: string, entry: RemoteFsEntry) => () => void;
			app: App;
			registerRemoteFsWrapper: (entry: FsWrapperEntry) => () => void;
			registerRemoteRequestMiddleware: (entry: RemoteRequestMiddlewareEntry) => () => void;
			registerRemoteOptimizer: (entry: OptimizerEntry) => () => void;
			registerSetting: (entry: SettingEntry) => () => void;
			registerI18n: (lang: ObsidianLanguageCode, translations: TranslationResource) => void;
			registerCss: (css: string) => () => void;
			registerObsidianProtocolHandler: (
				action: string,
				handler: ObsidianProtocolHandler,
			) => () => void;
		}>,
	) {
		ctx.registerI18n('en', en);
		ctx.registerI18n('ko', ko);
		ctx.registerI18n('zh', zh);
		ctx.registerI18n('zh-TW', zhTW);
		ctx.registerI18n('ru', ru);
		this.tokenManager = new TokenManager(ctx.app.secretStorage);
	}

	readonly loadSettings = (data: Record<string, unknown>) => {
		for (const key of Object.keys(this.moduleSettings)) {
			const inData = data[key];
			if (inData === undefined) continue;
			const validated = validation[key as keyof DropboxSettings](inData);
			if (validated !== undefined)
				this.moduleSettings[key as keyof DropboxSettings] = validated as never;
		}
	};

	readonly start = () => {
		const { ctx, cleanup, tokenManager, pending, moduleSettings, settings } = this;
		const {
			translate,
			registerRemoteFs,
			registerRemoteFsWrapper,
			registerRemoteRequestMiddleware,
			registerRemoteOptimizer,
			registerSetting,
			registerCss,
			registerObsidianProtocolHandler,
		} = this.ctx;
		cleanup.push(
			registerCss(styles),
			registerRemoteFs('dropbox', {
				checkConnection,
				instantiate: (request) => new DropboxFs(request, moduleSettings),
				prettyName: () => translate('dropbox'),
			}),
			registerRemoteFsWrapper({
				apply: (fs) => {
					if (digOriginal(fs) instanceof DropboxFs)
						return prefixWrapper(fs, moduleSettings.baseDirectory);
				},
				priority: 6418,
			}),
			registerRemoteRequestMiddleware({
				apply: (request) => {
					if (settings.remoteFs === 'dropbox')
						return bearerMiddleware(request, tokenManager);
				},
				priority: 306,
			}),
			registerRemoteOptimizer({ apply: dropboxOptimizer, priority: 3342 }),
			registerSetting({
				apply: dropboxSetting(ctx as Context, moduleSettings, tokenManager, pending),
				priority: 803,
			}),
			registerObsidianProtocolHandler('sync-engine-dropbox-auth', pending.notify),
		);

		// The token can exist despite the user ID is missing (e.g. user reinstalled the plugin), force a re-auth to prevent bugs caused by a missing ID
		const token = tokenManager.getRefreshToken();
		if (!moduleSettings.accountId && token) void tokenManager.deleteRefreshToken();
	};

	readonly dispose = () => this.cleanup.splice(0).forEach((fn) => fn());
}
