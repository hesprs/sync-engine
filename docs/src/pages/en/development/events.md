# Events

Sync Engine uses a typed event system. `Context` provides `on` for subscribing and `dispatch` for publishing.

## `On` and `Dispatch`

```ts
type On<O extends Record<string, unknown>> = <K extends keyof O>(
  key: K,
  callback: (payload: O[K]) => void,
) => () => void;

type Dispatch<O extends Record<string, unknown>> = <K extends keyof O>(
  ...[key, payload]: O[K] extends undefined ? [K] : undefined extends O[K] ? [K, O[K]?] : [K, O[K]]
) => void;
```

`on` returns a cleanup callback. `dispatch` makes the payload optional when its type includes `undefined`, so `ctx.dispatch('syncCanceled')` needs no second argument.

```ts
import type { Dispatch, Events, On } from '@hesprs/sync-engine-sdk';

const on: On<Events> = ctx.on;
const dispatch: Dispatch<Events> = ctx.dispatch;

const unsubscribe = on('syncTerminated', ({ outcome }) => {
  if (outcome instanceof Error) console.error(outcome);
});

dispatch('logGeneral', 'Example module started.');
dispatch('syncCanceled');

unsubscribe();
```

`On<O>` and `Dispatch<O>` are generic function types that allow custom event maps. In ordinary module code, use `ctx.on<Events>` and `ctx.dispatch<Events>`; type inference supplies valid event keys and payloads.

## `Events` Map

`Events` is a merged event map contributed by all internal modules. Every event key and its payload type:

| Event | Payload |
| --- | --- |
| `logSync` | `string` sync log message |
| `logGeneral` | `string` general log message |
| `errorSync` | `Error` sync error |
| `errorGeneral` | `Error` general error |
| `settingsLoaded` | `Settings`: fires after persisted settings are loaded and validated, at startup and whenever `data.json` changes externally |
| `pluginInitialized` | `{ plugin: Plugin; isUpdated: boolean }`: fires once per load after all enabled modules load; `isUpdated` is true when the plugin was updated since the previous run |
| `moduleLoaded` | `AugmentedModuleMeta` module metadata |
| `moduleUnloaded` | `string` module name |
| `syncStarted` | `{ id: string; isCancelled: Ref<boolean>; trigger: string }` |
| `syncInitialized` | `Infras & { match: (path: string) => GlobMatchResult; id: string }`: the run's file systems, record store, compiled matcher, and run id |
| `planningProgress` | `{ id: string; progress: Progress }` |
| `planningCompleted` | `{ id: string; tasks: Array<Task>; confirm: boolean }` |
| `executionStarted` | `{ id: string; tasks: Array<Task> }` |
| `executionProgress` | `{ id: string; result: TaskResult }` |
| `syncTerminated` | `{ id: string; outcome: SyncOutcome }` |
| `syncCanceled` | `undefined` (no payload) |
| `tasksConfirmed` | `{ selected: Array<Task>; deselected: Array<Task> }` or `'cancelled'` |

::: tip

`syncStarted.isCancelled` is a SynthKernel `Ref<boolean>`: call it as `isCancelled()` to read, or subscribe with `isCancelled.subscribe(...)`.

:::

## Sync Lifecycle Events

`syncStarted` fires before the file-system stacks exist and carries the run `id`. `syncInitialized` fires once per run after infrastructure initialization and before traversal, and is the only point where the sync's actual `localFs`, `remoteFs`, and `record` are published. Its `Infras` shape is `{ localFs: Fs; remoteFs: Fs; record: RecordStore }`, documented with the [remote lister](./sync#remote-lister); `match` is the compiled [sync strategy matcher](../usage/settings#sync-strategy-rules).

`planningProgress` reports traversal progress during planning. `planningCompleted` fires after the task plan is built; its `confirm` flag tells listeners that the run waits in the `awaitingConfirmation` stage. `executionStarted` carries the tasks to run. `executionProgress` reports one [task result](./sync#task-results) per task, and `syncTerminated` fires once with the final [sync outcome](./sync#sync-outcomes) for the run `id`.

The trigger wrapper in `packages/plugin/src/sync/execute.ts` owns a local event bus for `PlanningInternalEvents` and `ExecutionInternalEvents`. It forwards planning initialization, traversal progress, execution start, task results, and the final outcome to this global map with the run `id`; it dispatches `planningCompleted` and `syncTerminated` itself.

## Internal Sync Events

The planning and execution steps use two typed maps of their own, exported from the SDK. They are not part of `Events`; the built-in trigger wrapper translates them for one run.

`PlanningInternalEvents` contains `planningInitialized` (`Infras & { match: (path: string) => GlobMatchResult }`), `remoteWalkProgress` (`Progress`), and `planningOutcome` (`PlanningOutcome`).

`ExecutionInternalEvents` contains `executionStarted` (`Array<Task>`), `taskResult` (`TaskResult`), and `executionOutcome` (`ExecutionOutcome`).
