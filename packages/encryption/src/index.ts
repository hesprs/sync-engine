import { en, ko, ru, zh, zhTW } from '@/i18n';
import encryptionSetting from '@/setting';
import { DEFAULT_SETTINGS, validation } from '@/validation';
import encryptionWrapper from '@/wrapper';
import type { EncryptionTranslations } from '@/setting';
import type { EncryptionSettings } from '@/validation';
import type { EncryptionDB } from '@/wrapper';
import type {
	Context,
	FsWrapperEntry,
	ObsidianLanguageCode,
	SelectFromContext,
	SettingEntry,
	Translate,
	TranslationResource,
} from '@hesprs/sync-engine-sdk';
import type { App } from 'obsidian';

export default class Encryption {
	private readonly cleanup: Array<() => void> = [];
	readonly moduleSettings = DEFAULT_SETTINGS;

	constructor(
		private readonly ctx: SelectFromContext<{
			registerRemoteFsWrapper: (entry: FsWrapperEntry) => () => void;
			app: App;
			memoryDB: EncryptionDB;
			registerSetting: (entry: SettingEntry) => () => void;
			registerI18n: (locale: ObsidianLanguageCode, resource: TranslationResource) => void;
			translate: Translate<EncryptionTranslations>;
		}>,
	) {
		ctx.registerI18n('en', en);
		ctx.registerI18n('ko', ko);
		ctx.registerI18n('zh', zh);
		ctx.registerI18n('ru', ru);
		ctx.registerI18n('zh-TW', zhTW);
	}

	readonly loadSettings = (data: Record<string, unknown>) => {
		for (const key of Object.keys(this.moduleSettings)) {
			const inData = data[key];
			if (inData === undefined) continue;
			const validated = validation[key as keyof EncryptionSettings](inData);
			if (validated !== undefined)
				this.moduleSettings[key as keyof EncryptionSettings] = validated as never;
		}
	};

	readonly start = () => {
		const { app, memoryDB, registerRemoteFsWrapper, registerSetting, translate } = this.ctx;
		this.cleanup.push(
			registerRemoteFsWrapper({
				apply: (fs) => {
					if (!this.moduleSettings.enabled) return;
					const { password: pwd, legacyEndpoint } = this.moduleSettings;
					const password = app.secretStorage.getSecret(pwd);
					if (!password) throw new Error(translate('pleaseSetPassword'));
					return encryptionWrapper(fs, { legacyEndpoint, memoryDB, password });
				},
				priority: 7919,
			}),
			registerSetting({
				apply: encryptionSetting(this.ctx as Context, this.moduleSettings),
				priority: 1355,
			}),
		);
	};

	readonly dispose = () => this.cleanup.splice(0).forEach((fn) => fn());
}
