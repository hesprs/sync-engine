import 'tsdown/client';
import { bearerMiddleware, TokenManager } from '@/gdrive/auth';
import checkConnection from '@/gdrive/check-connection';
import GdriveFs from '@/gdrive/fs';
import { en, ko, ru, zh, zhTW } from '@/i18n';
import gdriveSetting from '@/setting';
import styles from '@/styles.css?inline';
import { DEFAULT_SETTINGS, validation } from '@/validation';
import { digOriginal, prefixWrapper } from '@hesprs/sync-engine-sdk';
import type { GdriveDB } from '@/gdrive/fs';
import type { GdriveTranslations } from '@/setting';
import type { GdriveSettings } from '@/validation';
import type {
	Context,
	FsWrapperEntry,
	ObsidianLanguageCode,
	RemoteFsEntry,
	RemoteRequestMiddlewareEntry,
	SelectFromContext,
	SettingEntry,
	Settings,
	Translate,
	TranslationResource,
	Translations,
} from '@hesprs/sync-engine-sdk';
import type { App } from 'obsidian';

export default class Gdrive {
	private readonly cleanup: Array<() => void> = [];
	private readonly tokenManager: TokenManager;
	readonly moduleSettings = DEFAULT_SETTINGS;
	declare settings: Settings;

	constructor(
		private readonly ctx: SelectFromContext<{
			translate: Translate<Translations & GdriveTranslations>;
			registerRemoteFs: (id: string, entry: RemoteFsEntry) => () => void;
			app: App;
			memoryDB: GdriveDB;
			registerRemoteFsWrapper: (entry: FsWrapperEntry) => () => void;
			registerRemoteRequestMiddleware: (entry: RemoteRequestMiddlewareEntry) => () => void;
			registerSetting: (entry: SettingEntry) => () => void;
			registerI18n: (lang: ObsidianLanguageCode, translations: TranslationResource) => void;
			registerCss: (css: string) => () => void;
		}>,
	) {
		this.moduleSettings.baseDirectory ||= `${ctx.app.vault.getName().normalize('NFC')}/`;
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
			const validated = validation[key as keyof GdriveSettings](inData);
			if (validated !== undefined)
				this.moduleSettings[key as keyof GdriveSettings] = validated as never;
		}
	};

	readonly start = () => {
		const { moduleSettings, ctx, cleanup, settings, tokenManager } = this;
		const {
			translate,
			registerRemoteFs,
			memoryDB,
			registerRemoteFsWrapper,
			registerRemoteRequestMiddleware,
			registerSetting,
			registerCss,
		} = ctx;
		cleanup.push(
			registerCss(styles),
			registerRemoteFs('gdrive', {
				checkConnection,
				instantiate: (request) => new GdriveFs(request, moduleSettings, memoryDB),
				prettyName: () => translate('gdrive'),
			}),
			registerRemoteFsWrapper({
				apply: (fs) => {
					if (digOriginal(fs) instanceof GdriveFs)
						return prefixWrapper(fs, moduleSettings.baseDirectory);
				},
				priority: 5998,
			}),
			registerRemoteRequestMiddleware({
				apply: (request) => {
					if (settings.remoteFs === 'gdrive')
						return bearerMiddleware(request, tokenManager);
				},
				priority: 305,
			}),
			registerSetting({
				apply: gdriveSetting(ctx as Context, moduleSettings, tokenManager),
				priority: 683,
			}),
		);

		// The token can exist despite the user ID is missing (e.g. user reinstalled the plugin), force a re-auth to prevent bugs caused by a missing ID
		const token = tokenManager.getRefreshToken();
		if (!moduleSettings.userId && token) void tokenManager.deleteRefreshToken();
	};

	readonly dispose = () => {
		this.cleanup.forEach((fn) => fn());
		this.cleanup.length = 0;
	};
}
