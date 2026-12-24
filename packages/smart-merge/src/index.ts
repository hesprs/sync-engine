import { en, ko, ru, zh, zhTW } from '@/i18n';
import smartMergeResolver from '@/resolver';
import smartMergeSetting from '@/setting';
import { DEFAULT_SETTINGS, validation } from '@/validation';
import smartMergeBaseTextWrapper from '@/wrapper';
import type { SmartMergeTranslations } from '@/i18n';
import type { SmartMergeSettings } from '@/validation';
import type {
	ConflictResolverEntry,
	Context,
	FsWrapperEntry,
	IndexedDBDatabase,
	IndexedDBStore,
	ObsidianLanguageCode,
	SelectFromContext,
	SettingEntry,
	Translate,
	TranslationResource,
} from '@hesprs/sync-engine-sdk';

type SmartMergeStoreSchema = Record<`base-text-${string}`, string>;
type SmartMergeStoreMeta = Record<string, never>;

export type SmartMergeDatabase = IndexedDBDatabase<SmartMergeStoreSchema, SmartMergeStoreMeta>;
export type BaseTextStore = IndexedDBStore<string>;

export default class SmartMerge {
	private readonly cleanup: Array<() => void> = [];
	readonly moduleSettings = DEFAULT_SETTINGS;

	constructor(
		private readonly ctx: SelectFromContext<{
			indexedDB: SmartMergeDatabase;
			translate: Translate<SmartMergeTranslations>;
			saveSettings: () => Promise<void>;
			getNamespace: Context['getNamespace'];
			registerI18n: (locale: ObsidianLanguageCode, resource: TranslationResource) => void;
			registerRemoteFsWrapper: (entry: FsWrapperEntry) => () => void;
			registerLocalFsWrapper: (entry: FsWrapperEntry) => () => void;
			registerConflictResolver: (id: string, entry: ConflictResolverEntry) => () => void;
			registerSetting: (entry: SettingEntry) => () => void;
		}>,
	) {
		ctx.registerI18n('en', en);
		ctx.registerI18n('ko', ko);
		ctx.registerI18n('zh', zh);
		ctx.registerI18n('zh-TW', zhTW);
		ctx.registerI18n('ru', ru);
	}

	readonly loadSettings = (data: Record<string, unknown>) => {
		for (const key of Object.keys(this.moduleSettings)) {
			const inData = data[key];
			if (inData === undefined) continue;
			const validated = validation[key as keyof SmartMergeSettings](inData);
			if (validated !== undefined)
				this.moduleSettings[key as keyof SmartMergeSettings] = validated;
		}
	};

	readonly start = () => {
		const {
			indexedDB,
			getNamespace,
			registerConflictResolver,
			registerRemoteFsWrapper,
			registerSetting,
			saveSettings,
			translate,
			registerLocalFsWrapper,
		} = this.ctx;
		this.cleanup.push(
			registerRemoteFsWrapper({
				apply: (fs) =>
					smartMergeBaseTextWrapper(
						fs,
						indexedDB.getStore(`base-text-${getNamespace(undefined, fs)}`),
					),
				priority: 20_098,
			}),
			registerLocalFsWrapper({
				apply: (fs) =>
					smartMergeBaseTextWrapper(
						fs,
						indexedDB.getStore(`base-text-${getNamespace(fs)}`),
					),
				priority: 20_098,
			}),
			registerConflictResolver('smartMerge', {
				prettyName: () => translate('smartMerge'),
				resolver: smartMergeResolver(this.moduleSettings, indexedDB, getNamespace),
			}),
			registerSetting({
				apply: smartMergeSetting({ saveSettings, translate }, this.moduleSettings),
				priority: 3048,
			}),
		);
	};

	readonly dispose = () => this.cleanup.splice(0).forEach((fn) => fn());
}
