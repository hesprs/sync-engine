import { $ as OptimizerInput, A as RequestResponse, B as IndexedDBStore, C as Download, D as OS, E as VaultRequest, F as Context$1, G as CustomAtom, H as StoreOperation, I as MergeSingleKey, J as InputAtom, K as DeleteAtom, L as MemoryDBDatabase, M as Computed, N as Hook, O as Request, P as Ref, Q as MoveAtom, R as MemoryDBStore, S as Storage, T as CreateLocalDir, U as StoreSync, V as FnVar, W as BatchOptimizer, X as ListReporter, Y as ListOptions, Z as MkdirAtom, _ as RemoveRecord, _t as General, a as FailedTaskResult, at as FileStat, b as MoveLocal, c as TaskResult, ct as MaybePromise, d as ConflictResolverPayload, dt as RecordStatsMap, et as OptimizerOutput, f as Task, ft as Stat, g as RemoveRemote, gt as Binary, h as ResolveConflict, ht as TogglableValue, i as CancelledTaskResult, it as WriteAtom, j as request, k as RequestParam, l as AddRecord, lt as Progress, m as Upload, mt as StringKV, n as DeciderInput, nt as RootFs, o as SucceededTaskResult, ot as FolderStat, p as TaskNames, pt as StatsMap, q as Fs, r as TaskFactory, rt as WrappedFs, s as TaskInfo, st as GlobStrategy, t as Decider, tt as OutputAtom, u as ConflictResolver, ut as RecordStat, v as RemoveLocal, w as CreateRemoteDir, x as RecordStore, y as MoveRemote, z as IndexedDBDatabase } from "./index-49bf0af9.spec.js";
import { App, Command, EventRef, ExtraButtonComponent, ObsidianProtocolHandler, Plugin, PluginManifest, Setting as Setting$1, SettingDefinition, SettingDefinitionGroup, SettingDefinitionItem, SettingDefinitionList, SettingDefinitionPage, TextComponent, ToggleComponent, ViewCreator } from "obsidian";
type ObsidianLanguageCode = 'en' | 'af' | 'am' | 'ar' | 'az' | 'be' | 'bg' | 'bn' | 'ca' | 'cs' | 'da' | 'de' | 'dv' | 'el' | 'en-GB' | 'eo' | 'es' | 'eu' | 'fa' | 'fi' | 'fr' | 'ga' | 'gl' | 'he' | 'hi' | 'hr' | 'hu' | 'id' | 'it' | 'ja' | 'ka' | 'kh' | 'kn' | 'ko' | 'ky' | 'la' | 'lt' | 'lv' | 'ml' | 'ms' | 'nan-TW' | 'ne' | 'nl' | 'nn' | 'no' | 'oc' | 'or' | 'pl' | 'pt' | 'pt-BR' | 'ro' | 'ru' | 'sa' | 'si' | 'sk' | 'sl' | 'sq' | 'sr' | 'sv' | 'sw' | 'ta' | 'te' | 'th' | 'tl' | 'tr' | 'tt' | 'uk' | 'ur' | 'uz' | 'vi' | 'zh' | 'zh-TW';
type Factory<A = undefined> = (args: A) => DocumentFragment | string;
type Fragment<A = undefined> = (...args: A extends undefined ? [] : [A]) => DocumentFragment;
type Snippet<A = undefined> = (...args: A extends undefined ? [] : [A]) => string;
type TranslationTypes = string | Factory<General>;
type TranslationResource = Record<string, TranslationTypes>;
type TranslateParams<R extends TranslationTypes> = R extends Factory<infer A> ? ([undefined] extends [A] ? [] : [A]) : [];
type Translate<O extends TranslationResource> = <K extends keyof O>(key: K, ...arg: TranslateParams<O[K]>) => O[K] extends string | Snippet<General> ? string : DocumentFragment;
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
type GeneralFn = (...args: ReadonlyArray<General>) => unknown;
type RejectableApply<F extends GeneralFn> = (...input: Parameters<F>) => ReturnType<F> | undefined;
type OrderedApplyEntry<F extends GeneralFn> = {
  apply: RejectableApply<F>;
  priority: number;
};
type OptimizerEntry = OrderedApplyEntry<BatchOptimizer>;
type ExecuteSync = (id: string, isCancelled: Ref<boolean>) => MaybePromise<SyncOutcome>;
type TriggerEntry = {
  priority: number;
  execute: ExecuteSync;
  automatic: boolean;
  prettyName: () => string;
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
    isBusy: Computed<boolean>;
    optimizeLocal: BatchOptimizer;
    optimizeRemote: BatchOptimizer;
    reduceTriggers: (triggers: Array<string>) => TriggerEntry & {
      trigger: string;
    };
    registerCliHandler: (...args: Parameters<Plugin['registerCliHandler']>) => () => void;
    registerConflictResolver: (key: string, entry: ConflictResolverEntry) => () => boolean;
    registerCss: (css: string) => () => void;
    registerDecider: (key: string, entry: DeciderEntry) => () => boolean;
    registerGlobalLock: (locker: Ref<boolean>) => () => void;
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
    requestUnlock: (locker: Ref<boolean>, fn: () => MaybePromise<unknown>) => Promise<void>;
    triggerRegistry: Map<string, TriggerEntry>;
  };
  private readonly cleanupCallbacks;
  private readonly localFsWrapperRegistry;
  private readonly remoteFsWrapperRegistry;
  private readonly localOptimizerRegistry;
  private readonly remoteOptimizerRegistry;
  private readonly remoteRequestMiddlewareRegistry;
  private readonly localRequestMiddlewareRegistry;
  private readonly globalLockRegistry;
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
  private readonly isBusy;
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
  private readonly requestUnlock;
  readonly dispose: () => void;
}
type GlobMatchResult = {
  strategy: string;
  advance?: boolean;
};
type ExecutionOutcome = 'cancelled' | 'completed' | Error;
type PlanningOutcome = 'cancelled' | 'noop' | Array<Task> | Error;
type SyncOutcome = 'noop' | 'completed' | 'cancelled' | Error;
type RemoteLister = (info: Infras & {
  reporter: ListReporter;
}) => MaybePromise<Array<Stat>>;
type PlanningOptions = {
  remoteLister?: RemoteLister;
  conflictResolver?: ConflictResolver;
  detectMoves?: boolean;
  syncStrategy?: Array<GlobStrategy>;
};
type SyncEvents = {
  syncInitialized: Infras & {
    match: (path: string) => GlobMatchResult;
    id: string;
  };
  planningProgress: {
    progress: Progress;
    id: string;
  };
  planningCompleted: {
    tasks: Array<Task>;
    id: string;
    confirm: boolean;
  };
  executionStarted: {
    tasks: Array<Task>;
    id: string;
  };
  executionProgress: {
    result: TaskResult;
    id: string;
  };
  syncTerminated: {
    outcome: SyncOutcome;
    id: string;
  };
};
type PlanningInternalEvents = {
  planningInitialized: Infras & {
    match: (path: string) => GlobMatchResult;
  };
  remoteWalkProgress: Progress;
  planningOutcome: PlanningOutcome;
};
type ExecutionInternalEvents = {
  executionStarted: Array<Task>;
  taskResult: TaskResult;
  executionOutcome: ExecutionOutcome;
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
    syncCanceled: undefined;
    syncStarted: {
      isCancelled: Ref<boolean>;
      trigger: string;
      id: string;
    };
  } & SyncEvents;
  readonly settings: {
    maxFileSize: TogglableValue;
    syncStrategy: Array<GlobStrategy>;
  };
  readonly i18n: {
    xOperationsFailed: Snippet<number>;
  };
  private readonly postProcess;
  private readonly planSync;
  private readonly executeTasks;
  readonly root: {
    executeTasks: (tasks: Array<Task>, isCancelled?: Ref<boolean>, dispatch?: Dispatch<ExecutionInternalEvents>) => Promise<ExecutionOutcome>;
    planSync: (isCancelled?: Ref<boolean>, dispatch?: Dispatch<PlanningInternalEvents>, options?: PlanningOptions) => Promise<PlanningOutcome>;
  };
}
type StrategyMapping = Record<string, {
  localStats: StatsMap;
  remoteStats: StatsMap;
  records: RecordStatsMap;
}>;
type SyncStage = 'none' | 'planning' | 'awaitingConfirmation' | 'executing' | 'completed' | 'noop' | 'cancelled' | 'failed';
declare class Observability {
  private readonly ctx;
  private readonly syncStage;
  private readonly planningProgress;
  private readonly executionProgress;
  private readonly cleanupCallbacks;
  private updateRibbon?;
  private readonly mobileActions;
  private updateStatusBar?;
  readonly settings: {
    exportLogsDirectory: string;
  };
  readonly i18n: {
    startSync: string;
    startNonInteractiveSync: string;
    stopSync: string;
    openSyncView: string;
    exportLogsToFile: string;
    exportLogsFailed: string;
    idle: string;
  };
  constructor(ctx: {
    addStatusBarItem: () => HTMLElement;
    on: On<Events>;
    translate: Translate<Translations>;
    isBusy: Computed<boolean>;
    isSyncing: Ref<boolean>;
    dispatch: Dispatch<Events>;
    requestSync: (trigger: string) => MaybePromise<SyncOutcome>;
    openSyncView: () => Promise<void>;
    addCommand: (command: Command) => Command;
    addRibbonIcon: Plugin['addRibbonIcon'];
    getLogs: () => string;
    app: App;
  });
  readonly start: () => void;
  private readonly setupCommands;
  private readonly setupStatus;
  private readonly setupRibbon;
  private readonly setupMobileAction;
  private readonly exportLogs;
  readonly dispose: () => void;
  readonly root: {
    executionProgress: Ref<Progress>;
    exportLogs: () => Promise<void>;
    planningProgress: Ref<Progress>;
    syncStage: Ref<SyncStage>;
  };
}
type SyncEntryState = Exclude<SyncStage, 'none'>;
type TaskCounts = {
  total: number;
  conflict: number;
  deleteLocal: number;
  deleteRemote: number;
};
type SyncViewTranslations = {
  cancel: string;
  confirm: string;
  justNow: string;
  noSyncRuns: string;
  selectAll: string;
  startSync: string;
  stopSync: string;
  syncView: string;
  xSelected: Snippet<number>;
  xTimeAgo: Snippet<string>;
  cancelled: string;
  failed: string;
  succeeded: string;
  executing: string;
  planningSubtitle: string;
  executingSubtitle: string;
  failedSubtitle: Snippet<string>;
  awaitingConfirmationSubtitle: Snippet<TaskCounts>;
  completedSubtitle: Snippet<string>;
  noopSubtitle: string;
  cancelledSubtitle: string;
} & Record<TaskNames | SyncEntryState, string>;
type SyncStats = {
  id: string;
  trigger: string;
  started: number;
  outcome?: SyncOutcome;
  ended?: number;
  tasks?: Record<string, Task | TaskResult>;
};
type ConfirmReturn = {
  selected: Array<Task>;
  deselected: Array<Task>;
} | 'cancelled';
declare class SyncView {
  private readonly ctx;
  private readonly cleanup;
  readonly root: {
    openSyncView: () => Promise<void>;
    syncs: Record<string, SyncStats>;
  };
  readonly events: {
    tasksConfirmed: ConfirmReturn;
  };
  readonly i18n: SyncViewTranslations;
  constructor(ctx: {
    on: On<Events>;
    app: App;
    registerView: (type: string, viewCreator: ViewCreator) => void;
  });
  private readonly openSyncView;
  readonly dispose: () => void;
}
declare class EventBus {
  private readonly ctx;
  readonly events: {
    logSync: string;
    logGeneral: string;
    errorSync: Error;
    errorGeneral: Error;
  };
  private readonly cleanupCallbacks;
  private readonly syncLogs;
  private readonly generalLogs;
  private currentId;
  readonly root: {
    dispatch: Dispatch<General>;
    getLogs: () => string;
    on: On<General>;
  };
  constructor(ctx: {
    manifest: PluginManifest;
    syncs: Record<string, SyncStats>;
  });
  private readonly putSyncLog;
  private readonly putGeneralLog;
  private readonly putSyncError;
  private readonly putGeneralError;
  private readonly getLogs;
  readonly dispose: () => void;
}
type EventMap = Record<string, unknown>;
type Dispatch<O extends EventMap> = ReturnType<typeof createEventBus<O>>['dispatch'];
type On<O extends EventMap> = ReturnType<typeof createEventBus<O>>['on'];
declare function createEventBus<T extends EventMap>(): {
  dispatch: <E extends keyof T>(...[event, payload]: T[E] extends undefined ? [E] : undefined extends T[E] ? [E, T[E]?] : [E, T[E]]) => void | undefined;
  on: <E extends keyof T>(event: E, callback: (payload: T[E]) => void) => () => boolean;
};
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
export declare function editableList<T>({ memoryDB, items, identifier, saveItems, defaultValue, render, translations: { add, empty, heading }, rerenderSettingTab, extraButtons, reorder }: {
  memoryDB: MemoryDBDatabase<General, General>;
  items: Array<T>;
  identifier: string;
  saveItems: (items: Array<T>) => MaybePromise<void>;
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
  private readonly isUpdating;
  private readonly sourceCache;
  private readonly loadedModules;
  private readonly modules;
  private readonly solidifiedModules;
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
    allModules: Set<General>;
    requestUnlock: (locker: Ref<boolean>, fn: () => MaybePromise<unknown>) => Promise<void>;
    saveSettings: () => Promise<void>;
    indexedDB: IndexedDBDatabase<Record<string, AugmentedModuleMeta>, Record<string, Array<ModuleSourceConfig>>>;
    memoryDB: MemoryDBDatabase<{
      memoryModuleStore: AugmentedModuleMeta;
    }>;
    manifest: PluginManifest;
    disposed: boolean;
    on: On<Events>;
    registerGlobalLock: (locker: Ref<boolean>) => () => void;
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
      allowLoad?: boolean | undefined;
      throwError?: boolean | undefined;
      waitIdle?: boolean | undefined;
    }) => Promise<void>;
    enableModule: (id: string, { throwError }?: {
      throwError?: boolean | undefined;
    }) => MaybePromise<void>;
    fetchSources: (manual?: boolean) => Promise<AugmentedModuleMeta[]>;
    installModuleFromCode: (module: string, initial?: Partial<AugmentedModuleMeta>) => Promise<AugmentedModuleMeta>;
    isUpdating: Ref<boolean>;
    loadAllModules: () => Promise<void[]>;
    loadModule: (meta: AugmentedModuleMeta, module?: string) => Promise<void>;
    moduleSources: FnVar<ModuleSourceConfig[]>;
    modules: StoreSync<AugmentedModuleMeta>;
    pluginOutdated: boolean;
    readModule: (id: string) => Promise<string>;
    solidifiedModules: Record<string, AugmentedModuleMeta>;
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
    manualSync: string;
    nonInteractiveManualSync: string;
    fileChange: string;
  } & ControlsSettingTranslations & DevelopmentSettingTranslations & FeaturesSettingTranslations & HeadSettingTranslations & MiscellaneousSettingTranslations & ModulesTranslations;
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
    registerTrigger: (key: string, entry: TriggerEntry) => void;
    registerConflictResolver: (id: string, entry: ConflictResolverEntry) => void;
    registerRemoteRequestMiddleware: (entry: RemoteRequestMiddlewareEntry) => void;
    registerLocalRequestMiddleware: (entry: LocalRequestMiddlewareEntry) => void;
  });
  readonly start: () => void;
  readonly dispose: () => void;
}
declare class Scheduler {
  private readonly ctx;
  private readonly pendingRequests;
  private readonly cleanupCallbacks;
  private readonly isSyncing;
  private isScheduling;
  private lastSyncAt;
  private realtimeSyncTimer?;
  private scheduledSyncTimer?;
  private startupSyncTimer?;
  constructor(ctx: {
    syncStage: Ref<SyncStage>;
    registerEvent: (ref: EventRef) => void;
    reduceTriggers: (triggers: Array<string>) => TriggerEntry & {
      trigger: string;
    };
    app: App;
    isBusy: Computed<boolean>;
    dispatch: Dispatch<Events>;
    on: On<Events>;
    triggerRegistry: Map<string, TriggerEntry>;
    registerGlobalLock: (locker: Ref<boolean>) => () => void;
    requestUnlock: (locker: Ref<boolean>, fn: () => MaybePromise<unknown>) => Promise<void>;
  });
  settings: {
    startupSync: TogglableValue;
    scheduledSync: TogglableValue;
    realtimeSync: TogglableValue;
    focusSync: TogglableValue;
    syncStrategy: Array<GlobStrategy>;
    avoidAutoSyncWhenOffline: boolean;
  };
  readonly start: () => void;
  private readonly requestSync;
  private readonly startScheduledSync;
  private readonly stopScheduledSync;
  private readonly onFocus;
  private readonly onChange;
  private readonly scheduleFlush;
  private readonly flush;
  readonly root: {
    isSyncing: Ref<boolean>;
    requestSync: (trigger: string) => MaybePromise<SyncOutcome>;
    startScheduledSync: () => void;
    stopScheduledSync: () => void;
  };
  readonly dispose: () => void;
}
declare const internalModules: readonly [typeof EventBus, typeof I18n, typeof Storage, typeof Extensibility, typeof Setting, typeof Registrar, typeof Sync, typeof Scheduler, typeof SyncView, typeof Observability, typeof Bootstrap];
type InternalModules = typeof internalModules;
type MergeKeys = 'settings' | 'root' | 'events' | 'i18n';
type Context = Context$1<InternalModules, MergeKeys, {
  app: App;
  addCommand: Plugin['addCommand'];
  removeCommand: Plugin['removeCommand'];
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
  disposed: boolean;
}>;
type Events = MergeSingleKey<InternalModules, 'events'>;
type Settings = MergeSingleKey<InternalModules, 'settings'>;
type Translations = MergeSingleKey<InternalModules, 'i18n'>;
declare function prefixWrapper(original: Fs, prefix: string): WrappedFs;
export declare const REGRET_ERROR_MESSAGE = "=== Sync Engine Operation Regretted ===";
declare const { chunkSize, concurrency, streamThreshold }: {
  streamThreshold: number;
  chunkSize: number;
  concurrency: number;
};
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
export { type AddRecord, type AugmentedModuleMeta, type BatchOptimizer, type Binary, type CallableOrObjectTree, type CancelledTaskResult, type Computed, type ConflictResolver, type ConflictResolverEntry, type ConflictResolverPayload, type Context, type CreateLocalDir, type CreateRemoteDir, type CustomAtom, type Decider, type DeciderEntry, type DeciderInput, type DeleteAtom, type Dispatch, type Download, type Events, type ExecuteSync, type ExecutionInternalEvents, type ExecutionOutcome, type FailedTaskResult, type FileStat, type FnVar, type FolderStat, type Fragment, type Fs, type FsWrapperEntry, type GlobStrategy, type Hook, type IndexedDBDatabase, type IndexedDBStore, type InputAtom, type LabelDefinition, type ListOptions, type ListReporter, type LocalRequestMiddlewareEntry, type MaybePromise, type MemoryDBDatabase, type MemoryDBStore, type MkdirAtom, type ModuleCtor, type ModuleMeta, type ModuleSource, type ModuleSourceConfig, type MoveAtom, type MoveLocal, type MoveRemote, OS, type ObsidianLanguageCode, type On, type OptimizerEntry, type OptimizerInput, type OptimizerOutput, type OutputAtom, type PlanningInternalEvents, type PlanningOptions, type PlanningOutcome, type Progress, type RecordStat, type RecordStatsMap, type RecordStore, type Ref, type RemoteFsEntry, type RemoteLister, type RemoteRequestMiddlewareEntry, type RemoveLocal, type RemoveRecord, type RemoveRemote, type Request, type RequestParam, type RequestResponse, type ResolveConflict, type RootFs, type SettingEntry, type Settings, type Snippet, type Stat, type StatsMap, type StoreOperation, type StoreSync, type StringKV, type SucceededTaskResult, type SyncOutcome, type SyncStats, type Task, type TaskFactory, type TaskInfo, type TaskNames, type TaskResult, type Translate, type TranslationResource, type Translations, type TriggerEntry, type Upload, type VaultRequest, type WrappedFs, type WriteAtom, chunkSize, concurrency, prefixWrapper, request, setNeedMigration, streamThreshold };