import { $ as Progress, A as IndexedDBStore, B as ListReporter, C as Request, D as MemoryDBDatabase, E as request, F as CustomAtom, G as OutputAtom, H as MoveAtom, I as DeleteAtom, J as WriteAtom, K as RootFs, L as Fs, M as StoreOperation, N as StoreSync, O as MemoryDBStore, P as BatchOptimizer, Q as MaybePromise, R as InputAtom, S as OS, T as RequestResponse, U as OptimizerInput, V as MkdirAtom, W as OptimizerOutput, X as FolderStat, Y as FileStat, Z as GlobStrategy, _ as Storage, a as ConflictResolver, at as TogglableValue, b as CreateLocalDir, c as TaskNames, d as RemoveRemote, et as RecordStat, f as RemoveRecord, g as RecordStore, h as MoveLocal, i as AddRecord, it as StringKV, j as FnVar, k as IndexedDBDatabase, l as Upload, m as MoveRemote, n as DeciderInput, nt as Stat, o as ConflictResolverPayload, ot as Binary, p as RemoveLocal, q as WrappedFs, r as TaskFactory, rt as StatsMap, s as Task, st as General$1, t as Decider, tt as RecordStatsMap, u as ResolveConflict, v as Download, w as RequestParam, x as VaultRequest, y as CreateRemoteDir, z as ListOptions } from "./index-D9-HSMTR.spec.js";
import { App, Command, EventRef, ExtraButtonComponent, Modal, ObsidianProtocolHandler, Plugin, PluginManifest, Setting as Setting$1, SettingDefinition, SettingDefinitionGroup, SettingDefinitionItem, SettingDefinitionList, SettingDefinitionPage, TextComponent, ToggleComponent } from "obsidian";
//#region src/context.d.ts
type General = any;
type GeneralConstructor = new (...args: Array<General>) => General;
type ModuleConstructor<C extends object> = new (context: C) => General;
type GeneralModuleInput = ReadonlyArray<GeneralConstructor> | ReadonlyArray<object>;
type IsPlainObject<T> = T extends object ? T extends Function | Date | RegExp | Array<any> | Map<any, any> | Set<any> ? false : true : false;
type ShallowMerge<A, B> = IsPlainObject<A> extends true ? (IsPlainObject<B> extends true ? Omit<A, keyof B> & B : B) : B;
type Keys<T> = T extends General ? keyof T : never;
type InstanceEach<T extends GeneralModuleInput> = T extends ReadonlyArray<GeneralConstructor> ? { [K in keyof T]: InstanceType<T[K]>; } : T;
type PickEach<T extends ReadonlyArray<object>, K extends PropertyKey> = { [I in keyof T]: Pick<T[I], Extract<K, keyof T[I]>>; };
type RootValue<T extends object> = RootKey extends keyof T ? Extract<T[RootKey], object> : {};
type MergeRootEach<T extends ReadonlyArray<object>> = { [I in keyof T]: ShallowMerge<Omit<T[I], RootKey>, RootValue<T[I]>>; };
type ExtractKeyEach<T extends ReadonlyArray<object>, K extends Keys<T>> = { [I in keyof T]: K extends keyof T[I] ? T[I][K] : never; };
type MergeObjects<T extends ReadonlyArray<object>, O extends ReadonlyArray<object> = MergeRootEach<T>> = { [P in Keys<O[number]>]: MergeValues<ExtractKeyEach<O, P>>; };
type MergeSingleKey<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>> = MergeValues<ExtractKeyEach<InstanceEach<M>, K>>;
type MergePair<A, B> = [A] extends [never] ? B : [B] extends [never] ? A : ShallowMerge<A, B>;
type MergeValues<T extends ReadonlyArray<unknown>> = T extends readonly [infer First, ...infer Rest] ? [First] extends [never] ? MergeValues<Rest> : Rest extends ReadonlyArray<unknown> ? Rest['length'] extends 0 ? First : MergePair<First, MergeValues<Rest>> : never : never;
type MergeResult<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>, Pr extends object, Po extends object> = MergeObjects<[Pr, ...PickEach<InstanceEach<M>, K>, Po]>;
type Context$1<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>, Pr extends object = {}, Po extends object = {}> = MergeResult<M, K, Pr, Po> & {
  __modules__: WeakMap<M[number], InstanceEach<M>[number]>;
  __getModule__: <C extends new (ctx: General) => InstanceEach<M>[number]>(ctor: C) => InstanceType<C>;
  __addModule__: <N extends ModuleConstructor<Context$1<[...M, N], K, Pr, Po>>>(newModule: N) => Context$1<[...M, N], K, Pr, Po>;
  __assign__: (obj: Partial<MergeResult<M, K, Pr, Po>>) => Context$1<M, K, Pr, Po>;
};
declare const ROOT_KEY = "root";
type RootKey = typeof ROOT_KEY;
//#region src/reactive.d.ts
type RefMatchingFunc<T> = (newValue: T, oldValue: T) => unknown;
type Ref<T> = {
  (): T;
  (newValue: T): void;
  subscribe(func: RefMatchingFunc<T>, options?: {
    immediate?: boolean;
  }): () => void;
  unsubscribe(func: RefMatchingFunc<T>): void;
  clear(): void;
};
type Dispatch<O extends object> = <K extends keyof O>(...[key, payload]: O[K] extends undefined ? [K] : [K, O[K]]) => void;
type On<O extends object> = <K extends keyof O>(key: K, callback: (payload: O[K]) => void) => () => void;
declare class EventBus {
  private readonly ctx;
  readonly events: {
    logSync: string;
    logGeneral: string;
    errorSync: Error;
    errorGeneral: Error;
  };
  private readonly cleanupCallbacks;
  private readonly isIdle;
  private readonly syncLogs;
  private readonly generalLogs;
  constructor(ctx: {
    manifest: PluginManifest;
  });
  private readonly getThisSync;
  private readonly putSyncLog;
  private readonly putGeneralLog;
  private readonly putSyncError;
  private readonly putGeneralError;
  private readonly subscribers;
  private readonly on;
  private readonly dispatch;
  private readonly getLogs;
  readonly dispose: () => void;
  readonly root: {
    dispatch: Dispatch<General$1>;
    getLogs: () => string;
    isIdle: Ref<boolean>;
    on: On<General$1>;
  };
}
type ObsidianLanguageCode = 'en' | 'af' | 'am' | 'ar' | 'az' | 'be' | 'bg' | 'bn' | 'ca' | 'cs' | 'da' | 'de' | 'dv' | 'el' | 'en-GB' | 'eo' | 'es' | 'eu' | 'fa' | 'fi' | 'fr' | 'ga' | 'gl' | 'he' | 'hi' | 'hr' | 'hu' | 'id' | 'it' | 'ja' | 'ka' | 'kh' | 'kn' | 'ko' | 'ky' | 'la' | 'lt' | 'lv' | 'ml' | 'ms' | 'nan-TW' | 'ne' | 'nl' | 'nn' | 'no' | 'oc' | 'or' | 'pl' | 'pt' | 'pt-BR' | 'ro' | 'ru' | 'sa' | 'si' | 'sk' | 'sl' | 'sq' | 'sr' | 'sv' | 'sw' | 'ta' | 'te' | 'th' | 'tl' | 'tr' | 'tt' | 'uk' | 'ur' | 'uz' | 'vi' | 'zh' | 'zh-TW';
type Factory<A = undefined> = (args: A) => DocumentFragment | string;
type Fragment<A = undefined> = (...args: A extends undefined ? [] : [A]) => DocumentFragment;
type Snippet<A = undefined> = (...args: A extends undefined ? [] : [A]) => string;
type TranslationTypes = string | Factory<General$1>;
type TranslationResource = Record<string, TranslationTypes>;
type TranslateParams<R extends TranslationTypes> = R extends Factory<infer A> ? ([undefined] extends [A] ? [] : [A]) : [];
type Translate<O extends TranslationResource> = <K extends keyof O>(key: K, ...arg: TranslateParams<O[K]>) => O[K] extends string | Snippet<General$1> ? string : DocumentFragment;
declare class I18n {
  private readonly targetLangs;
  readonly i18n: TranslationResource;
  private readonly registerI18n;
  private readonly translate;
  readonly root: {
    registerI18n: (code: ObsidianLanguageCode, resource: TranslationResource) => void;
    translate: Translate<TranslationResource>;
  };
}
type GlobMatchResult = {
  strategy: string;
  advance?: boolean;
};
type SyncTerminateReason = {
  result: 'cancelled';
} | {
  result: 'completed';
} | {
  result: 'failed';
  error: Error;
} | {
  result: 'noop';
};
type TaskInfo = {
  name: TaskNames;
  key: string;
  isDir: boolean;
};
type FailedTaskInfo = TaskInfo & {
  error: Error;
};
type RemoteLister = (info: Infras & {
  reporter: ListReporter;
}) => MaybePromise<Array<Stat>>;
type SyncOptions = {
  remoteLister?: RemoteLister;
  conflictResolver?: ConflictResolver;
  detectMoves?: boolean;
  needConfirmTasks?: boolean;
  needConfirmDeletion?: boolean;
  syncStrategy?: Array<GlobStrategy>;
};
declare class Sync {
  private readonly ctx;
  constructor(ctx: {
    dispatch: Dispatch<Events>;
    initializeSync: () => Promise<Infras>;
    on: On<Events>;
    translate: Translate<Translations>;
    getConflictResolver: () => ConflictResolver;
    decideTasks: (mapping: StrategyMapping, factory: TaskFactory) => Array<Task>;
  });
  readonly events: {
    syncStarted: {
      isCancelled: Ref<boolean>;
      trigger: string;
    };
    syncInitialized: Infras & {
      match: (path: string) => GlobMatchResult;
    };
    remoteWalkProgress: Progress;
    syncTerminated: SyncTerminateReason;
    requestConfirmDelete: Array<RemoveLocal>;
    requestConfirmTasks: Array<Task>;
    syncCanceled: undefined;
    taskCompleted: TaskInfo;
    taskFailed: FailedTaskInfo;
    executionStarted: Array<Task>;
  };
  readonly settings: {
    maxFileSize: TogglableValue;
    syncStrategy: Array<GlobStrategy>;
  };
  readonly i18n: {
    xOperationsFailed: Snippet<number>;
  };
  private readonly postProcess;
  private readonly confirmTasks;
  private readonly confirmDeletion;
  private readonly executeSync;
  private readonly convertDeleteToUpload;
  readonly root: {
    executeSync: (trigger: string, options?: SyncOptions) => Promise<SyncTerminateReason>;
  };
}
type StrategyMapping = Record<string, {
  localStats: StatsMap;
  remoteStats: StatsMap;
  records: RecordStatsMap;
}>;
type RejectableWrapper<T> = (value: T) => T | undefined;
type OrderedWrapperEntry<T> = {
  priority: number;
  apply: RejectableWrapper<T>;
};
type RemoteRequestMiddlewareEntry = OrderedWrapperEntry<Request>;
type LocalRequestMiddlewareEntry = OrderedWrapperEntry<VaultRequest>;
type FsWrapperEntry = OrderedWrapperEntry<Fs>;
type RemoteFsEntry = {
  instantiate: (request: Request) => RootFs;
  prettyName: () => string;
  checkConnection: (request: Request) => MaybePromise<void | Error>;
};
type DeciderEntry = {
  decider: Decider;
  prettyName?: () => string;
};
type ConflictResolverEntry = {
  prettyName: () => string;
  resolver: ConflictResolver;
};
type GeneralFn = (...args: ReadonlyArray<General$1>) => unknown;
type RejectableApply<F extends GeneralFn> = (...input: Parameters<F>) => ReturnType<F> | undefined;
type OrderedApplyEntry<F extends GeneralFn> = {
  apply: RejectableApply<F>;
  priority: number;
};
type OptimizerEntry = OrderedApplyEntry<BatchOptimizer>;
type TriggerEntry = {
  priority: number;
  options?: () => SyncOptions;
};
type Infras = {
  localFs: Fs;
  remoteFs: Fs;
  record: RecordStore;
};
declare class Registrar {
  private readonly ctx;
  readonly root: {
    conflictResolverRegistry: Map<string, ConflictResolverEntry>;
    createLocalFs: (newInstance?: boolean) => Fs;
    createRemoteFs: (newInstance?: boolean, remoteFs?: string) => Fs | Error;
    decideTasks: (mapping: StrategyMapping, taskFactory: TaskFactory) => Task[];
    deciderRegistry: Map<string, DeciderEntry>;
    getCheckConnection: (remoteFs?: string) => () => MaybePromise<void | Error>;
    getConflictResolver: () => ConflictResolver;
    getNamespace: <R extends Fs | undefined>(localFs?: Fs, remoteFs?: R) => R extends Fs ? string : string | Error;
    getRequest: () => Request;
    getVaultRequest: () => VaultRequest;
    initializeSync: (newInstance?: boolean) => Promise<Infras>;
    optimizeLocal: BatchOptimizer;
    optimizeRemote: BatchOptimizer;
    reduceTriggers: (triggers: Array<string>) => {
      trigger: string;
      options?: SyncOptions;
    };
    registerCliHandler: (command: string, description: string, flags: import("obsidian").CliFlags | null, handler: import("obsidian").CliHandler) => () => void;
    registerConflictResolver: (key: string, entry: ConflictResolverEntry) => () => boolean;
    registerCss: (css: string) => () => void;
    registerDecider: (key: string, entry: DeciderEntry) => () => boolean;
    registerLocalFsWrapper: (entry: FsWrapperEntry) => () => boolean;
    registerLocalOptimizer: (entry: OptimizerEntry) => () => boolean;
    registerLocalRequestMiddleware: (entry: LocalRequestMiddlewareEntry) => () => boolean;
    registerObsidianProtocolHandler: (action: string, handler: ObsidianProtocolHandler) => () => Map<string, ObsidianProtocolHandler>;
    registerRemoteFs: (key: string, entry: RemoteFsEntry) => () => boolean;
    registerRemoteFsWrapper: (entry: FsWrapperEntry) => () => boolean;
    registerRemoteOptimizer: (entry: OptimizerEntry) => () => boolean;
    registerRemoteRequestMiddleware: (entry: RemoteRequestMiddlewareEntry) => () => boolean;
    registerTrigger: (key: string, entry: TriggerEntry) => () => boolean;
    remoteFsRegistry: Map<string, RemoteFsEntry>;
  };
  private readonly cleanupCallbacks;
  private readonly localFsWrapperRegistry;
  private readonly remoteFsWrapperRegistry;
  private readonly localOptimizerRegistry;
  private readonly remoteOptimizerRegistry;
  private readonly remoteRequestMiddlewareRegistry;
  private readonly localRequestMiddlewareRegistry;
  private readonly remoteFsRegistry;
  private readonly deciderRegistry;
  private readonly triggerRegistry;
  private readonly conflictResolverRegistry;
  private readonly protocolHandlerRegistry;
  readonly settings: {
    remoteFs: string;
    conflictResolver: string;
  };
  readonly i18n: {
    pleaseSetBackend: string;
    backendNotInstalled: Snippet<string>;
    syncStrategyNotInstalled: Snippet<string>;
    conflictResolveStrategyNotInstalled: Snippet<string>;
  };
  private localFs?;
  private remoteFs?;
  constructor(ctx: {
    app: App;
    getRecordStore: (namespace: string) => Promise<RecordStore>;
    translate: Translate<Translations>;
    dispatch: Dispatch<Events>;
    registerObsidianProtocolHandler: Plugin['registerObsidianProtocolHandler'];
    registerCliHandler: Plugin['registerCliHandler'];
  });
  private readonly getVaultRequest;
  private readonly createLocalFs;
  private readonly createRemoteFs;
  private readonly getRequest;
  private readonly getCheckConnection;
  private readonly decideTasks;
  private readonly optimizeLocal;
  private readonly optimizeRemote;
  private readonly reduceTriggers;
  private readonly getConflictResolver;
  private readonly getNamespace;
  private readonly initializeSync;
  readonly dispose: () => void;
}
type FileTreeTranslations = {
  selectAll: string;
  xSelected: Snippet<number>;
} & Record<TaskNames, string>;
type SettingTree = {
  (self: SettingTree): SettingDefinitionItem;
  [key: number]: SettingTree;
};
type NestedCallableTree = {
  (self: SettingTree): SettingDefinitionItem;
  [key: number]: CallableOrObjectTree;
};
type CallableOrObjectTree = NestedCallableTree | {
  [key: number]: CallableOrObjectTree;
};
type SettingEntry = {
  priority: number;
  apply: CallableOrObjectTree;
};
declare class Setting {
  private readonly ctx;
  private readonly cleanupCallbacks;
  private readonly settingRegistry;
  private readonly registerSetting;
  private settingTab?;
  readonly i18n: {
    match: string;
    matchLabelDescription: string;
    speed: string;
    speedLabelDescription: string;
  };
  readonly settings: {};
  constructor(ctx: {
    on: On<Events>;
    translate: Translate<Translations>;
  });
  readonly start: () => void;
  private readonly matchLabel;
  private readonly speedLabel;
  private readonly rerenderSettingTab;
  private readonly refreshSettingTab;
  readonly root: {
    matchLabel: () => {
      text: string;
      tooltip: string;
    };
    refreshSettingTab: () => void | undefined;
    registerSetting: (entry: SettingEntry) => () => boolean;
    rerenderSettingTab: () => void | undefined;
    speedLabel: () => {
      color: string;
      text: string;
      textColor: string;
      tooltip: string;
    };
  };
  readonly dispose: () => void;
}
type EphemeralEditableItem<T> = {
  valid: boolean;
  new: boolean;
  value: T;
};
type AugmentedSettingDefinitionItem<K extends string = string> = SettingDefinitionGroup<K> | SettingDefinitionList<K> | (SettingDefinitionPage<K> & {
  labels?: Array<LabelDefinition>;
}) | (SettingDefinition<K> & {
  labels?: Array<LabelDefinition>;
});
type LabelDefinition = {
  text: string;
  tooltip: string;
  color?: string;
  textColor?: string;
};
export declare function settingEntry(parent: (self: SettingTree) => AugmentedSettingDefinitionItem, children?: CallableOrObjectTree): CallableOrObjectTree;
export declare function validateOnType<T>({ text, parse, onSave, format, immediate }: {
  text: TextComponent;
  parse: (value: string) => T | undefined;
  format?: (value: T) => string;
  onSave: (value: T) => void;
  immediate?: boolean;
}): void;
export declare function editableList<T>({ memoryDB, items, identifier, saveSettings, defaultValue, render, translations: { add, empty, heading }, rerenderSettingTab, extraButtons, reorder }: {
  memoryDB: MemoryDBDatabase<General$1>;
  items: Array<T>;
  identifier: string;
  saveSettings: (items: Array<T>) => MaybePromise<void>;
  rerenderSettingTab: () => void;
  defaultValue: T;
  render: (setting: Setting$1, item: EphemeralEditableItem<T>, save: () => void) => void | (() => void);
  translations: {
    add: string;
    empty: string;
    heading?: string;
  };
  extraButtons?: Array<(button: ExtraButtonComponent, list: Array<EphemeralEditableItem<T>>, save: () => void) => void>;
  reorder?: boolean;
}): SettingDefinitionList;
type ControlsSettingTranslations = {
  controls: string;
  maxFileSize: string;
  maxFileSizeDescription: string;
  maxFileSizePlaceholder: string;
  maxRequestConcurrency: string;
  minRequestInterval: string;
  minRequestIntervalDescription: string;
  minRequestIntervalPlaceholder: string;
  maxRequestConcurrencyPlaceholder: string;
  maxRequestConcurrencyDescription: string;
  maxMemoryConsumption: string;
  maxMemoryConsumptionDescription: string;
  maxMemoryConsumptionPlaceholder: string;
};
type ModuleInstance = {
  moduleSettings?: Record<string, unknown>;
  loadSettings?: (settings: Record<string, unknown>) => void;
  dispose?: () => void;
  start?: () => MaybePromise<void>;
};
type ModuleCtor = new (ctx: object) => ModuleInstance;
type ModuleMeta = {
  id: string;
  name: string;
  version: string;
  description: string;
  main: string;
  icon?: string;
  minPluginVersion?: string;
  readme?: string;
  integrity: string;
};
type ModuleSourceConfig = {
  url: string;
  publicKey: string;
};
type AugmentedModuleMeta = ModuleMeta & {
  enabled: boolean;
  source: string;
  icon: string;
};
type ModuleSource = {
  signature: string;
  modules: Array<ModuleMeta>;
};
declare class Extensibility {
  private readonly ctx;
  private readonly moduleDir;
  private readonly sourceCache;
  private readonly loadedModules;
  private readonly modules;
  private readonly moduleSources;
  private readonly cleanupCallbacks;
  readonly settings: {
    moduleAutoUpdate: boolean;
    modules: Record<string, Record<string, unknown>>;
  };
  readonly i18n: {
    failedToLoadModule: Snippet<string>;
    failedToDownloadModule: Snippet<string>;
    failedToFetchSource: Snippet<string>;
    discoveredModules: Snippet<{
      module: number;
      source: number;
    }>;
    integrityCheckFailed: string;
  };
  readonly events: {
    moduleLoaded: AugmentedModuleMeta;
    moduleUnloaded: string;
  };
  constructor(ctx: {
    app: App;
    __addModule__: Context['__addModule__'];
    __getModule__: Context['__getModule__'];
    dispatch: Dispatch<Events>;
    translate: Translate<Translations>;
    allModules: Set<General$1>;
    isIdle: Ref<boolean>;
    saveSettings: () => Promise<void>;
    indexedDB: IndexedDBDatabase<Record<string, AugmentedModuleMeta>, Record<string, Array<ModuleSourceConfig>>>;
    memoryDB: MemoryDBDatabase<{
      memoryModuleStore: AugmentedModuleMeta;
    }>;
    manifest: PluginManifest;
    disposed: boolean;
    on: On<Events>;
  });
  readonly start: () => Promise<void>;
  private readonly createOperationFactory;
  private readonly loadAllModules;
  private readonly loadModule;
  private readonly wireModuleSettings;
  private readonly unloadModule;
  private readonly installModule;
  private readonly installModuleFromCode;
  private readonly downloadModule;
  private readonly deleteModule;
  private readonly fetchSources;
  private readonly updateModules;
  private readonly updateModuleMeta;
  private readonly enableModule;
  private readonly disableModule;
  private readonly readModule;
  private readonly getModulePath;
  private readonly parseModulePath;
  readonly dispose: () => void;
  readonly root: {
    deleteModule: (id: string) => Promise<void>;
    disableModule: (id: string) => void;
    downloadModule: (meta: AugmentedModuleMeta, { waitIdle, allowLoad, throwError }?: {
      waitIdle?: boolean | undefined;
      allowLoad?: boolean | undefined;
      throwError?: boolean | undefined;
    }) => Promise<void>;
    enableModule: (id: string, options?: {
      throwError?: boolean;
    }) => Promise<void>;
    fetchSources: (manual?: boolean) => Promise<AugmentedModuleMeta[]>;
    installModuleFromCode: (module: string, initial?: Partial<AugmentedModuleMeta>) => Promise<AugmentedModuleMeta>;
    loadAllModules: () => Promise<void[]>;
    loadModule: (meta: AugmentedModuleMeta, { module, throwError }?: {
      module?: string;
      throwError?: boolean;
    }) => Promise<void>;
    loadedModules: Map<string, ModuleCtor>;
    moduleSources: FnVar<ModuleSourceConfig[]>;
    modules: StoreSync<AugmentedModuleMeta>;
    pluginOutdated: boolean;
    readModule: (id: string) => Promise<string>;
    unloadModule: (id: string) => void;
    updateModuleMeta: (meta: AugmentedModuleMeta) => Promise<void>;
    updateModules: (allowLoad?: boolean) => Promise<void>;
  };
}
type DevelopmentSettingTranslations = {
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
type MigrationModalTranslations = {
  cancel: string;
  confirm: string;
  remoteMigration: string;
  migrationInstruction: Fragment<boolean>;
  warning: string;
};
declare function setNeedMigration({ app, translate }: {
  app: App;
  translate: Translate<MigrationModalTranslations>;
}, { toggle, needMigration, apply, content }: {
  toggle: ToggleComponent;
  needMigration?: (value: boolean) => MaybePromise<boolean>;
  content?: (value: boolean) => string | DocumentFragment | void;
  apply: (value: boolean) => MaybePromise<void>;
}): void;
type FeaturesSettingTranslations = {
  features: string;
  realtimeSyncFastMode: string;
  realtimeSyncFastModeDescription: string;
  realtimeSync: string;
  realtimeSyncDescription: string;
  realtimeSyncPlaceholder: string;
  startupSync: string;
  startupSyncDescription: string;
  startupSyncPlaceholder: string;
  scheduledSync: string;
  scheduledSyncDescription: string;
  scheduledSyncPlaceholder: string;
  focusSync: string;
  focusSyncDescription: string;
  focusSyncPlaceholder: string;
  asymmetricStorage: string;
  asymmetricStorageDescription: Fragment;
  asymmetricStorageWarning: Fragment<boolean>;
} & MigrationModalTranslations;
type HeadSettingTranslations = {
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
  settingTips: Fragment<{
    labels: Array<LabelDefinition>;
    addLabel: typeof addLabel;
  }>;
  syncStrategyTips: Fragment;
  addStrategy: string;
  noStrategyConfigured: string;
};
declare function addLabel(element: Element, { text, tooltip, color, textColor }: LabelDefinition): HTMLSpanElement;
type MiscellaneousSettingTranslations = {
  miscellaneous: string;
  diffMatchPatch: string;
  keepLocal: string;
  keepRemote: string;
  skip: string;
  noticeStatusOnMobile: string;
  noticeStatusOnMobileDescription: string;
  confirmTasksInSync: string;
  confirmTasksInSyncDescription: string;
  confirmDeleteInAutoSync: string;
  confirmDeleteInAutoSyncDescription: string;
  customHeaders: string;
  customHeadersDescription: string;
  edit: string;
  xConfigured: Snippet<number>;
  addHeader: string;
  noHeaderConfigured: string;
  headerKeyPlaceholder: string;
  headerValuePlaceholder: string;
  addSecretHeader: string;
  avoidAutoSyncWhenOffline: string;
  avoidAutoSyncWhenOfflineDescription: string;
};
type CodeInputTranslations = {
  confirm: string;
  cancel: string;
  writeCode: string;
  writeCodeDescription: string;
};
type ModuleManagementTranslations = {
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
type ModuleEditorTranslations = {
  editModuleInformation: string;
  enable: string;
  enableDescription: string;
  name: string;
  namePlaceholder: string;
  nameDescription: string;
  description: string;
  descriptionDescription: string;
  descriptionPlaceholder: string;
  icon: string;
  iconDescription: Fragment;
  iconPlaceholder: string;
  update: string;
  updateDescription: string;
  updatePlaceholder: string;
  integrityVerification: string;
  integrityVerificationDescription: Fragment;
  save: string;
  cancel: string;
  readmePage: string;
  readmePageDescription: string;
  readmePagePlaceholder: string;
  version: string;
  versionDescription: string;
  versionPlaceholder: string;
};
type ModulesTranslations = ModuleEditorTranslations & ModuleManagementTranslations & CodeInputTranslations;
type CustomHeader = Array<{
  type: 'plaintext' | 'secret';
  value: string;
  key: string;
}>;
type ExistingMemoryDB = MemoryDBDatabase<{
  localContext20000: Stat;
  remoteContext10000: Stat;
  remoteContext20000: Stat;
}, {
  localContext20000Marker: string;
  remoteContext10000Marker: string;
  remoteContext20000Marker: string;
}>;
declare class Bootstrap {
  private readonly ctx;
  private readonly cleanupCallbacks;
  private isCancelled?;
  readonly i18n: {
    bidirectional: string;
    mirrorLocal: string;
    mirrorRemote: string;
    latestSurvive: string;
    keepLocal: string;
    keepRemote: string;
    renameAndKeepBoth: string;
    skip: string;
    dontSync: string;
  } & ControlsSettingTranslations & DevelopmentSettingTranslations & FeaturesSettingTranslations & HeadSettingTranslations & MiscellaneousSettingTranslations & FileTreeTranslations & ModulesTranslations;
  readonly settings: {
    stateVersion: string;
    maxRequestConcurrency: TogglableValue;
    minRequestInterval: TogglableValue;
    realtimeSyncFastMode: boolean;
    asymmetricStorage: boolean;
    customHeaders: CustomHeader;
    confirmDeleteInAutoSync: boolean;
    confirmTasksInSync: boolean;
  };
  readonly events: {
    pluginInitialized: {
      plugin: Plugin;
      isUpdated: boolean;
    };
    settingsLoaded: Settings;
  };
  constructor(ctx: {
    app: App;
    registerI18n: (code: ObsidianLanguageCode, resource: TranslationResource) => void;
    on: On<Events>;
    dispatch: Dispatch<Events>;
    memoryDB: ExistingMemoryDB;
    registerDecider: (id: string, entry: DeciderEntry) => void;
    registerLocalFsWrapper: (entry: FsWrapperEntry) => void;
    registerRemoteFs: (id: string, entry: RemoteFsEntry) => void;
    registerRemoteFsWrapper: (entry: FsWrapperEntry) => void;
    translate: Translate<Translations>;
    optimizeLocal: BatchOptimizer;
    optimizeRemote: BatchOptimizer;
    registerLocalOptimizer: (optimizer: OptimizerEntry) => void;
    registerRemoteOptimizer: (optimizer: OptimizerEntry) => void;
    registerTrigger: (key: string, entry: TriggerEntry) => () => boolean;
    registerConflictResolver: (id: string, entry: ConflictResolverEntry) => void;
    registerRemoteRequestMiddleware: (entry: RemoteRequestMiddlewareEntry) => void;
    registerLocalRequestMiddleware: (entry: LocalRequestMiddlewareEntry) => void;
  });
  readonly start: () => void;
  readonly dispose: () => void;
}
type SyncStage = 'none' | 'walkingRemote' | 'awaitingConfirmation' | 'executing' | 'completed' | 'completedNoop' | 'cancelled' | 'failed';
declare class Observability {
  private readonly ctx;
  private lastSyncTime;
  private lastFailure?;
  private readonly sinceLastSyncText;
  private readonly syncStage;
  private readonly walkProgress;
  private readonly executionProgress;
  private readonly cleanupCallbacks;
  private readonly t;
  private readonly progressText;
  readonly settings: {
    noticeStatusOnMobile: boolean;
    exportLogsDirectory: string;
  };
  readonly i18n: {
    startSync: string;
    startNonInteractiveSync: string;
    stopSync: string;
    showProgress: string;
    exportLogsToFile: string;
    exportLogsFailed: string;
    idle: string;
  };
  constructor(ctx: {
    addStatusBarItem: () => HTMLElement;
    on: On<Events>;
    translate: Translate<Translations>;
    isIdle: Ref<boolean>;
    dispatch: Dispatch<Events>;
    requestSync: (trigger: string) => Promise<SyncTerminateReason>;
    showProgress: () => void;
    addCommand: (command: Command) => Command;
    addRibbonIcon: Plugin['addRibbonIcon'];
    getLogs: () => string;
    app: App;
  });
  readonly start: () => void;
  private readonly setupStatus;
  private readonly setupCommands;
  private readonly exportLogs;
  readonly dispose: () => void;
  readonly root: {
    executionProgress: Ref<Progress<TaskInfo>>;
    exportLogs: () => Promise<void>;
    syncStage: Ref<SyncStage>;
    walkProgress: Ref<Progress>;
  };
}
type DeleteConfirmReturn = {
  delete: Array<RemoveLocal>;
  reupload: Array<RemoveLocal>;
};
type TaskCounts = {
  total: number;
  deleteLocal: number;
  deleteRemote: number;
  conflict: number;
};
declare class ProgressModal extends Modal {
  private readonly ctx;
  private readonly moduleCleanupCallbacks;
  private readonly modalCleanupCallbacks;
  private opening;
  private description?;
  private detailContainer?;
  private controls?;
  constructor(ctx: {
    app: App;
    translate: Translate<Translations>;
    on: On<Events>;
    dispatch: Dispatch<Events>;
    syncStage: Ref<SyncStage>;
    walkProgress: Ref<Progress>;
    executionProgress: Ref<Progress<TaskInfo>>;
  });
  readonly events: {
    tasksConfirmed: Array<Task>;
    deleteConfirmed: DeleteConfirmReturn;
  };
  readonly i18n: {
    syncProgress: string;
    completed: string;
    failedTasksDescription: Snippet<number>;
    confirmDeleteDescription: Snippet<number>;
    confirmTasksDescription: Snippet<TaskCounts>;
    hide: string;
    confirm: string;
    cancel: string;
    done: string;
    stopSync: string;
  } & Record<TaskNames | SyncStage, string>;
  private readonly renderHideStop;
  private readonly renderConfirmCancel;
  private readonly renderDone;
  private readonly showDetails;
  private readonly hideDetails;
  onOpen(): void;
  readonly root: {
    hideProgress: {
      (): void;
      (): void;
    };
    showProgress: () => void;
  };
  onClose(): void;
  readonly dispose: () => void;
}
declare class Scheduler {
  private readonly ctx;
  private readonly pendingRequests;
  private readonly cleanupCallbacks;
  private isScheduling;
  private lastSyncAt;
  private realtimeSyncTimer?;
  private scheduledSyncTimer?;
  private startupSyncTimer?;
  constructor(ctx: {
    syncStage: Ref<SyncStage>;
    executeSync: (trigger: string, options?: SyncOptions) => Promise<SyncTerminateReason>;
    registerEvent: (ref: EventRef) => void;
    reduceTriggers: (triggers: Array<string>) => {
      trigger: string;
      options?: SyncOptions;
    };
    app: App;
    isIdle: Ref<boolean>;
    dispatch: Dispatch<Events>;
    on: On<Events>;
  });
  settings: {
    startupSync: TogglableValue;
    scheduledSync: TogglableValue;
    realtimeSync: TogglableValue;
    focusSync: TogglableValue;
    syncStrategy: Array<GlobStrategy>;
    avoidAutoSyncWhenOffline: boolean;
  };
  private readonly requestSync;
  private readonly startScheduledSync;
  private readonly stopScheduledSync;
  private readonly onFocus;
  private readonly onChange;
  private readonly scheduleFlush;
  private readonly flush;
  readonly root: {
    requestSync: (trigger: string) => Promise<SyncTerminateReason>;
    startScheduledSync: () => void;
    stopScheduledSync: () => void;
  };
  readonly dispose: () => void;
}
declare const internalModules: readonly [typeof EventBus, typeof I18n, typeof Storage, typeof Extensibility, typeof Setting, typeof Registrar, typeof Sync, typeof Observability, typeof Scheduler, typeof ProgressModal, typeof Bootstrap];
type InternalModules = typeof internalModules;
type MergeKeys = 'settings' | 'root' | 'events' | 'i18n';
type Context = Context$1<InternalModules, MergeKeys, {
  app: App;
  addCommand: Plugin['addCommand'];
  removeCommand: Plugin['removeChild'];
  registerEvent: Plugin['registerEvent'];
  addRibbonIcon: Plugin['addRibbonIcon'];
  manifest: PluginManifest;
  addStatusBarItem: Plugin['addStatusBarItem'];
  registerView: Plugin['registerView'];
  registerHoverLinkSource: Plugin['registerHoverLinkSource'];
  registerExtensions: Plugin['registerExtensions'];
  registerMarkdownPostProcessor: Plugin['registerMarkdownPostProcessor'];
  registerMarkdownCodeBlockProcessor: Plugin['registerMarkdownCodeBlockProcessor'];
  registerBasesView: Plugin['registerBasesView'];
  registerEditorExtension: Plugin['registerEditorExtension'];
  registerEditorSuggest: Plugin['registerEditorSuggest'];
  registerObsidianProtocolHandler: Plugin['registerObsidianProtocolHandler'];
  registerCliHandler: Plugin['registerCliHandler'];
  registerDomEvent: Plugin['registerDomEvent'];
  saveSettings: () => Promise<void>;
}>;
type Events = MergeSingleKey<InternalModules, 'events'>;
type Settings = MergeSingleKey<InternalModules, 'settings'>;
type Translations = MergeSingleKey<InternalModules, 'i18n'>;
declare function prefixWrapper(original: Fs, prefix: string): WrappedFs;
export declare const REGRET_ERROR_MESSAGE = "=== Sync Engine Operation Regretted ===";
declare const chunkSize: number, concurrency: number, streamThreshold: number;
export declare function pipe({ from, to, stat, key }: {
  from: Fs;
  to: Fs;
  key: string;
  stat: FileStat;
}): MaybePromise<string>;
export declare function readWithSize(fs: Fs, key: string, stat: FileStat): Promise<Binary | ReadableStream<Binary>>;
export declare function writeWithSize(fs: Fs, key: string, value: MaybePromise<Binary | ReadableStream<Binary>>, stat: FileStat): MaybePromise<string>;
export declare function digOriginal(wrapped: Fs): RootFs;
export type SelectFromContext<O extends object> = Context extends O ? O : never;
export { type AddRecord, type AugmentedModuleMeta, type BatchOptimizer, type Binary, type CallableOrObjectTree, type ConflictResolver, type ConflictResolverEntry, type ConflictResolverPayload, type Context, type CreateLocalDir, type CreateRemoteDir, type CustomAtom, type Decider, type DeciderEntry, type DeciderInput, type DeleteAtom, type Dispatch, type Download, type Events, type FailedTaskInfo, type FileStat, type FnVar, type FolderStat, type Fragment, type Fs, type FsWrapperEntry, type IndexedDBDatabase, type IndexedDBStore, type InputAtom, type LabelDefinition, type ListOptions, type ListReporter, type LocalRequestMiddlewareEntry, type MaybePromise, type MemoryDBDatabase, type MemoryDBStore, type MkdirAtom, type ModuleCtor, type ModuleMeta, type ModuleSource, type ModuleSourceConfig, type MoveAtom, type MoveLocal, type MoveRemote, OS, type ObsidianLanguageCode, type On, type OptimizerEntry, type OptimizerInput, type OptimizerOutput, type OutputAtom, type Progress, type RecordStat, type RecordStatsMap, type RecordStore, type RemoteFsEntry, type RemoteLister, type RemoteRequestMiddlewareEntry, type RemoveLocal, type RemoveRecord, type RemoveRemote, type Request, type RequestParam, type RequestResponse, type ResolveConflict, type RootFs, type SettingEntry, type Settings, type Snippet, type Stat, type StatsMap, type StoreOperation, type StoreSync, type StringKV, type SyncOptions, type SyncTerminateReason, type Task, type TaskFactory, type TaskInfo, type TaskNames, type Translate, type TranslationResource, type Translations, type TriggerEntry, type Upload, type VaultRequest, type WrappedFs, type WriteAtom, chunkSize, concurrency, prefixWrapper, request, setNeedMigration, streamThreshold };