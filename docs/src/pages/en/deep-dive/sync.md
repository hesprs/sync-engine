# Core Sync Routine

The core sync routine is implemented by `Sync` in `packages/plugin/src/modules/Sync.ts`. It buckets local and remote stats by sync strategy, compares each bucket with the persistent record store, creates a task plan, and executes the plan against the [file system abstraction](./file-system). Trigger entries call its two halves through a small wrapper in `packages/plugin/src/sync/execute.ts`, and `SyncView` records each run for the sync overview.

## Sync Trigger

The scheduler accepts requests from manual controls, [realtime sync](../usage/settings#realtime-sync), [focus sync](../usage/settings#focus-sync), [startup sync](../usage/settings#startup-sync), and [scheduled sync](../usage/settings#scheduled-sync). Trigger names are `manual`, `nonInteractiveManual`, `realtime`, `focus`, `startup`, and `interval`.

Each trigger name has one registered entry with a priority, an execution function, an automatic flag, and a display name. Pending requests wait until the engine is not busy, then flush as one sync. The scheduler reduces the batch's trigger names to the entry with the highest priority and throws when no entry matches. It creates a run `id` and cancellation `Ref`, dispatches `syncStarted`, calls the entry's `execute(id, isCancelled)`, and resolves every request in the batch with the returned outcome. `automatic: true` entries are skipped with an offline error when [Avoid Auto Sync When Offline](../usage/settings#avoid-auto-sync-when-offline) is enabled and the device has no network connection. The display name labels the run in the sync overview.

The built-in entries are registered by Bootstrap: `realtime` (priority 1000, automatic) swaps in the fast remote lister, which reuses cached `remoteContext20000` stats when [realtime sync fast mode](../usage/settings#realtime-sync-fast-mode) is enabled and the cache has entries, skipping a fresh remote walk; `interval` (2000), `focus` (3000), `startup` (4000), and `realtime` request local-delete confirmation when [Confirm Deletions During Auto-Sync](../usage/settings#confirm-deletions-during-auto-sync) is enabled; `nonInteractiveManual` (4990) runs without confirmation and is used by the non-interactive sync command; `manual` (5000) opens the sync overview and requests task confirmation when [Confirm Operations in Manual Sync](../usage/settings#confirm-operations-in-manual-sync) is enabled.

The built-in execution function in `sync/execute.ts` calls `planSync`, asks for confirmation when needed, and calls `executeTasks`. It also forwards planning and execution events to the global event bus with the run id.

Realtime events are debounced and filtered before they schedule a request. Changes made while a sync is executing are ignored. A rename schedules a request when either its old or new path is in scope; see [Sync Strategy Rules](../usage/settings#sync-strategy-rules) for the rule configuration.

## Cancellation

The scheduler creates one cancellation `Ref` per run. The stop button in the sync overview, the cancel action during confirmation, and plugin cleanup dispatch `syncCanceled`, which sets the active run's reference to true. Planning checks the reference after infrastructure initialization. The trigger wrapper checks it after planning and after execution; a cancelled confirmation ends the run as `cancelled`. Tasks that throw after cancellation are reported as `cancelled` instead of failed. The [cancellation wrapper](./file-system-wrappers#cancellation-wrapper) and [cancellation request middleware](./request-middleware#cancellation-middleware) enforce it at the filesystem and request layers.

Cancellation does not roll back completed operations. Execution waits for task promises to settle before reporting `cancelled`.

## Traversal and Strategy Matching

After infrastructure initialization, the planning step dispatches `syncInitialized` through the trigger wrapper, with the run `id`, the run's `Infras`, and the compiled matcher.

The routine compiles the configured strategy rules once, then starts local and remote discovery concurrently. Local traversal calls `localFs.list('/')` with the matcher. Full remote traversal receives a reporter that forwards progress and applies the matcher to each reported path.

The default remote lister performs the full traversal. If the remote root does not exist, it recreates the root, clears records for the local/remote pair, and returns an empty list.

The matcher resolves each path to a strategy name plus an `advance` flag. For files, the strategy alone decides membership. For folders, `advance` controls traversal: a synchronized folder is traversed and its descendants inherit its strategy unless a later catch-all `none` rule shadows it; a folder that is itself not synchronized but could contain content matched by a later rule is traversed as a probe. The reporter maps these results to `include`, `exclude`, or `advance` for the backend's `list()`. Rule syntax and precedence are documented in [Sync Strategy Rules](../usage/settings#sync-strategy-rules).

After discovery, entries over the configured [maximum file size](../usage/settings#max-file-size) are removed. Probe folders that contain no synchronized descendant are pruned; those that do are kept under the reserved `none` strategy. The remaining stats are organized into per-strategy buckets: `Record<string, StatsMap>` for local and remote stats, and `Record<string, RecordStatsMap>` for records.

## Decider

Planning is strategy-driven. `decideTasks` walks the per-strategy mapping, looks up the registered decider for each strategy name, and fails with a `syncStrategyNotInstalled` error when a strategy has no decider. Each decider receives only its own bucket: `localStats`, `remoteStats`, `records`, and a `taskFactory`, and its tasks are concatenated into the run's task plan. The reserved `none` strategy has a built-in pholder decider that only creates missing ancestor folders, so that synchronized descendants below unsynchronized ancestors can be transferred on both sides.

The built-in strategies are registered by Bootstrap and are selectable in [Sync Strategy](../usage/settings#sync-strategy) rules:

**Bidirectional sync strategy**:

For files, it compares current stats with recorded local and remote UIDs. It creates upload, download, local removal, remote removal, record, or conflict tasks according to which side exists and changed. When both sides exist without a record, equal-size files only create a record; unequal-size files become conflicts. Missing entries on both sides produce record-removal tasks.

Folders produce directory creation, removal, or record tasks. A local/remote file-folder mismatch replaces the changed side when it can be determined; an unresolvable mismatch fails planning.

**Mirror local / Mirror remote sync strategy**:

These two deciders make one side authoritative. They copy authoritative files, create authoritative folders, remove entries present only on the other side, and replace file-folder mismatches. A matching record avoids a redundant file transfer. Unrecorded files with matching keys and sizes receive a record; other unrecorded files are copied from the authoritative side.

## Move Detection

Move detection runs after the decider unless the run disables it. It pairs a delete task with a create task on the same side when their recorded/current file UIDs match, then replaces the pair with `moveLocal` or `moveRemote`.

It repeatedly looks for folder delete/create pairs. A folder pair is converted only when every relevant child has a compatible move into one destination and keeps its basename. New files without recorded identity, incomplete child plans, and ambiguous destinations remain ordinary delete/create operations.

## Planning and Execution

`Sync.planSync` returns a `PlanningOutcome`: a task array when there are displayable tasks, `noop` when there are none, `cancelled` when cancellation was requested, or an `Error` when planning fails. Add-record and remove-record tasks are not displayable: the planner starts them immediately during planning and returns only the remaining tasks. The trigger wrapper then dispatches `planningCompleted` with `confirm`.

`Sync.executeTasks` sorts the planned tasks and runs them concurrently through the task middleware layers. It reports each task through internal `taskResult` events and resolves to `completed`, `cancelled`, or an `Error` carrying the failed task count. The trigger wrapper maps these internal events to the global `syncInitialized`, `planningProgress`, `executionStarted`, `executionProgress`, and `syncTerminated` events.

## Confirmations

A run asks for confirmation after planning and before execution when its trigger entry enables it. `manual` uses `confirm: true` when [Confirm Operations in Manual Sync](../usage/settings#confirm-operations-in-manual-sync) is enabled, and it also passes `openOverview: true`. `realtime`, `interval`, `focus`, and `startup` use `confirm: 'deletion'` when [Confirm Deletions During Auto-Sync](../usage/settings#confirm-deletions-during-auto-sync) is enabled; this gate opens only when the plan contains a `removeLocal` task.

The sync overview shows the pending operations for the run in a [file tree](./file-tree) confirmation list. The list contains every displayable task, not only the `removeLocal` tasks. Add-record and remove-record tasks are omitted because they already ran during planning. Confirm dispatches `tasksConfirmed` with the selected and deselected tasks; only selected tasks are executed and deselected tasks are skipped. Cancel dispatches `'cancelled'` and ends the run as `cancelled` without executing the plan.

The sync overview is the only confirmation UI. Manual sync opens it automatically. Automatic triggers with confirmation leave it closed unless the user opens it, and the status bar, ribbon, and mobile action icons show the awaiting confirmation state.

## Sync Overview

`SyncView` in `packages/plugin/src/modules/SyncView.ts` owns an Obsidian item view of type `sync-overview` in the right sidebar. Its Solid store keeps up to 100 runs keyed by run id, newest first. Each entry records the trigger name, start and end time, outcome, planned tasks, and per-task results.

The view follows run events: `syncStarted` creates the entry, `planningCompleted` and `executionStarted` store tasks, `executionProgress` replaces each task with its `TaskResult`, and `syncTerminated` sets the outcome and marks unfinished tasks as `cancelled`. While the newest run is active, its entry shows the current stage and the planning or execution progress bar. The status bar icon, ribbon icon, mobile header action, and the **Open sync overview** command open or reveal the view; a manual sync opens it automatically.

An entry in the `awaitingConfirmation` stage shows its tasks in the confirmation file tree, with select-all and confirm/cancel controls in the view header. Other entries show their tasks in a result tree with per-task state icons and error messages. The history is kept in memory and is not persisted across reloads.

## Conflict Resolver

Conflict tasks pass `key`, local and remote file stats, both file systems, and the record store to the selected resolver. Resolvers are registered by modules and selected by [Conflict Resolve Strategy](../usage/settings#conflict-resolve-strategy). Built-in strategies and their user-facing behavior are documented there.
