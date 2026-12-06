import { deleteMemoryDB, openIndexedDB, openMemoryDB, wrapIndexedDBStore } from 'uni-kv';
import type { General, MaybePromise, RecordStat } from '@/types';
import type { PluginManifest } from 'obsidian';
import type { IndexedDBDatabase, MemoryDBDatabase, StoreSync } from 'uni-kv';

export type IndexedDBSchema = Record<string, RecordStat>;
export type MemoryDBSchema = { memoryRecordStore: RecordStat };
export type RecordStore = StoreSync<RecordStat>;

export const SYNC_STATE_STORE_NAME = 'sync-state';

export default class Storage {
	private readonly memoryDB;
	private readonly indexedDB;
	private readonly memoryRecordStore;
	private wrappedStore?: { store: RecordStore; ns: string };
	readonly root;

	constructor(
		private readonly ctx: { getNamespace: () => string | Error; manifest: PluginManifest },
	) {
		const { id } = ctx.manifest;
		this.memoryDB = openMemoryDB<MemoryDBSchema>(id);
		this.indexedDB = openIndexedDB<IndexedDBSchema>(id);
		this.memoryRecordStore = this.memoryDB.getStore('memoryRecordStore');
		this.root = {
			clearRecordStores: this.clearRecordStores,
			deleteRecordStore: this.deleteRecordStore,
			getRecordStore: this.getRecordStore,
			indexedDB: this.indexedDB as IndexedDBDatabase<General, General>,
			memoryDB: this.memoryDB as MemoryDBDatabase<General, General>,
			recordStoreExists: this.recordStoreExists,
		};
	}

	private readonly getRecordStore = async <N extends string | undefined>(
		namespace?: N,
	): Promise<N extends string ? RecordStore : RecordStore | Error> => {
		const ns = namespace ?? this.ctx.getNamespace();
		if (ns instanceof Error) return ns as never;
		if (ns === this.wrappedStore?.ns) return this.wrappedStore.store;
		const store = await wrapIndexedDBStore(
			this.indexedDB.getStore(ns),
			this.memoryRecordStore,
			100,
		);
		this.wrappedStore = { ns, store };
		return store;
	};

	private readonly deleteRecordStore = (namespace?: string): MaybePromise<void> => {
		const ns = namespace ?? this.ctx.getNamespace();
		if (ns instanceof Error) return;
		if (ns === this.wrappedStore?.ns) this.wrappedStore = undefined;
		return this.indexedDB.deleteStore(ns);
	};

	private readonly clearRecordStores = () => {
		this.wrappedStore = undefined;
		return this.indexedDB.clearStores();
	};

	private readonly recordStoreExists = (namespace?: string): MaybePromise<boolean> => {
		const ns = namespace ?? this.ctx.getNamespace();
		if (ns instanceof Error) return false;
		return this.indexedDB.getStoreNames().then((names) => names.includes(ns));
	};

	readonly dispose = () => {
		deleteMemoryDB(this.ctx.manifest.id);
		void this.indexedDB.dispose();
	};
}
