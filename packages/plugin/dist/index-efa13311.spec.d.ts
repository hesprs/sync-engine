import { App, DataWriteOptions, ListedFiles, PluginManifest, RequestUrlParam, Stat as Stat$1 } from "obsidian";
type General$1 = any;
export type Binary = Uint8Array<ArrayBuffer>;
export type MaybePromise<T> = Promise<T> | T;
export type TogglableValue<T = number> = {
  enabled: boolean;
  value: T;
};
export type StringKV = Record<string, string>;
export type FileStat = {
  isDir: false;
  key: string;
  mtime: number;
  size: number;
  uid: string;
  meta: () => MaybePromise<StringKV>;
};
export type FolderStat = {
  isDir: true;
  key: string;
  meta: () => MaybePromise<StringKV>;
};
export type Stat = FileStat | FolderStat;
export type RecordStat = {
  isDir: false;
  local: string;
  remote: string;
} | {
  isDir: true;
};
export type StatsMap = Map<string, Stat>;
export type RecordStatsMap = Map<string, RecordStat>;
export type GlobStrategy = {
  expr: string;
  strategy: string;
};
export type Progress<T = string> = {
  total: number;
  completed: number;
  current?: T;
};
/**
 * All keys use unified format:
 *
 * - Root: `/`
 * - File: `note.md`, `folder/note.md`
 * - Folder: `folder/`, `folder/nested/`
 */
export type RootFs = {
  getUid(): string;
  read(key: string, stat: FileStat): MaybePromise<Binary>;
  readStream(key: string, stat: FileStat): MaybePromise<ReadableStream<Binary>>;
  write(key: string, value: MaybePromise<Binary>, stat: FileStat): MaybePromise<string>;
  writeStream(key: string, value: MaybePromise<ReadableStream<Binary>>, stat: FileStat): MaybePromise<string>;
  delete(key: string): MaybePromise<void>;
  move(oldKey: string, newKey: string): MaybePromise<void>;
  mkdir(key: string, stat: FolderStat, recursive?: boolean): MaybePromise<void>;
  stat(key: string): MaybePromise<Stat>;
  exists(key: string): MaybePromise<boolean>;
  list(key: string, reporter: ListReporter): MaybePromise<Array<Stat>>;
};
export type ListOptions = 'include' | 'exclude' | 'advance';
export type ListReporter = (progress: Required<Progress>) => MaybePromise<ListOptions>;
export type WrappedFs = RootFs & {
  original: Fs;
};
export type Fs = WrappedFs | RootFs;
export type WriteAtom = {
  type: 'write';
  key: string;
  execute: () => MaybePromise<string>;
  resolve: (uid: string) => void;
  reject: (err: Error) => void;
};
export type DeleteAtom = {
  type: 'delete';
  key: string;
  execute: () => MaybePromise<void>;
  resolve: () => void;
  reject: (err: Error) => void;
};
export type MoveAtom = {
  type: 'move';
  oldKey: string;
  newKey: string;
  execute: () => MaybePromise<void>;
  resolve: () => void;
  reject: (err: Error) => void;
};
export type MkdirAtom = {
  type: 'mkdir';
  key: string;
  execute: () => MaybePromise<void>;
  resolve: () => void;
  reject: (err: Error) => void;
};
export type InputAtom = WriteAtom | DeleteAtom | MoveAtom | MkdirAtom;
export type CustomAtom = {
  type: 'custom';
  execute: () => MaybePromise<void>;
};
export type OutputAtom = InputAtom | CustomAtom;
export type OptimizerInput = {
  atoms: Array<InputAtom>;
  fs: Fs;
  executeAtom: (atom: OutputAtom) => Promise<void | string>;
};
export type OptimizerOutput = Array<OutputAtom>;
export type BatchOptimizer = (input: OptimizerInput) => OptimizerOutput;
type GetOperation = {
  type: 'get';
  key: string;
};
type GetResult<T> = {
  key: string;
  value: T | undefined;
};
type SetOperation<T> = {
  type: 'set';
  key: string;
  value: T;
};
type DeleteOperation = {
  type: 'delete';
  key: string;
};
export type StoreOperation<T> = GetOperation | SetOperation<T> | DeleteOperation;
export type StoreSync<T> = {
  size: () => number;
  get: (key: string) => T | undefined;
  set: (key: string, value: T) => void;
  delete: (key: string) => void;
  clear: () => void;
  keys: () => Array<string>;
  values: () => Array<T>;
  entries: () => Array<[string, T]>;
  has: (key: string) => boolean;
};
export type FnVar<T> = {
  (): T;
  (newValue: T): void;
};
type KeyToKeyNoIndex<T> = { [K in keyof T]: string extends K ? never : number extends K ? never : K; };
type ValuesOf<T> = T extends { [K in keyof T]: infer U; } ? U : never;
type KnownKeys<T> = ValuesOf<KeyToKeyNoIndex<T>>;
type Omit$1<T, K> = Pick<T, Exclude<keyof T, K>>;
interface DBSchema {
  [s: string]: DBSchemaValue;
}
interface IndexKeys {
  [s: string]: IDBValidKey;
}
interface DBSchemaValue {
  key: IDBValidKey;
  value: any;
  indexes?: IndexKeys;
}
/**
 * Extract known object store names from the DB schema type.
 *
 * @template DBTypes DB schema type, or unknown if the DB isn't typed.
 */
type StoreNames<DBTypes extends DBSchema | unknown> = DBTypes extends DBSchema ? KnownKeys<DBTypes> : string;
/**
 * Extract database value types from the DB schema type.
 *
 * @template DBTypes DB schema type, or unknown if the DB isn't typed.
 * @template StoreName Names of the object stores to get the types of.
 */
type StoreValue<DBTypes extends DBSchema | unknown, StoreName extends StoreNames<DBTypes>> = DBTypes extends DBSchema ? DBTypes[StoreName]['value'] : any;
/**
 * Extract database key types from the DB schema type.
 *
 * @template DBTypes DB schema type, or unknown if the DB isn't typed.
 * @template StoreName Names of the object stores to get the types of.
 */
type StoreKey<DBTypes extends DBSchema | unknown, StoreName extends StoreNames<DBTypes>> = DBTypes extends DBSchema ? DBTypes[StoreName]['key'] : IDBValidKey;
/**
 * Extract the names of indexes in certain object stores from the DB schema type.
 *
 * @template DBTypes DB schema type, or unknown if the DB isn't typed.
 * @template StoreName Names of the object stores to get the types of.
 */
type IndexNames<DBTypes extends DBSchema | unknown, StoreName extends StoreNames<DBTypes>> = DBTypes extends DBSchema ? keyof DBTypes[StoreName]['indexes'] & string : string;
/**
 * Extract the types of indexes in certain object stores from the DB schema type.
 *
 * @template DBTypes DB schema type, or unknown if the DB isn't typed.
 * @template StoreName Names of the object stores to get the types of.
 * @template IndexName Names of the indexes to get the types of.
 */
type IndexKey<DBTypes extends DBSchema | unknown, StoreName extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName>> = DBTypes extends DBSchema ? IndexName extends keyof DBTypes[StoreName]['indexes'] ? DBTypes[StoreName]['indexes'][IndexName] : IDBValidKey : IDBValidKey;
type CursorSource<DBTypes extends DBSchema | unknown, TxStores extends ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown, Mode extends IDBTransactionMode = 'readonly'> = IndexName extends IndexNames<DBTypes, StoreName> ? IDBPIndex<DBTypes, TxStores, StoreName, IndexName, Mode> : IDBPObjectStore<DBTypes, TxStores, StoreName, Mode>;
type CursorKey<DBTypes extends DBSchema | unknown, StoreName extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown> = IndexName extends IndexNames<DBTypes, StoreName> ? IndexKey<DBTypes, StoreName, IndexName> : StoreKey<DBTypes, StoreName>;
type IDBPDatabaseExtends = Omit$1<IDBDatabase, 'createObjectStore' | 'deleteObjectStore' | 'transaction' | 'objectStoreNames'>;
type DOMStringListSymbolIteratorType = DOMStringList extends {
  [Symbol.iterator](): infer R;
} ? R : IterableIterator<string>;
/**
 * A variation of DOMStringList with precise string types
 */
interface TypedDOMStringList<T extends string> extends DOMStringList {
  contains(string: T): boolean;
  item(index: number): T | null;
  [index: number]: T;
  /**
   * To resolve https://github.com/jakearchibald/idb/issues/327,
   * and for compatibility with TypeScript >= 5.6 with ArrayIterator.
   */
  [Symbol.iterator](): IterableIterator<string> extends DOMStringListSymbolIteratorType ? IterableIterator<T> : DOMStringListSymbolIteratorType & Iterator<T>;
}
interface IDBTransactionOptions {
  /**
   * The durability of the transaction.
   *
   * The default is "default". Using "relaxed" provides better performance, but with fewer
   * guarantees. Web applications are encouraged to use "relaxed" for ephemeral data such as caches
   * or quickly changing records, and "strict" in cases where reducing the risk of data loss
   * outweighs the impact to performance and power.
   */
  durability?: 'default' | 'strict' | 'relaxed';
}
interface IDBPDatabase<DBTypes extends DBSchema | unknown = unknown> extends IDBPDatabaseExtends {
  /**
   * The names of stores in the database.
   */
  readonly objectStoreNames: TypedDOMStringList<StoreNames<DBTypes>>;
  /**
   * Creates a new object store.
   *
   * Throws a "InvalidStateError" DOMException if not called within an upgrade transaction.
   */
  createObjectStore<Name extends StoreNames<DBTypes>>(name: Name, optionalParameters?: IDBObjectStoreParameters): IDBPObjectStore<DBTypes, ArrayLike<StoreNames<DBTypes>>, Name, 'versionchange'>;
  /**
   * Deletes the object store with the given name.
   *
   * Throws a "InvalidStateError" DOMException if not called within an upgrade transaction.
   */
  deleteObjectStore(name: StoreNames<DBTypes>): void;
  /**
   * Start a new transaction.
   *
   * @param storeNames The object store(s) this transaction needs.
   * @param mode
   * @param options
   */
  transaction<Name extends StoreNames<DBTypes>, Mode extends IDBTransactionMode = 'readonly'>(storeNames: Name, mode?: Mode, options?: IDBTransactionOptions): IDBPTransaction<DBTypes, [Name], Mode>;
  transaction<Names extends ArrayLike<StoreNames<DBTypes>>, Mode extends IDBTransactionMode = 'readonly'>(storeNames: Names, mode?: Mode, options?: IDBTransactionOptions): IDBPTransaction<DBTypes, Names, Mode>;
  /**
   * Add a value to a store.
   *
   * Rejects if an item of a given key already exists in the store.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param value
   * @param key
   */
  add<Name extends StoreNames<DBTypes>>(storeName: Name, value: StoreValue<DBTypes, Name>, key?: StoreKey<DBTypes, Name> | IDBKeyRange): Promise<StoreKey<DBTypes, Name>>;
  /**
   * Deletes all records in a store.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   */
  clear(name: StoreNames<DBTypes>): Promise<void>;
  /**
   * Retrieves the number of records matching the given query in a store.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param key
   */
  count<Name extends StoreNames<DBTypes>>(storeName: Name, key?: StoreKey<DBTypes, Name> | IDBKeyRange | null): Promise<number>;
  /**
   * Retrieves the number of records matching the given query in an index.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param indexName Name of the index within the store.
   * @param key
   */
  countFromIndex<Name extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, Name>>(storeName: Name, indexName: IndexName, key?: IndexKey<DBTypes, Name, IndexName> | IDBKeyRange | null): Promise<number>;
  /**
   * Deletes records in a store matching the given query.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param key
   */
  delete<Name extends StoreNames<DBTypes>>(storeName: Name, key: StoreKey<DBTypes, Name> | IDBKeyRange): Promise<void>;
  /**
   * Retrieves the value of the first record in a store matching the query.
   *
   * Resolves with undefined if no match is found.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param query
   */
  get<Name extends StoreNames<DBTypes>>(storeName: Name, query: StoreKey<DBTypes, Name> | IDBKeyRange): Promise<StoreValue<DBTypes, Name> | undefined>;
  /**
   * Retrieves the value of the first record in an index matching the query.
   *
   * Resolves with undefined if no match is found.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param indexName Name of the index within the store.
   * @param query
   */
  getFromIndex<Name extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, Name>>(storeName: Name, indexName: IndexName, query: IndexKey<DBTypes, Name, IndexName> | IDBKeyRange): Promise<StoreValue<DBTypes, Name> | undefined>;
  /**
   * Retrieves all values in a store that match the query.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param query
   * @param count Maximum number of values to return.
   */
  getAll<Name extends StoreNames<DBTypes>>(storeName: Name, query?: StoreKey<DBTypes, Name> | IDBKeyRange | null, count?: number): Promise<StoreValue<DBTypes, Name>[]>;
  /**
   * Retrieves all values in an index that match the query.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param indexName Name of the index within the store.
   * @param query
   * @param count Maximum number of values to return.
   */
  getAllFromIndex<Name extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, Name>>(storeName: Name, indexName: IndexName, query?: IndexKey<DBTypes, Name, IndexName> | IDBKeyRange | null, count?: number): Promise<StoreValue<DBTypes, Name>[]>;
  /**
   * Retrieves the keys of records in a store matching the query.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param query
   * @param count Maximum number of keys to return.
   */
  getAllKeys<Name extends StoreNames<DBTypes>>(storeName: Name, query?: StoreKey<DBTypes, Name> | IDBKeyRange | null, count?: number): Promise<StoreKey<DBTypes, Name>[]>;
  /**
   * Retrieves the keys of records in an index matching the query.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param indexName Name of the index within the store.
   * @param query
   * @param count Maximum number of keys to return.
   */
  getAllKeysFromIndex<Name extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, Name>>(storeName: Name, indexName: IndexName, query?: IndexKey<DBTypes, Name, IndexName> | IDBKeyRange | null, count?: number): Promise<StoreKey<DBTypes, Name>[]>;
  /**
   * Retrieves the key of the first record in a store that matches the query.
   *
   * Resolves with undefined if no match is found.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param query
   */
  getKey<Name extends StoreNames<DBTypes>>(storeName: Name, query: StoreKey<DBTypes, Name> | IDBKeyRange): Promise<StoreKey<DBTypes, Name> | undefined>;
  /**
   * Retrieves the key of the first record in an index that matches the query.
   *
   * Resolves with undefined if no match is found.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param indexName Name of the index within the store.
   * @param query
   */
  getKeyFromIndex<Name extends StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, Name>>(storeName: Name, indexName: IndexName, query: IndexKey<DBTypes, Name, IndexName> | IDBKeyRange): Promise<StoreKey<DBTypes, Name> | undefined>;
  /**
   * Put an item in the database.
   *
   * Replaces any item with the same key.
   *
   * This is a shortcut that creates a transaction for this single action. If you need to do more
   * than one action, create a transaction instead.
   *
   * @param storeName Name of the store.
   * @param value
   * @param key
   */
  put<Name extends StoreNames<DBTypes>>(storeName: Name, value: StoreValue<DBTypes, Name>, key?: StoreKey<DBTypes, Name> | IDBKeyRange): Promise<StoreKey<DBTypes, Name>>;
}
type IDBPTransactionExtends = Omit$1<IDBTransaction, 'db' | 'objectStore' | 'objectStoreNames'>;
interface IDBPTransaction<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, Mode extends IDBTransactionMode = 'readonly'> extends IDBPTransactionExtends {
  /**
   * The transaction's mode.
   */
  readonly mode: Mode;
  /**
   * The names of stores in scope for this transaction.
   */
  readonly objectStoreNames: TypedDOMStringList<TxStores[number]>;
  /**
   * The transaction's connection.
   */
  readonly db: IDBPDatabase<DBTypes>;
  /**
   * Promise for the completion of this transaction.
   */
  readonly done: Promise<void>;
  /**
   * The associated object store, if the transaction covers a single store, otherwise undefined.
   */
  readonly store: TxStores[1] extends undefined ? IDBPObjectStore<DBTypes, TxStores, TxStores[0], Mode> : undefined;
  /**
   * Returns an IDBObjectStore in the transaction's scope.
   */
  objectStore<StoreName extends TxStores[number]>(name: StoreName): IDBPObjectStore<DBTypes, TxStores, StoreName, Mode>;
}
type IDBPObjectStoreExtends = Omit$1<IDBObjectStore, 'transaction' | 'add' | 'clear' | 'count' | 'createIndex' | 'delete' | 'get' | 'getAll' | 'getAllKeys' | 'getKey' | 'index' | 'openCursor' | 'openKeyCursor' | 'put' | 'indexNames'>;
interface IDBPObjectStore<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, Mode extends IDBTransactionMode = 'readonly'> extends IDBPObjectStoreExtends {
  /**
   * The names of indexes in the store.
   */
  readonly indexNames: TypedDOMStringList<IndexNames<DBTypes, StoreName>>;
  /**
   * The associated transaction.
   */
  readonly transaction: IDBPTransaction<DBTypes, TxStores, Mode>;
  /**
   * Add a value to the store.
   *
   * Rejects if an item of a given key already exists in the store.
   */
  add: Mode extends 'readonly' ? undefined : (value: StoreValue<DBTypes, StoreName>, key?: StoreKey<DBTypes, StoreName> | IDBKeyRange) => Promise<StoreKey<DBTypes, StoreName>>;
  /**
   * Deletes all records in store.
   */
  clear: Mode extends 'readonly' ? undefined : () => Promise<void>;
  /**
   * Retrieves the number of records matching the given query.
   */
  count(key?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null): Promise<number>;
  /**
   * Creates a new index in store.
   *
   * Throws an "InvalidStateError" DOMException if not called within an upgrade transaction.
   */
  createIndex: Mode extends 'versionchange' ? <IndexName extends IndexNames<DBTypes, StoreName>>(name: IndexName, keyPath: string | string[], options?: IDBIndexParameters) => IDBPIndex<DBTypes, TxStores, StoreName, IndexName, Mode> : undefined;
  /**
   * Deletes records in store matching the given query.
   */
  delete: Mode extends 'readonly' ? undefined : (key: StoreKey<DBTypes, StoreName> | IDBKeyRange) => Promise<void>;
  /**
   * Retrieves the value of the first record matching the query.
   *
   * Resolves with undefined if no match is found.
   */
  get(query: StoreKey<DBTypes, StoreName> | IDBKeyRange): Promise<StoreValue<DBTypes, StoreName> | undefined>;
  /**
   * Retrieves all values that match the query.
   *
   * @param query
   * @param count Maximum number of values to return.
   */
  getAll(query?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null, count?: number): Promise<StoreValue<DBTypes, StoreName>[]>;
  /**
   * Retrieves the keys of records matching the query.
   *
   * @param query
   * @param count Maximum number of keys to return.
   */
  getAllKeys(query?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null, count?: number): Promise<StoreKey<DBTypes, StoreName>[]>;
  /**
   * Retrieves the key of the first record that matches the query.
   *
   * Resolves with undefined if no match is found.
   */
  getKey(query: StoreKey<DBTypes, StoreName> | IDBKeyRange): Promise<StoreKey<DBTypes, StoreName> | undefined>;
  /**
   * Get a query of a given name.
   */
  index<IndexName extends IndexNames<DBTypes, StoreName>>(name: IndexName): IDBPIndex<DBTypes, TxStores, StoreName, IndexName, Mode>;
  /**
   * Opens a cursor over the records matching the query.
   *
   * Resolves with null if no matches are found.
   *
   * @param query If null, all records match.
   * @param direction
   */
  openCursor(query?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null, direction?: IDBCursorDirection): Promise<IDBPCursorWithValue<DBTypes, TxStores, StoreName, unknown, Mode> | null>;
  /**
   * Opens a cursor over the keys matching the query.
   *
   * Resolves with null if no matches are found.
   *
   * @param query If null, all records match.
   * @param direction
   */
  openKeyCursor(query?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null, direction?: IDBCursorDirection): Promise<IDBPCursor<DBTypes, TxStores, StoreName, unknown, Mode> | null>;
  /**
   * Put an item in the store.
   *
   * Replaces any item with the same key.
   */
  put: Mode extends 'readonly' ? undefined : (value: StoreValue<DBTypes, StoreName>, key?: StoreKey<DBTypes, StoreName> | IDBKeyRange) => Promise<StoreKey<DBTypes, StoreName>>;
  /**
   * Iterate over the store.
   */
  [Symbol.asyncIterator](): AsyncIterableIterator<IDBPCursorWithValueIteratorValue<DBTypes, TxStores, StoreName, unknown, Mode>>;
  /**
   * Iterate over the records matching the query.
   *
   * @param query If null, all records match.
   * @param direction
   */
  iterate(query?: StoreKey<DBTypes, StoreName> | IDBKeyRange | null, direction?: IDBCursorDirection): AsyncIterableIterator<IDBPCursorWithValueIteratorValue<DBTypes, TxStores, StoreName, unknown, Mode>>;
}
type IDBPIndexExtends = Omit$1<IDBIndex, 'objectStore' | 'count' | 'get' | 'getAll' | 'getAllKeys' | 'getKey' | 'openCursor' | 'openKeyCursor'>;
interface IDBPIndex<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> = IndexNames<DBTypes, StoreName>, Mode extends IDBTransactionMode = 'readonly'> extends IDBPIndexExtends {
  /**
   * The IDBObjectStore the index belongs to.
   */
  readonly objectStore: IDBPObjectStore<DBTypes, TxStores, StoreName, Mode>;
  /**
   * Retrieves the number of records matching the given query.
   */
  count(key?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null): Promise<number>;
  /**
   * Retrieves the value of the first record matching the query.
   *
   * Resolves with undefined if no match is found.
   */
  get(query: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange): Promise<StoreValue<DBTypes, StoreName> | undefined>;
  /**
   * Retrieves all values that match the query.
   *
   * @param query
   * @param count Maximum number of values to return.
   */
  getAll(query?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null, count?: number): Promise<StoreValue<DBTypes, StoreName>[]>;
  /**
   * Retrieves the keys of records matching the query.
   *
   * @param query
   * @param count Maximum number of keys to return.
   */
  getAllKeys(query?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null, count?: number): Promise<StoreKey<DBTypes, StoreName>[]>;
  /**
   * Retrieves the key of the first record that matches the query.
   *
   * Resolves with undefined if no match is found.
   */
  getKey(query: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange): Promise<StoreKey<DBTypes, StoreName> | undefined>;
  /**
   * Opens a cursor over the records matching the query.
   *
   * Resolves with null if no matches are found.
   *
   * @param query If null, all records match.
   * @param direction
   */
  openCursor(query?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null, direction?: IDBCursorDirection): Promise<IDBPCursorWithValue<DBTypes, TxStores, StoreName, IndexName, Mode> | null>;
  /**
   * Opens a cursor over the keys matching the query.
   *
   * Resolves with null if no matches are found.
   *
   * @param query If null, all records match.
   * @param direction
   */
  openKeyCursor(query?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null, direction?: IDBCursorDirection): Promise<IDBPCursor<DBTypes, TxStores, StoreName, IndexName, Mode> | null>;
  /**
   * Iterate over the index.
   */
  [Symbol.asyncIterator](): AsyncIterableIterator<IDBPCursorWithValueIteratorValue<DBTypes, TxStores, StoreName, IndexName, Mode>>;
  /**
   * Iterate over the records matching the query.
   *
   * Resolves with null if no matches are found.
   *
   * @param query If null, all records match.
   * @param direction
   */
  iterate(query?: IndexKey<DBTypes, StoreName, IndexName> | IDBKeyRange | null, direction?: IDBCursorDirection): AsyncIterableIterator<IDBPCursorWithValueIteratorValue<DBTypes, TxStores, StoreName, IndexName, Mode>>;
}
type IDBPCursorExtends = Omit$1<IDBCursor, 'key' | 'primaryKey' | 'source' | 'advance' | 'continue' | 'continuePrimaryKey' | 'delete' | 'update'>;
interface IDBPCursor<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> extends IDBPCursorExtends {
  /**
   * The key of the current index or object store item.
   */
  readonly key: CursorKey<DBTypes, StoreName, IndexName>;
  /**
   * The key of the current object store item.
   */
  readonly primaryKey: StoreKey<DBTypes, StoreName>;
  /**
   * Returns the IDBObjectStore or IDBIndex the cursor was opened from.
   */
  readonly source: CursorSource<DBTypes, TxStores, StoreName, IndexName, Mode>;
  /**
   * Advances the cursor a given number of records.
   *
   * Resolves to null if no matching records remain.
   */
  advance<T>(this: T, count: number): Promise<T | null>;
  /**
   * Advance the cursor by one record (unless 'key' is provided).
   *
   * Resolves to null if no matching records remain.
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   */
  continue<T>(this: T, key?: CursorKey<DBTypes, StoreName, IndexName>): Promise<T | null>;
  /**
   * Advance the cursor by given keys.
   *
   * The operation is 'and' – both keys must be satisfied.
   *
   * Resolves to null if no matching records remain.
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   * @param primaryKey and where the object store has a key equal to or greater than this value.
   */
  continuePrimaryKey<T>(this: T, key: CursorKey<DBTypes, StoreName, IndexName>, primaryKey: StoreKey<DBTypes, StoreName>): Promise<T | null>;
  /**
   * Delete the current record.
   */
  delete: Mode extends 'readonly' ? undefined : () => Promise<void>;
  /**
   * Updated the current record.
   */
  update: Mode extends 'readonly' ? undefined : (value: StoreValue<DBTypes, StoreName>) => Promise<StoreKey<DBTypes, StoreName>>;
  /**
   * Iterate over the cursor.
   */
  [Symbol.asyncIterator](): AsyncIterableIterator<IDBPCursorIteratorValue<DBTypes, TxStores, StoreName, IndexName, Mode>>;
}
type IDBPCursorIteratorValueExtends<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> = Omit$1<IDBPCursor<DBTypes, TxStores, StoreName, IndexName, Mode>, 'advance' | 'continue' | 'continuePrimaryKey'>;
interface IDBPCursorIteratorValue<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> extends IDBPCursorIteratorValueExtends<DBTypes, TxStores, StoreName, IndexName, Mode> {
  /**
   * Advances the cursor a given number of records.
   */
  advance<T>(this: T, count: number): void;
  /**
   * Advance the cursor by one record (unless 'key' is provided).
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   */
  continue<T>(this: T, key?: CursorKey<DBTypes, StoreName, IndexName>): void;
  /**
   * Advance the cursor by given keys.
   *
   * The operation is 'and' – both keys must be satisfied.
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   * @param primaryKey and where the object store has a key equal to or greater than this value.
   */
  continuePrimaryKey<T>(this: T, key: CursorKey<DBTypes, StoreName, IndexName>, primaryKey: StoreKey<DBTypes, StoreName>): void;
}
interface IDBPCursorWithValue<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> extends IDBPCursor<DBTypes, TxStores, StoreName, IndexName, Mode> {
  /**
   * The value of the current item.
   */
  readonly value: StoreValue<DBTypes, StoreName>;
  /**
   * Iterate over the cursor.
   */
  [Symbol.asyncIterator](): AsyncIterableIterator<IDBPCursorWithValueIteratorValue<DBTypes, TxStores, StoreName, IndexName, Mode>>;
}
type IDBPCursorWithValueIteratorValueExtends<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> = Omit$1<IDBPCursorWithValue<DBTypes, TxStores, StoreName, IndexName, Mode>, 'advance' | 'continue' | 'continuePrimaryKey'>;
interface IDBPCursorWithValueIteratorValue<DBTypes extends DBSchema | unknown = unknown, TxStores extends ArrayLike<StoreNames<DBTypes>> = ArrayLike<StoreNames<DBTypes>>, StoreName extends StoreNames<DBTypes> = StoreNames<DBTypes>, IndexName extends IndexNames<DBTypes, StoreName> | unknown = unknown, Mode extends IDBTransactionMode = 'readonly'> extends IDBPCursorWithValueIteratorValueExtends<DBTypes, TxStores, StoreName, IndexName, Mode> {
  /**
   * Advances the cursor a given number of records.
   */
  advance<T>(this: T, count: number): void;
  /**
   * Advance the cursor by one record (unless 'key' is provided).
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   */
  continue<T>(this: T, key?: CursorKey<DBTypes, StoreName, IndexName>): void;
  /**
   * Advance the cursor by given keys.
   *
   * The operation is 'and' – both keys must be satisfied.
   *
   * @param key Advance to the index or object store with a key equal to or greater than this value.
   * @param primaryKey and where the object store has a key equal to or greater than this value.
   */
  continuePrimaryKey<T>(this: T, key: CursorKey<DBTypes, StoreName, IndexName>, primaryKey: StoreKey<DBTypes, StoreName>): void;
}
declare class IndexedDBStore<T> {
  private readonly run;
  private readonly storeName;
  constructor(run: <T>(operation: (db: IDBPDatabase) => Promise<T>) => Promise<T>, storeName: string);
  size(): Promise<number>;
  get(key: string): Promise<T | undefined>;
  has(key: string): Promise<boolean>;
  set(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<Array<string>>;
  values(): Promise<Array<T>>;
  entries(): Promise<Array<[string, T]>>;
  batch(operations: Array<StoreOperation<T>>): Promise<Array<GetResult<T>>>;
}
declare class IndexedDBDatabase<D extends Record<string, unknown> = Record<string, unknown>, M extends Record<string, unknown> = Record<string, unknown>> {
  readonly name: string;
  private idb;
  private readonly gate;
  constructor(name: string);
  private createConnection;
  private getConnection;
  private openDBUnlocked;
  private openDB;
  private withStore;
  getStore<K extends keyof D>(name: K): IndexedDBStore<D[K]>;
  getStoreNames(): Promise<Array<string>>;
  deleteStore(name: string): Promise<void>;
  clearStores(): Promise<void>;
  getMeta<T extends keyof M>(key: T): Promise<M[T] | undefined>;
  setMeta<T extends keyof M>(key: T, value: M[T]): Promise<void>;
  dispose(): Promise<void>;
}
declare class MemoryDBStore<T> {
  private readonly map;
  size(): number;
  get(key: string): T | undefined;
  set(key: string, value: T): void;
  delete(key: string): void;
  clear(): void;
  keys(): Array<string>;
  has(key: string): boolean;
  values(): Array<T>;
  entries(): Array<[string, T]>;
}
declare class MemoryDBDatabase<D extends Record<string, unknown> = Record<string, unknown>, M extends Record<string, unknown> = Record<string, unknown>> {
  private readonly stores;
  private readonly meta;
  getStore<K extends keyof D>(name: K): MemoryDBStore<D[K]>;
  getStoreNames(): Array<string>;
  deleteStore(name: string): void;
  clearStores(): void;
  getMeta<T extends keyof M>(key: T): M[T] | undefined;
  setMeta<T extends keyof M>(key: T, value: M[T]): void;
}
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
export type MergeSingleKey<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>> = MergeValues<ExtractKeyEach<InstanceEach<M>, K>>;
type MergePair<A, B> = [A] extends [never] ? B : [B] extends [never] ? A : ShallowMerge<A, B>;
type MergeValues<T extends ReadonlyArray<unknown>> = T extends readonly [infer First, ...infer Rest] ? [First] extends [never] ? MergeValues<Rest> : Rest extends ReadonlyArray<unknown> ? Rest['length'] extends 0 ? First : MergePair<First, MergeValues<Rest>> : never : never;
type MergeResult<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>, Pr extends object, Po extends object> = MergeObjects<[Pr, ...PickEach<InstanceEach<M>, K>, Po]>;
export type Context<M extends GeneralModuleInput, K extends Keys<InstanceEach<M>[number]>, Pr extends object = {}, Po extends object = {}> = MergeResult<M, K, Pr, Po> & {
  __modules__: WeakMap<M[number], InstanceEach<M>[number]>;
  __getModule__: <C extends new (ctx: General) => InstanceEach<M>[number]>(ctor: C) => InstanceType<C>;
  __addModule__: <N extends ModuleConstructor<Context<[...M, N], K, Pr, Po>>>(newModule: N) => Context<[...M, N], K, Pr, Po>;
  __assign__: (obj: Partial<MergeResult<M, K, Pr, Po>>) => Context<M, K, Pr, Po>;
};
declare const ROOT_KEY = "root";
type RootKey = typeof ROOT_KEY;
type RefMatchingFunc<T> = (newValue: T, oldValue: T) => unknown;
export type Ref<T> = {
  (): T;
  (newValue: T): void;
  subscribe: (func: RefMatchingFunc<T>, options?: {
    immediate?: boolean;
  }) => () => void;
  unsubscribe: (func: RefMatchingFunc<T>) => void;
  clear: () => void;
};
type HookMatchingFunc<Args extends GeneralArray> = (...args: Args) => unknown;
type GeneralArray = ReadonlyArray<unknown>;
export type Hook<Args extends GeneralArray = []> = {
  (...args: Args): void;
  subscribe: (callback: HookMatchingFunc<Args>) => () => void;
  unsubscribe: (callback: HookMatchingFunc<Args>) => void;
  clear: () => void;
};
export type Computed<T> = {
  (): T;
  subscribe: (func: RefMatchingFunc<T>, options?: {
    immediate?: boolean;
  }) => () => void;
  unsubscribe: (func: RefMatchingFunc<T>) => void;
  dispose: () => void;
  clear: () => void;
};
export declare const OS: {
  'Android Tablet': boolean;
  iPadOS: boolean;
  Android: boolean;
  iOS: boolean;
  Linux: boolean;
  macOS: boolean;
  Windows: boolean;
};
export type RequestParam = Omit<RequestUrlParam, 'body' | 'url'> & {
  body?: string | Binary;
  ignoreCancellation?: boolean;
};
export type RequestResponse = {
  text: () => string;
  bytes: () => Binary;
  json: <T extends object = object>() => T;
  headers: StringKV;
  status: number;
};
export type Request = (url: string, params?: RequestParam) => Promise<RequestResponse>;
export declare function request(url: string, params?: RequestParam): Promise<RequestResponse>;
type VaultRequestParam = ({
  method: 'GET';
} | {
  method: 'GET_STREAM';
  size: number;
} | ({
  method: 'PUT';
  value: Binary;
} & DataWriteOptions) | ({
  method: 'APPEND';
  value: Binary;
} & DataWriteOptions) | {
  method: 'DELETE';
  trash?: TrashOption;
} | {
  method: 'MOVE';
  destination: string;
} | {
  method: 'MKDIR';
} | {
  method: 'EXISTS';
} | {
  method: 'STAT';
  cached?: boolean;
} | {
  method: 'LIST';
  cached?: boolean;
}) & {
  ignoreCancellation?: boolean;
};
type VaultRequestResponseMap = {
  GET: Binary;
  GET_STREAM: ReadableStream<Binary>;
  PUT: void;
  APPEND: void;
  DELETE: void;
  MOVE: void;
  MKDIR: void;
  EXISTS: boolean;
  STAT: Stat$1;
  LIST: ListedFiles;
};
export type VaultRequest = <T extends VaultRequestParam = {
  method: 'GET';
}>(key: string, params?: T) => Promise<VaultRequestResponseMap[T['method']]>;
type TrashOption = 'local' | 'system' | 'permanent';
declare function createVaultRequest(app: App): VaultRequest;
declare class VaultFs implements RootFs {
  private readonly request;
  private readonly name;
  constructor(request: VaultRequest, name: string);
  getUid(): string;
  read(key: string): Promise<Binary>;
  readStream(key: string, { size }: FileStat): Promise<ReadableStream<Binary>>;
  write(key: string, value: MaybePromise<Binary>, stat: FileStat): Promise<string>;
  writeStream(key: string, value: MaybePromise<ReadableStream<Binary>>, stat: FileStat): Promise<string>;
  delete(key: string): Promise<void>;
  move(oldKey: string, newKey: string): Promise<void>;
  mkdir(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  list(key: string, reporter: ListReporter): Promise<Array<Stat>>;
  stat(key: string): Promise<Stat>;
  removeIfExist(key: string): Promise<void | undefined>;
}
type CreateRangeReadStreamOptions = {
  size: number;
  chunkSize: number;
  concurrency: number;
  requestRange: (start: number, endInclusive: number) => Promise<Binary>;
  finalize?: () => Promise<void> | void;
};
declare function createRangeReadStream({ size, chunkSize, concurrency, requestRange, finalize }: CreateRangeReadStreamOptions): ReadableStream<Binary>;
declare class CreateLocalDir extends BaseTask<WithRemoteFolderStat> {
  exec(): Promise<void>;
  readonly name = "createLocalDir";
}
declare class CreateRemoteDir extends BaseTask<WithLocalFolderStat> {
  exec(): Promise<void>;
  readonly name = "createRemoteDir";
}
declare class Download extends BaseTask<WithRemoteFileStat> {
  exec(): Promise<void>;
  readonly name = "download";
}
export type RecordStore = StoreSync<RecordStat>;
declare class Storage {
  private readonly ctx;
  private readonly memoryDB;
  private readonly indexedDB;
  private readonly memoryRecordStore;
  private wrappedStore?;
  readonly root: {
    clearRecordStores: () => Promise<void>;
    deleteRecordStore: (namespace?: string) => MaybePromise<void>;
    getRecordStore: <N extends string | undefined>(namespace?: N) => Promise<N extends string ? RecordStore : RecordStore | Error>;
    indexedDB: IndexedDBDatabase<General$1, General$1>;
    memoryDB: MemoryDBDatabase<General$1, General$1>;
    recordStoreExists: (namespace?: string) => MaybePromise<boolean>;
  };
  constructor(ctx: {
    getNamespace: () => string | Error;
    manifest: PluginManifest;
  });
  private readonly getRecordStore;
  private readonly deleteRecordStore;
  private readonly clearRecordStores;
  private readonly recordStoreExists;
  readonly dispose: () => void;
}
declare class MoveLocal extends BaseTask<WithOldKey> {
  exec(): Promise<void>;
  readonly name = "moveLocal";
}
declare class MoveRemote extends BaseTask<WithOldKey> {
  exec(): Promise<void>;
  readonly name = "moveRemote";
}
declare class RemoveLocal extends BaseTask<WithLocalStat> {
  exec(): Promise<void>;
  readonly name = "removeLocal";
}
declare class RemoveRecord extends BaseTask {
  exec(): void;
  readonly name = "removeRecord";
}
declare class RemoveRemote extends BaseTask<WithRemoteStat> {
  exec(): Promise<void>;
  readonly name = "removeRemote";
}
declare class ResolveConflict extends BaseTask<WithBothFileStats & {
  resolver: ConflictResolver;
}> {
  exec: () => MaybePromise<void>;
  readonly name = "resolveConflict";
}
declare class Upload extends BaseTask<WithLocalFileStat> {
  exec(): Promise<void>;
  readonly name = "upload";
}
type BaseTaskOptions = {
  localFs: Fs;
  remoteFs: Fs;
  record: RecordStore;
};
type GenericOptions = {
  key: string;
  local?: Stat;
  remote?: Stat;
};
type WithRemoteFileStat = {
  remote: FileStat;
} & GenericOptions;
type WithLocalFileStat = {
  local: FileStat;
} & GenericOptions;
type WithRemoteFolderStat = {
  remote: FolderStat;
} & GenericOptions;
type WithLocalFolderStat = {
  local: FolderStat;
} & GenericOptions;
type WithLocalStat = {
  local: Stat;
} & GenericOptions;
type WithRemoteStat = {
  remote: Stat;
} & GenericOptions;
type WithBothStats = {
  local: Stat;
  remote: Stat;
} & GenericOptions;
type WithBothFileStats = {
  local: FileStat;
  remote: FileStat;
} & GenericOptions;
type WithOldKey = {
  oldKey: string;
} & GenericOptions;
type TaskOptionsMap = {
  download: WithRemoteFileStat;
  upload: WithLocalFileStat;
  resolveConflict: WithBothFileStats;
  removeLocal: WithLocalStat;
  removeRemote: WithRemoteStat;
  createLocalDir: WithRemoteFolderStat;
  createRemoteDir: WithLocalFolderStat;
  removeRecord: GenericOptions;
  addRecord: WithBothStats;
  moveLocal: WithOldKey;
  moveRemote: WithOldKey;
};
export type TaskNames = 'addRecord' | 'removeRecord' | 'createLocalDir' | 'createRemoteDir' | 'download' | 'resolveConflict' | 'removeLocal' | 'removeRemote' | 'upload' | 'moveLocal' | 'moveRemote';
export type Task = CreateLocalDir | CreateRemoteDir | Download | Upload | RemoveLocal | RemoveRemote | RemoveRecord | AddRecord | ResolveConflict | MoveLocal | MoveRemote;
export type ConflictResolverPayload = {
  local: FileStat;
  remote: FileStat;
  key: string;
  localFs: Fs;
  remoteFs: Fs;
  record: RecordStore;
};
export type ConflictResolver = (payload: ConflictResolverPayload) => MaybePromise<void>;
export declare abstract class BaseTask<T extends GenericOptions = GenericOptions> {
  readonly options: BaseTaskOptions & T;
  constructor(options: BaseTaskOptions & T);
  readonly remoteFs: Fs;
  readonly localFs: Fs;
  readonly record: RecordStore;
  readonly key: string;
  readonly local: T['local'];
  readonly remote: T['remote'];
  abstract exec(): MaybePromise<void>;
  abstract readonly name: TaskNames;
}
declare class AddRecord extends BaseTask<WithBothStats> {
  exec(): void;
  readonly name = "addRecord";
}
export type TaskInfo = {
  name: TaskNames;
  key: string;
  isDir: boolean;
};
export type FailedTaskResult = TaskInfo & {
  error: Error;
  type: 'failed';
};
export type SucceededTaskResult = TaskInfo & {
  type: 'succeeded';
};
export type CancelledTaskResult = TaskInfo & {
  type: 'cancelled';
};
export type TaskResult = SucceededTaskResult | FailedTaskResult | CancelledTaskResult;
declare const taskMap: {
  readonly addRecord: typeof AddRecord;
  readonly createLocalDir: typeof CreateLocalDir;
  readonly createRemoteDir: typeof CreateRemoteDir;
  readonly download: typeof Download;
  readonly moveLocal: typeof MoveLocal;
  readonly moveRemote: typeof MoveRemote;
  readonly removeLocal: typeof RemoveLocal;
  readonly removeRecord: typeof RemoveRecord;
  readonly removeRemote: typeof RemoveRemote;
  readonly resolveConflict: typeof ResolveConflict;
  readonly upload: typeof Upload;
};
export type TaskFactory = <N extends TaskNames>(name: N, options: TaskOptionsMap[N]) => InstanceType<(typeof taskMap)[N]>;
export type Decider = (input: DeciderInput) => Array<Task>;
export type DeciderInput = {
  localStats: StatsMap;
  remoteStats: StatsMap;
  records: RecordStatsMap;
  taskFactory: TaskFactory;
};
export { AddRecord, CreateLocalDir, CreateRemoteDir, Download, General$1 as General, type IndexedDBDatabase, type IndexedDBStore, type MemoryDBDatabase, type MemoryDBStore, MoveLocal, MoveRemote, RemoveLocal, RemoveRecord, RemoveRemote, ResolveConflict, Storage, Upload, VaultFs, createRangeReadStream, createVaultRequest };