# Registration

`Context` provides `register*` methods for modules to contribute capabilities. Every method returns a cleanup callback except `registerEvent` (hands Obsidian `EventRef` to plugin cleanup) and `registerI18n` (returns `void`). Store cleanup callbacks and invoke them from `dispose`.

```ts
export default class MyModule {
  private readonly cleanup: Array<() => void> = [];
  constructor(private readonly ctx: Context) {}

  start(): void {
    this.cleanup.push(this.ctx.registerRemoteFsWrapper(/* ... */));
    this.ctx.registerI18n('en', { hello: 'Hello' });
  }

  dispose(): void {
    this.cleanup.splice(0).forEach((fn) => fn());
  }
}
```

## Filesystem Wrappers

Register middleware that wraps the local or remote filesystem. See [file system: wrapper chain](./file-system#wrapper-chain) for implementation guidance.

```ts
type FsWrapperEntry = { priority: number; apply: (fs: Fs) => Fs | undefined };
```

```ts
ctx.registerLocalFsWrapper(entry: FsWrapperEntry): () => boolean;
ctx.registerRemoteFsWrapper(entry: FsWrapperEntry): () => boolean;
```

Returning `undefined` from `apply` declines the entry.

## Backends

Register a remote backend implementation. See [file system: RootFs](./file-system#rootfs) for the contract.

```ts
type RemoteFsEntry = {
  prettyName: () => string;
  instantiate: (request: Request) => RootFs;
  checkConnection: (request: Request) => MaybePromise<void | Error>;
};
```

`checkConnection` resolves `undefined` on success, or an `Error` carrying the failure reason.

```ts
ctx.registerRemoteFs(id: string, entry: RemoteFsEntry): () => boolean;
```

## Batch Optimizers

Register local or remote batch optimizers. See [file system: batch optimization](./file-system#batch-optimization) for atom behavior.

```ts
type OptimizerEntry = {
  priority: number;
  apply: (input: OptimizerInput) => OptimizerOutput | undefined;
};
```

```ts
ctx.registerLocalOptimizer(entry: OptimizerEntry): () => boolean;
ctx.registerRemoteOptimizer(entry: OptimizerEntry): () => boolean;
```

## Request Middleware

Register remote or local request middleware. See [request middleware](./request#middleware) for the two separate systems.

```ts
type RemoteRequestMiddlewareEntry = {
  priority: number;
  apply: (request: Request) => Request | undefined;
};
type LocalRequestMiddlewareEntry = {
  priority: number;
  apply: (request: VaultRequest) => VaultRequest | undefined;
};
```

```ts
ctx.registerRemoteRequestMiddleware(entry: RemoteRequestMiddlewareEntry): () => boolean;
ctx.registerLocalRequestMiddleware(entry: LocalRequestMiddlewareEntry): () => boolean;
```

## Sync Trigger

Register an entry that runs a sync for a trigger name. See [sync: sync trigger](./sync#sync-trigger).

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

## Decider

Register a sync decision strategy. Stats are bucketed by the registered ID during planning, so each ID doubles as a selectable strategy in [Sync Strategy](../usage/settings#sync-strategy) rules. See [sync: decider](./sync#decider).

```ts
type DeciderEntry = { decider: Decider; prettyName?: () => string };
```

```ts
ctx.registerDecider(id: string, entry: DeciderEntry): () => boolean;
```

## Conflict Resolver

Register a conflict resolution strategy. See [sync: conflict resolver](./sync#conflict-resolver).

```ts
type ConflictResolverEntry = { prettyName: () => string; resolver: ConflictResolver };
```

```ts
ctx.registerConflictResolver(id: string, entry: ConflictResolverEntry): () => boolean;
```

## Settings and UI

Register nested setting definitions, translations, and migration-aware controls as described in [Settings and UI](./settings-and-ui).

## CSS

```ts
ctx.registerCss(css: string): () => void;
```

Injects CSS into the document. Returns a callback that removes the injected style element.

## Global Lock

Register a boolean `Ref` that marks the engine as busy while it is true. `isBusy` is true while any registered lock is true. Scheduler registers its `isSyncing` reference and Extensibility registers its `isUpdating` reference.

```ts
ctx.registerGlobalLock(locker: Ref<boolean>): () => void;
```

`requestUnlock(locker, fn)` waits until `isBusy` is false, sets `locker` to true, calls `fn`, and sets it back to false when `fn` finishes or throws.

```ts
ctx.requestUnlock(locker: Ref<boolean>, fn: () => MaybePromise<unknown>): Promise<void>;
```

## Events

Pass Obsidian event references for automatic plugin cleanup. See [events](./events).

```ts
ctx.registerEvent(ref: EventRef): void;
```
