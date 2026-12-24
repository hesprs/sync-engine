# Sync

Sync Engine's sync pipeline is extensible at three points: sync triggers, decision-making, and conflict resolution. For the internal sync pipeline architecture, see [deep dive: sync](../deep-dive/sync).

## Sync Trigger

Every sync run starts with a trigger name. A `TriggerEntry` is registered under a trigger name with a priority, an execution function, an automatic flag, and a display name.

```ts
type ExecuteSync = (id: string, isCancelled: Ref<boolean>) => MaybePromise<SyncOutcome>;

type TriggerEntry = {
  priority: number;
  execute: ExecuteSync;
  automatic: boolean;
  prettyName: () => string;
};
```

```ts
ctx.registerTrigger(key: string, entry: TriggerEntry): () => boolean;
```

When the scheduler flushes a batch of sync requests, it selects the entry with the highest priority among the batch's trigger names and passes a run `id` and cancellation `Ref` to its `execute` function. Every request in the batch receives the same `SyncOutcome`. A batch whose trigger names match no registered entry throws. Entries with `automatic: true` are skipped when [Avoid Auto Sync When Offline](../usage/settings#avoid-auto-sync-when-offline) is enabled and the device is offline. `prettyName` labels the run in [sync overview](../deep-dive/sync#sync-overview). Registering under an existing name replaces the entry.

The execution function chooses these planning options. Unset fields fall back to defaults: the selected conflict resolver, the configured strategy rules, and move detection on.

```ts
type PlanningOptions = {
  remoteLister?: RemoteLister;
  conflictResolver?: ConflictResolver;
  detectMoves?: boolean;
  syncStrategy?: Array<GlobStrategy>;
};
```

`GlobStrategy` is `{ expr: string; strategy: string }`, where `strategy` is a registered decider ID or `none`. Supplying `syncStrategy` replaces the configured rules for that run; it does not merge with them.

The plugin registers built-in entries: `realtime` (priority 1000), `interval` (2000), `focus` (3000), `startup` (4000), `nonInteractiveManual` (4990), and `manual` (5000). The four automatic entries request confirmation when their plan contains local deletions and [Confirm Deletions During Auto-Sync](../usage/settings#confirm-deletions-during-auto-sync) is enabled. `manual` opens the sync overview and requests confirmation when [Confirm Operations in Manual Sync](../usage/settings#confirm-operations-in-manual-sync) is enabled. `nonInteractiveManual` runs without confirmation and is used by the non-interactive sync command.

### Remote Lister

`PlanningOptions.remoteLister` supplies the remote file listing instead of a fresh traversal.

```ts
type RemoteLister = (info: Infras & { reporter: ListReporter }) => MaybePromise<Array<Stat>>;
```

`Infras` is `{ localFs: Fs; remoteFs: Fs; record: RecordStore }`. The `reporter` must be passed through to `remoteFs.list()` calls. For how trigger options integrate with the sync flow, see [deep dive: sync](../deep-dive/sync#sync-trigger).

### Planning and Execution

The built-in trigger execution function combines `ctx.planSync` and `ctx.executeTasks`. Custom trigger entries can call them directly.

```ts
planSync(
  isCancelled?: Ref<boolean>,
  dispatch?: Dispatch<PlanningInternalEvents>,
  options?: PlanningOptions,
): Promise<PlanningOutcome>;

executeTasks(
  tasks: Array<Task>,
  isCancelled?: Ref<boolean>,
  dispatch?: Dispatch<ExecutionInternalEvents>,
): Promise<ExecutionOutcome>;
```

`planSync` initializes infrastructure, lists both sides, runs deciders and move detection, and returns the displayable task list. Add-record and remove-record tasks run during planning and are not included in that list. `executeTasks` sorts the task list, runs the tasks, and reports each one as a `TaskResult` through `taskResult` events. The optional dispatch arguments receive the internal event types described in [events](./events#internal-sync-events). The built-in trigger wrapper forwards them to the global event map with the run `id`.

### Registering a Trigger Entry

See [registration](./registration#sync-trigger).

## Decider

A `Decider` compares local stats, remote stats, and prior records to produce sync tasks for one strategy.

```ts
type DeciderInput = {
  localStats: StatsMap;
  remoteStats: StatsMap;
  records: RecordStatsMap;
  taskFactory: TaskFactory;
};

type Decider = (input: DeciderInput) => Array<Task>;
```

Stats are bucketed by strategy name before planning; `decideTasks` invokes the registered decider once per bucket that has entries. Each registered decider ID that supplies a `prettyName` becomes a selectable strategy in [Sync Strategy](../usage/settings#sync-strategy) rules. Use `taskFactory` instead of constructing task classes directly since their constructors require internal sync infrastructure. Built-in deciders include `bidirectional`, `mirrorLocal`, and `mirrorRemote`; see [deep dive: sync](../deep-dive/sync#decider) for their behavior.

Examples: [bidirectional decider](https://github.com/hesprs/sync-engine/blob/main/packages/plugin/src/sync/decision/bidirectional.ts) and [mirror deciders](https://github.com/hesprs/sync-engine/blob/main/packages/plugin/src/sync/decision/mirror.ts).

### Registering a Decider

See [registration](./registration#decider).

## Conflict Resolver

A `ConflictResolver` handles files that conflict (both sides changed since last sync).

```ts
type ConflictResolverPayload = {
  local: FileStat;
  remote: FileStat;
  key: string;
  localFs: Fs;
  remoteFs: Fs;
  record: RecordStore;
};

type ConflictResolver = (payload: ConflictResolverPayload) => MaybePromise<void>;
```

```ts
import { pipe } from '@hesprs/sync-engine-sdk/runtime';

// Simple resolver that writes remote content to local
const resolver: ConflictResolver = async ({ key, localFs, remoteFs, remote }) => {
  await pipe({ from: remoteFs, to: localFs, key, stat: remote });
};
```

### Registering a Conflict Resolver

See [registration](./registration#conflict-resolver).

## Transfer Utilities

Three helpers exported from `@hesprs/sync-engine-sdk/runtime` for copying file content between filesystems with automatic size-based streaming.

### `pipe`

```ts
import { pipe } from '@hesprs/sync-engine-sdk/runtime';

function pipe(options: { from: Fs; to: Fs; key: string; stat: FileStat }): MaybePromise<string>;
```

Reads a file from `from` and writes it to `to` under the same `key`. Both the read and the write select buffered or streaming mode based on file size (device-adaptive). If the source file does not exist (TOCTOU 404 / `ENOENT`), the helpers throw `REGRET_ERROR`, whose message matches the `REGRET_ERROR_MESSAGE` export; the sync task executor treats that error as a completed task, so a vanished source skips the task instead of failing it.

```ts
await pipe({ from: remoteFs, to: localFs, key: 'folder/note.md', stat });
```

### `readWithSize`

```ts
function readWithSize(
  fs: Fs,
  key: string,
  stat: FileStat,
): Promise<Binary | ReadableStream<Binary>>;
```

Reads a file, choosing `readStream` for files at or above the stream threshold and `read` otherwise. The threshold is 5 MiB, halved on low-memory devices and on Android. Throws `REGRET_ERROR` if the file does not exist. The `stat` parameter is forwarded to the chosen `Fs` method as required by the interface.

### `writeWithSize`

```ts
function writeWithSize(
  fs: Fs,
  key: string,
  value: MaybePromise<Binary | ReadableStream<Binary>>,
  stat: FileStat,
): MaybePromise<string>;
```

Writes a value to `fs`, choosing `writeStream` when `stat.size` is at or above the stream threshold and `write` otherwise. The value may be a promise, which the underlying write call awaits. Returns the uid from the underlying write call. The `stat` parameter is forwarded as required by the interface.

## Task Types

All task types extend `BaseTask`. Task classes are exported from `@hesprs/sync-engine-sdk/runtime`. `TaskFactory` accepts task-specific options; every task requires `key`.

```ts
type TaskNames =
  | 'addRecord'
  | 'removeRecord'
  | 'createLocalDir'
  | 'createRemoteDir'
  | 'download'
  | 'resolveConflict'
  | 'removeLocal'
  | 'removeRemote'
  | 'upload'
  | 'moveLocal'
  | 'moveRemote';

type TaskFactory = <N extends TaskNames>(
  name: N,
  options: TaskOptionsMap[N],
) => InstanceType<(typeof taskMap)[N]>;
```

| Type | Required options beyond `key` | Operation |
| --- | --- | --- |
| `AddRecord` | `local: Stat`, `remote: Stat` | Creates record for both sides. File records contain both UIDs; directory records contain `isDir`. |
| `RemoveRecord` | None | Deletes sync record without changing either filesystem. |
| `Download` | `remote: FileStat` | Copies remote file to local filesystem and records both UIDs. |
| `Upload` | `local: FileStat` | Copies local file to remote filesystem and records both UIDs. |
| `CreateLocalDir` | `remote: FolderStat` | Creates local directory and its sync record. |
| `CreateRemoteDir` | `local: FolderStat` | Creates remote directory and its sync record. |
| `RemoveLocal` | `local: Stat` | Deletes local path and its sync record. |
| `RemoveRemote` | `remote: Stat` | Deletes remote path and its sync record. |
| `MoveLocal` | `newKey: string` | Moves local path from `key` to `newKey` and moves its record. |
| `MoveRemote` | `newKey: string` | Moves remote path from `key` to `newKey` and moves its record. |
| `ResolveConflict` | `local: FileStat`, `remote: FileStat`, `resolver: ConflictResolver` | Invokes resolver with both file states and sync infrastructure. |

## Task Results

Execution reports each task as a `TaskResult`, which extends `TaskInfo` with its result type:

```ts
type TaskInfo = { name: TaskNames; key: string; isDir: boolean };
type SucceededTaskResult = TaskInfo & { type: 'succeeded' };
type FailedTaskResult = TaskInfo & { type: 'failed'; error: Error };
type CancelledTaskResult = TaskInfo & { type: 'cancelled' };
type TaskResult = SucceededTaskResult | FailedTaskResult | CancelledTaskResult;
```

These values appear in `executionProgress` events and in the sync overview history. A task still running is shown as a live task object.

## Sync Outcomes

```ts
type SyncOutcome = 'noop' | 'completed' | 'cancelled' | Error;
type PlanningOutcome = 'cancelled' | 'noop' | Array<Task> | Error;
type ExecutionOutcome = 'cancelled' | 'completed' | Error;
```

`ctx.requestSync` resolves with a `SyncOutcome`. It returns an `Error` directly when the trigger name is unknown or an automatic trigger is skipped offline. A trigger entry's `execute` returns `SyncOutcome`; `ctx.planSync` returns `PlanningOutcome`, and `ctx.executeTasks` returns `ExecutionOutcome`. The `syncTerminated` event carries `{ outcome: SyncOutcome; id: string }`.

An `Error` outcome means the run failed. `noop` means planning found nothing to execute. `cancelled` means `syncCanceled` stopped the run before completion.
