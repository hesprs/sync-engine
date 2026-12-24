# Miscellaneous

## Export Index

### Root runtime exports

| Export | Description |
| --- | --- |
| `digOriginal` | Unwraps nested wrappers to root filesystem. See [file system](./file-system#digoriginal). |
| `prefixWrapper` | Exposes a prefixed directory as an `Fs` root. See [file system](./file-system#prefixwrapper). |

### `/runtime` runtime exports

| Export | Description |
| --- | --- |
| `setNeedMigration` | Adds migration confirmation behavior to a setting toggle; see [Settings and UI](./settings-and-ui#migration-aware-toggles). |
| `pipe` | Transfer a file between two filesystems with auto-streaming. See [sync](./sync#pipe). |
| `readWithSize` | Read a file with auto-streaming by size threshold. See [sync](./sync#readwithsize). |
| `writeWithSize` | Write a value with auto-streaming by file size. See [sync](./sync#writewithsize). |
| `REGRET_ERROR_MESSAGE` | Message of `REGRET_ERROR`, the sentinel thrown to mark an operation as regretted rather than failed; the sync task executor completes such tasks instead of failing them. See [sync](./sync#pipe). |
| `settingEntry` | Combines a parent setting definition with nested setting definitions. See [Settings and UI](./settings-and-ui#nested-setting-registration). |
| `validateOnType` | Attaches reactive validation to a setting text input. See [Settings and UI](./settings-and-ui#reactive-input-validation). |
| `editableList` | Generates an editable list setting definition backed by an ephemeral draft store. See [Settings and UI](./settings-and-ui#editable-lists). |
| `normalizeGlob` | Normalizes a glob rule expression; returns `undefined` when invalid. |
| `prepareGlobMatch` | Compiles ordered glob strategy rules into a path matcher. |
| `request` | Base native HTTP request function with a memory-efficient binary body encoder. See [request](./request#request). |
| `OS` | Platform flags for the current device: `iOS`, `iPadOS`, `Android`, `Android Tablet`, `Linux`, `macOS`, `Windows`. |
| `chunkSize` | Device-adaptive streaming chunk size in bytes. See [sync](./sync#transfer-utilities). |
| `concurrency` | Device-adaptive number of concurrent stream chunks. See [sync](./sync#transfer-utilities). |
| `streamThreshold` | Device-adaptive size threshold in bytes above which transfers stream. See [sync](./sync#transfer-utilities). |
| `BaseTask` | Base class for sync task implementations. |
| `AddRecord`, `RemoveRecord`, `CreateLocalDir`, `CreateRemoteDir`, `Download`, `MoveLocal`, `MoveRemote`, `RemoveLocal`, `RemoveRemote`, `ResolveConflict`, `Upload` | Sync task classes. See [sync](./sync#task-types). |
| `VaultFs` | Local filesystem backed by the Obsidian vault. |
| `createVaultRequest` | Creates the local vault request function for an app. See [request](./request#request). |
| `createRangeReadStream` | Creates a ranged `ReadableStream` with bounded concurrency. |
| `constructSyncIcon` | Renders or updates the sync status icon in a container. |
| `constructTaskIcon` | Renders a task icon in a container. |

### `/dev` runtime exports

| Export | Description |
| --- | --- |
| `debugWrapper` | FS wrapper that logs calls. See [debug and testing](./debug-and-testing#debugwrapper). |
| `testKit` | Test harness utilities. See [debug and testing](./debug-and-testing#testkit). |
| `sha256Text` | SHA-256 hash utility. See [distribution](./distribution#computing-integrity-with-sha256text). |

### `/tsdown-plugin` exports

| Export | Description |
| --- | --- |
| `syncEngineModule` | Tsdown plugin bridging `obsidian` and `@hesprs/sync-engine-sdk/runtime` imports and embedding module metadata as magic bytes. See [writing a module](./develop-a-module#tsdown-plugin). |

### Root type exports

| Group | Exports |
| --- | --- |
| Context | `Context`, `Settings`, `Events`, `Translations`, `SelectFromContext` |
| Events | `Dispatch`, `On` |
| Core data | `Binary`, `MaybePromise`, `StringKV`, `Progress`, `FileStat`, `FolderStat`, `Stat`, `StatsMap`, `RecordStat`, `RecordStatsMap`, `GlobStrategy` |
| Filesystem | `RootFs`, `WrappedFs`, `Fs`, `WriteAtom`, `DeleteAtom`, `MoveAtom`, `MkdirAtom`, `InputAtom`, `CustomAtom`, `OutputAtom`, `ListOptions`, `ListReporter`, `OptimizerInput`, `OptimizerOutput`, `BatchOptimizer` |
| Registration | `FsWrapperEntry`, `RemoteFsEntry`, `RemoteRequestMiddlewareEntry`, `LocalRequestMiddlewareEntry`, `TriggerEntry`, `DeciderEntry`, `OptimizerEntry`, `SettingEntry`, `CallableOrObjectTree`, `LabelDefinition`, `ConflictResolverEntry`, `ExecuteSync`, `Request` |
| Sync | `TaskNames`, `Task`, `TaskFactory`, `DeciderInput`, `Decider`, `TaskInfo`, `TaskResult`, `FailedTaskResult`, `SucceededTaskResult`, `CancelledTaskResult`, `RemoteLister`, `PlanningOptions`, `PlanningOutcome`, `ExecutionOutcome`, `SyncOutcome`, `PlanningInternalEvents`, `ExecutionInternalEvents`, `ConflictResolver`, `ConflictResolverPayload`, `SyncStats` |
| Storage | `RecordStore`, `IndexedDBStore`, `IndexedDBDatabase`, `MemoryDBStore`, `MemoryDBDatabase`, `StoreSync`, `StoreOperation` |
| Modules | `ModuleMeta`, `AugmentedModuleMeta`, `ModuleSource`, `ModuleSourceConfig`, `ModuleCtor` |
| Request | `VaultRequest`, `RequestParam`, `RequestResponse` (the response type returned by `Request`) |
| Internationalization | `ObsidianLanguageCode`, `Fragment`, `Snippet`, `TranslationResource`, `Translate` |
| Reactivity | `Computed`, `Ref`, `Hook` |
| Other | `FnVar`, `General` |

Internal supporting types can appear in exported signatures but are not standalone root exports. They include `TogglableValue`, `GlobMatchResult`, `Infras`, `BaseTaskOptions`, `GenericOptions`, `WithRemoteFileStat`, `WithLocalFileStat`, `WithRemoteFolderStat`, `WithLocalFolderStat`, `WithLocalStat`, `WithRemoteStat`, `WithBothStats`, `WithBothFileStats`, `WithNewKey`, `TaskOptionsMap`, `ConfirmReturn`, and `CustomHeader`.

## Settings

`Settings` is a merged object at `ctx.settings`. For descriptions of each setting, see [usage: settings](../usage/settings).

| Key | Type |
| --- | --- |
| `modules` | `Record<string, Record<string, unknown>>` of per-module settings |
| `moduleAutoUpdate` | `boolean` |
| `stateVersion` | `string` plugin version recorded at last load |
| `remoteFs` | `string` selected backend ID |
| `syncStrategy` | `Array<GlobStrategy>` ordered strategy rules |
| `conflictResolver` | `string` selected conflict-resolver ID |
| `maxFileSize` | `TogglableValue` max file size in bytes |
| `confirmTasksInSync` | `boolean` |
| `confirmDeleteInAutoSync` | `boolean` |
| `avoidAutoSyncWhenOffline` | `boolean` |
| `startupSync` | `TogglableValue` delay in milliseconds |
| `focusSync` | `TogglableValue` minimum gap between focus syncs in milliseconds |
| `scheduledSync` | `TogglableValue` interval in milliseconds |
| `realtimeSync` | `TogglableValue` debounce delay in milliseconds |
| `maxRequestConcurrency` | `TogglableValue` |
| `minRequestInterval` | `TogglableValue` in milliseconds |
| `realtimeSyncFastMode` | `boolean` |
| `asymmetricStorage` | `boolean` |
| `customHeaders` | `Array<{ type: 'plaintext' \| 'secret'; value: string; key: string }>` |
| `exportLogsDirectory` | `string` log export directory in the vault |

`TogglableValue` has shape `{ enabled: boolean; value: number }`.

## Other Context Members

These Context members are not commonly used by modules. Explore the source code to obtain usage patterns.

### Module Management

| Member | Purpose |
| --- | --- |
| `modules` | `StoreSync` from installed module ID to `AugmentedModuleMeta`. |
| `moduleSources` | `FnVar` holding the configured module sources. |
| `loadedModules` | `Map` from loaded module ID to module constructor. |
| `fetchSources(manual?)` | Fetches module metadata from sources. `manual: true` forces refetch; `false` uses in-memory cache. |
| `loadAllModules()` | Loads all enabled installed modules. |
| `loadModule(meta)` | Loads named module. |
| `unloadModule(id)` | Unloads named module. |
| `updateModules()` | Finds and downloads available module updates. |
| `downloadModule(meta)` | Downloads one module from URL. |
| `deleteModule(id)` | Deletes named installed module. |
| `enableModule(id)` | Enables and loads a module. |
| `disableModule(id)` | Unloads and disables a module. |
| `updateModuleMeta(meta)` | Updates stored module metadata. |

### Filesystem and Sync

| Member | Purpose |
| --- | --- |
| `createLocalFs()` | Creates wrapped local filesystem. |
| `createRemoteFs(id?)` | Creates selected wrapped remote filesystem. Returns an `Error` when the backend is missing. |
| `getRequest()` | Gets composed remote request function. |
| `getVaultRequest()` | Gets composed local vault request function. |
| `getNamespace(local?, remote?)` | Creates storage namespace for optional local/remote FS pair. Returns an `Error` when no backend is set. |
| `initializeSync()` | Asynchronously creates local FS, remote FS, and record store for sync. |
| `getCheckConnection()` | Gets selected backend connection-check function. |
| `decideTasks(mapping, factory)` | Invokes the registered decider for each strategy bucket in the mapping and returns the task plan. |
| `getConflictResolver()` | Gets selected `ConflictResolver`. |
| `optimizeLocal(input)` | Applies selected local `BatchOptimizer`. |
| `optimizeRemote(input)` | Applies selected remote `BatchOptimizer`. |
| `reduceTriggers(triggers)` | Reduces trigger names to the highest-priority entry; throws when none is registered. |
| `planSync(isCancelled?, dispatch?, options?)` | Plans a sync run and returns `PlanningOutcome`. |
| `executeTasks(tasks, isCancelled?, dispatch?)` | Executes planned tasks and returns `ExecutionOutcome`. |
| `requestSync(trigger)` | Queues sync; resolves with `SyncOutcome`. Returns an `Error` when the trigger is unknown or an automatic trigger is skipped offline. |
| `registerGlobalLock(locker)` | Registers a busy lock; returns a cleanup callback. |
| `requestUnlock(locker, fn)` | Waits until the engine is not busy, then holds `locker` while `fn` runs. |
| `remoteFsRegistry` | `Map<string, RemoteFsEntry>`. |
| `deciderRegistry` | `Map<string, DeciderEntry>`. |
| `conflictResolverRegistry` | `Map<string, ConflictResolverEntry>`. |
| `triggerRegistry` | `Map<string, TriggerEntry>`. |

### UI and Observability

| Member                 | Purpose                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `executionProgress`    | Reactive `Progress` for task execution.                    |
| `planningProgress`     | Reactive `Progress` for remote traversal.                  |
| `syncStage`            | Reactive current sync stage.                               |
| `openSyncView()`       | Opens or reveals the sync overview view.                   |
| `syncs`                | `Record<string, SyncStats>` history of runs, newest first. |
| `getLogs()`            | Returns formatted current logs.                            |
| `exportLogs()`         | Exports logs to vault file.                                |
| `startScheduledSync()` | Starts interval sync.                                      |
| `stopScheduledSync()`  | Stops interval sync.                                       |

### Core and Host

| Member | Purpose |
| --- | --- |
| `settings` | Merged `Settings` object. |
| `events` | Merged `Events` map. |
| `i18n` | Merged `Translations` resource map. |
| `app` | Obsidian `App` instance. |
| `disposed` | Becomes `true` on plugin unload; async module work can check it. |
| `manifest` | Sync Engine's own Obsidian `PluginManifest`. |
| `addCommand(cmd)` | Registers Obsidian command and returns it. |
| `removeCommand(command)` | Removes a command registered through `addCommand`. |
| `registerEvent(ref)` | Registers Obsidian `EventRef` for automatic cleanup. |
| `addRibbonIcon(...)` | Adds ribbon icon and returns element. |
| `addStatusBarItem()` | Adds and returns status-bar element. |
| `registerObsidianProtocolHandler(action, handler)` | Registers an `obsidian://<action>` handler; returns an unregister function. Registering the same action again replaces the handler. |
| `registerCliHandler(command, description, flags, handler)` | Registers a CLI command handler; returns a function that unregisters it. |
| `registerView` / `registerHoverLinkSource` / `registerExtensions` / `registerMarkdownPostProcessor` / `registerMarkdownCodeBlockProcessor` / `registerBasesView` / `registerEditorExtension` / `registerEditorSuggest` / `registerDomEvent` | Mirror the same-named Obsidian `Plugin` methods. |
| `saveSettings()` | Persists current `settings`. |
| `on(key, cb)` | Subscribes to typed SDK event. See [events](./events). |
| `dispatch(key, payload?)` | Dispatches typed SDK event. See [events](./events). |
| `isSyncing` | SynthKernel `Ref<boolean>`, true while a sync is executing. |
| `isUpdating` | SynthKernel `Ref<boolean>`, true while modules are installing or updating. |
| `isBusy` | SynthKernel `Computed<boolean>`, true while any registered global lock is set (sync or module update). |
| `translate` | Translates a key from merged resources. See [Settings and UI](./settings-and-ui#internationalization). |
| `rerenderSettingTab()` | Renders contributed settings again. |
| `refreshSettingTab()` | Cheap setting page rerender that makes Obsidian reevaluate the visibility of each setting entry. |

### Framework Members

SynthKernel internal members. Module code normally should not call them.

| Member          | Purpose                             |
| --------------- | ----------------------------------- |
| `__modules__`   | Internal module-instance `WeakMap`. |
| `__getModule__` | Gets internal module instance.      |
| `__addModule__` | Adds module constructor to context. |
| `__assign__`    | Extends context with merged values. |
