# Storage

Sync Engine provides two database access points on `Context`: an async IndexedDB database and a synchronous in-memory database. Both are backed by Uni-KV.

## Databases

```ts
// Async IndexedDB database
ctx.indexedDB: IndexedDBDatabase<General, General>;

// Synchronous in-memory database
ctx.memoryDB: MemoryDBDatabase<General, General>;
```

Existing stores include `localContext20000`, `remoteContext10000`, `remoteContext20000` (all storing `Stat` values). These are used internally by the Context wrapper for stat caching.

## Uni-KV API

SDK re-exports generic Uni-KV types:

```ts
type IndexedDBStore<T>;        // asynchronous IndexedDB store
type IndexedDBDatabase<D, M>;  // async database of stores and metadata
type MemoryDBStore<T>;         // synchronous in-memory store
type MemoryDBDatabase<D, M>;   // sync database of stores and metadata
type StoreSync<T>;             // synchronous store interface
type StoreOperation<T>    // IndexedDBStore.batch() payload type
```

Stores expose `get`, `set`, `delete`, `has`, `clear`, `keys`, `values`, and `entries`; `IndexedDBStore` also exposes `batch`. Databases expose `getStore`, `getStoreNames`, `deleteStore`, `clearStores`, `getMeta`, and `setMeta`; only `IndexedDBDatabase` has `dispose`.

## `RecordStore`

```ts
type RecordStore = StoreSync<RecordStat>;
```

Persists synchronization record entries. `getRecordStore()` selects the current local/remote filesystem namespace and resolves to the store, or to an `Error` when no backend is set.

```ts
const records = await ctx.getRecordStore();

records.set('note.md', { isDir: false, local: 'local-uid', remote: 'remote-uid' });

const record = records.get('note.md');
```

### Context Record Store Methods

| Method              | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `getRecordStore`    | Resolves to the current or named `RecordStore`.     |
| `deleteRecordStore` | Deletes current or named record store.              |
| `clearRecordStores` | Clears every record store.                          |
| `recordStoreExists` | Tests whether current or named record store exists. |
