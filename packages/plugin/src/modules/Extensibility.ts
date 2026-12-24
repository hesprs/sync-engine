// oxlint-disable max-lines import/no-namespace
import { importCode } from '$/e2e-utils.spec';
import { solidifyStore } from '@/components/utils';
import * as runtime from '@/sdk/runtime';
import { request } from '@/utils/native';
import { decodeBase64, toBinary } from '@repo/shared/binary';
import { fnv1a, sha256Text } from '@repo/shared/crypto';
import { describeError, toError } from '@repo/shared/error';
import { parseUrl } from '@repo/shared/path';
import obsidian, { Notice } from 'obsidian';
import { ref } from 'synthkernel';
import { wrapIndexedDBStore, wrapMetaEntry } from 'uni-kv';
import { compare } from 'verkit';
import type { Dispatch, On } from './EventBus';
import type { Snippet, Translate } from './I18n';
import type { Context, Events, Translations } from '@';
import type { General, MaybePromise, StringKV } from '@/types';
import type { App, ListedFiles, PluginManifest } from 'obsidian';
import type { Ref } from 'synthkernel';
import type { FnVar, IndexedDBDatabase, MemoryDBDatabase, StoreSync } from 'uni-kv';

export type ModuleInstance = {
	moduleSettings?: Record<string, unknown>;
	loadSettings?: (settings: Record<string, unknown>) => void;
	dispose?: () => void;
	start?: () => MaybePromise<void>;
};
export type ModuleCtor = new (ctx: object) => ModuleInstance;
type GeneralCtor = new (...args: ReadonlyArray<General>) => General;

export type ModuleMeta = {
	id: string;
	name: string;
	version: string;
	description: string;
	main: string; // Download link
	icon?: string;
	minPluginVersion?: string;
	readme?: string;
	integrity: string;
};
export type ModuleSourceConfig = { url: string; publicKey: string };
export type AugmentedModuleMeta = ModuleMeta & { enabled: boolean; source: string; icon: string };
export type ModuleSource = { signature: string; modules: Array<ModuleMeta> };

const AUTO_UPDATE_DELAY = 10_000;
export const MODULE_EXTENSION = '.js';
export const OFFICIAL_SOURCES = [
	'https://sync.consensia.cc/modules.json',
	'https://raw.githubusercontent.com/hesprs/sync-engine/refs/heads/gh-pages/modules-alternative.json',
];
export const OFFICIAL_SOURCE_PUBLIC_KEY =
	'BCnbhtMynteYyeLQDE1jSP7sO6tS/nZ7DQjZZMZ0nTVSrDqZ10BQcw/9FH+1HjC8wue3ff6i2GNnvegxjLVa/Aw=';

export default class Extensibility {
	private readonly moduleDir;
	private readonly isUpdating = ref(false);
	private readonly sourceCache: Dict<ModuleSource> = {}; // URL -> content
	private readonly loadedModules = new Map<string, ModuleCtor>(); // Name -> ctor
	private readonly modules!: StoreSync<AugmentedModuleMeta>;
	private readonly solidifiedModules!: Record<string, AugmentedModuleMeta>;
	private readonly moduleSources!: FnVar<Array<ModuleSourceConfig>>;
	private readonly cleanupCallbacks: Array<() => void> = [];

	declare readonly settings: {
		moduleAutoUpdate: boolean;
		modules: Record<string, Record<string, unknown>>;
	};
	declare readonly i18n: {
		failedToLoadModule: Snippet<string>;
		failedToDownloadModule: Snippet<string>;
		failedToFetchSource: Snippet<string>;
		discoveredModules: Snippet<{ module: number; source: number }>;
		integrityCheckFailed: string;
	};
	declare readonly events: { moduleLoaded: AugmentedModuleMeta; moduleUnloaded: string };

	constructor(
		private readonly ctx: {
			app: App;
			__addModule__: Context['__addModule__'];
			__getModule__: Context['__getModule__'];
			dispatch: Dispatch<Events>;
			translate: Translate<Translations>;
			allModules: Set<General>;
			requestUnlock: (locker: Ref<boolean>, fn: () => MaybePromise<unknown>) => Promise<void>;
			saveSettings: () => Promise<void>;
			indexedDB: IndexedDBDatabase<
				Record<string, AugmentedModuleMeta>,
				Record<string, Array<ModuleSourceConfig>>
			>;
			memoryDB: MemoryDBDatabase<{ memoryModuleStore: AugmentedModuleMeta }>;
			manifest: PluginManifest;
			disposed: boolean;
			on: On<Events>;
			registerGlobalLock: (locker: Ref<boolean>) => () => void;
		},
	) {
		this.moduleDir = `${ctx.manifest.dir}/modules`;
		window.syncEngineApiBridge = obsidian;
		window.syncEngineRuntimeExports = runtime;
	}

	readonly start = async () => {
		const { indexedDB, memoryDB, app, on, __getModule__, registerGlobalLock } = this.ctx;
		const { adapter } = app.vault;
		const vaultNs = fnv1a(app.vault.getName());
		const [[modules, solidifiedModules], moduleSources, { files, folders }] = await Promise.all(
			[
				wrapIndexedDBStore(
					indexedDB.getStore(`modules-${vaultNs}`),
					memoryDB.getStore('memoryModuleStore'),
				).then(solidifyStore),
				wrapMetaEntry(indexedDB, `module-sources-${vaultNs}`, [
					{ publicKey: OFFICIAL_SOURCE_PUBLIC_KEY, url: OFFICIAL_SOURCES[0] },
				]),
				adapter.list(this.moduleDir).catch((): ListedFiles => {
					void adapter.exists(this.moduleDir).then((exists) => {
						if (!exists) void adapter.mkdir(this.moduleDir);
					});
					return { files: [], folders: [] };
				}),
			],
		);
		Object.assign(this.root, { moduleSources, modules, solidifiedModules });
		Object.assign(this, { moduleSources, modules, solidifiedModules });
		const { factory, execute } = this.createOperationFactory();
		folders.forEach((path) => factory.rmdir(path));
		const foundModules = new Set<string>();
		files.forEach((path) => {
			if (path.endsWith(MODULE_EXTENSION)) foundModules.add(this.parseModulePath(path));
			else factory.delete(path);
		});
		for (const id of new Set([...foundModules, ...modules.keys()]))
			if (!foundModules.has(id)) modules.delete(id);
			else if (!modules.has(id)) factory.install(this.getModulePath(id), { id });
		void execute();
		this.cleanupCallbacks.push(
			on('settingsLoaded', () =>
				this.loadedModules.forEach((ctor, id) =>
					this.wireModuleSettings(id, __getModule__(ctor as never)),
				),
			),
			registerGlobalLock(this.isUpdating),
		);
		if (!this.settings.moduleAutoUpdate || !modules.size()) return;
		this.cleanupCallbacks.push(
			on('pluginInitialized', ({ isUpdated }) => {
				if (isUpdated) return;
				const timeout = window.setTimeout(
					() => void this.updateModules(),
					AUTO_UPDATE_DELAY,
				);
				this.cleanupCallbacks.push(() => window.clearTimeout(timeout));
			}),
		);
	};

	private readonly createOperationFactory = () => {
		const operations: Array<() => Promise<void>> = [];
		const execute = () => Promise.all(operations.splice(0).map((op) => op()));
		const { adapter } = this.ctx.app.vault;
		const factory = {
			delete: (path: string) => operations.push(() => adapter.remove(path)),
			download: (meta: AugmentedModuleMeta, allowLoad: boolean) =>
				operations.push(() => this.downloadModule(meta, { allowLoad, waitIdle: false })),
			install: (path: string, initial?: Partial<AugmentedModuleMeta>) =>
				operations.push(async () => {
					await adapter
						.read(path)
						.then((file) => this.installModuleFromCode(file, initial));
				}),
			rmdir: (path: string) => operations.push(() => adapter.rmdir(path, true)),
		};
		return { execute, factory, operations };
	};

	private readonly loadAllModules = () =>
		Promise.all(
			this.modules
				.values()
				.filter(({ enabled }) => enabled)
				.map((meta) => this.loadModule(meta).catch(() => this.disableModule(meta.id))),
		);

	private readonly loadModule = async (meta: AugmentedModuleMeta, module?: string) => {
		const { id, integrity, name } = meta;
		if (this.loadedModules.has(id)) return;
		const { dispatch, translate, __addModule__, __getModule__, allModules } = this.ctx;
		const disposed = () => this.ctx.disposed;
		try {
			const file = module ?? (await this.readModule(id));
			if (disposed()) return;
			if (integrity && (await sha256Text(file)) !== integrity)
				throw new Error(translate('integrityCheckFailed'));
			if (disposed()) return;
			const moduleJs = await importCode<{ default?: GeneralCtor }>(file);
			if (disposed()) return;
			const ctor = moduleJs.default;
			if (typeof ctor !== 'function') throw new TypeError(`Invalid module!`);
			__addModule__(ctor);
			const instance: ModuleInstance = __getModule__(ctor as never);
			this.wireModuleSettings(id, instance);
			await instance.start?.();
			if (disposed()) {
				instance.dispose?.();
				return;
			}
			allModules.add(ctor);
			this.loadedModules.set(id, ctor);
			dispatch('moduleLoaded', meta);
		} catch (error) {
			const parsedError = toError(error);
			new Notice(`${translate('failedToLoadModule', name)}: ${parsedError.message}`);
			dispatch(
				'errorGeneral',
				describeError(parsedError, `Module \`${id}\` failed to load`, true),
			);
			throw parsedError;
		}
	};

	private readonly wireModuleSettings = (id: string, instance: ModuleInstance) => {
		if (!instance.moduleSettings) return;
		const moduleSettings = this.settings.modules[id];
		if (moduleSettings)
			if (instance.loadSettings) instance.loadSettings(moduleSettings);
			else Object.assign(instance.moduleSettings, moduleSettings);
		this.settings.modules[id] = instance.moduleSettings;
	};

	private readonly unloadModule = (id: string) => {
		const ctor = this.loadedModules.get(id);
		if (!ctor) return;
		const { __getModule__, dispatch, allModules } = this.ctx;
		const instance: ModuleInstance = __getModule__(ctor as never);
		instance.dispose?.();
		this.loadedModules.delete(id);
		allModules.delete(ctor);
		dispatch('moduleUnloaded', id);
	};

	private readonly installModule = async (
		meta: AugmentedModuleMeta,
		module: string,
		{ allowLoad = true } = {},
	) => {
		const { id, enabled } = meta;
		const { adapter } = this.ctx.app.vault;
		if (this.loadedModules.has(id)) this.unloadModule(id);
		await Promise.all([
			adapter.write(this.getModulePath(id), module),
			enabled && allowLoad
				? this.loadModule(meta, module).catch(() => (meta.enabled = false))
				: Promise.resolve(),
		]);
		this.modules.set(id, meta);
	};

	private readonly installModuleFromCode = async (
		module: string,
		initial?: Partial<AugmentedModuleMeta>,
	) => {
		const magic = parseMagicBytes(module);
		const {
			enabled,
			name,
			icon,
			description,
			source,
			integrity,
			version,
			main = '',
			readme,
			id,
		} = initial ?? {};
		const finalId = id || magic.id || name || magic.name || crypto.randomUUID();
		const updated: AugmentedModuleMeta = {
			description: description || magic.description || 'An unknown module.',
			enabled: enabled ?? this.modules.get(finalId)?.enabled ?? false,
			icon: icon || magic.icon || 'puzzle',
			id: finalId,
			integrity: integrity ?? (await sha256Text(module)),
			main,
			name: name || magic.name || 'Unknown Module',
			readme: readme || magic.readme || undefined,
			source: source || magic.source || '',
			version: version || magic.version || '0.0.1',
		};
		await this.installModule(updated, module);
		return updated;
	};

	private readonly downloadModule = async (
		meta: AugmentedModuleMeta,
		{ waitIdle = true, allowLoad = true, throwError = false } = {},
	) => {
		const { id, version, main, name } = meta;
		const { dispatch, translate, requestUnlock } = this.ctx;
		try {
			const legacy = this.modules.get(id);
			if (legacy?.version === version) return;
			dispatch('logGeneral', `Downloading module \`${id}\` of version \`${version}\`.`);
			const module = await request(main).then((res) => res.text());
			const install = () => this.installModule(meta, module, { allowLoad });
			await (waitIdle ? requestUnlock(this.isUpdating, install) : install());
		} catch (error) {
			const parsedError = toError(error);
			new Notice(`${translate('failedToDownloadModule', name)}: ${parsedError.message}`);
			dispatch(
				'errorGeneral',
				describeError(parsedError, `Failed to download module \`${id}\``, true),
			);
			if (throwError) throw parsedError;
		}
	};

	private readonly deleteModule = async (id: string) => {
		const module = this.modules.get(id);
		if (!module) return;
		const { app, saveSettings } = this.ctx;
		const adapter = app.vault.adapter;
		this.unloadModule(id);
		const path = this.getModulePath(id);
		if (await adapter.exists(path)) await adapter.remove(path);
		this.modules.delete(id);
		void saveSettings();
	};

	private readonly fetchSources = async (manual = false) => {
		const { dispatch, translate, manifest } = this.ctx;
		const modules: Array<AugmentedModuleMeta> = [];
		const sources = this.moduleSources();
		const fetchSingleSource = async ({
			url,
			publicKey,
		}: ModuleSourceConfig): Promise<ModuleSource | undefined> => {
			const content = await request(url)
				.then((res) => res.json())
				.then((obj) => normalizeSource(obj, publicKey))
				.catch((error: unknown) => {
					const err = toError(error);
					if (manual)
						new Notice(`${translate('failedToFetchSource', url)}: ${err.message}`);
					dispatch(
						'errorGeneral',
						describeError(err, `Failed to fetch source from \`${url}\``),
					);
				});
			if (!content) return;
			this.sourceCache[url] = content;
			return content;
		};
		await Promise.all(
			sources.map(async (source) => {
				const { url } = source;
				const cached = this.sourceCache[url];
				const content = cached && !manual ? cached : await fetchSingleSource(source);
				if (!content) return;
				const seenId = new Set<string>();
				const result: Array<AugmentedModuleMeta> = [];
				content.modules.forEach((meta) => {
					const { id, minPluginVersion, icon, main } = meta;
					if (minPluginVersion && compare(manifest.version, minPluginVersion) === -1) {
						this.root.pluginOutdated = true;
						return;
					}
					const parsedMain = parseUrl(main);
					if (seenId.has(id) || !parsedMain) return;
					seenId.add(id);
					result.push({
						...meta,
						enabled: this.modules.get(id)?.enabled ?? false,
						icon: icon ?? 'puzzle',
						id: id.normalize('NFC'),
						main: parsedMain,
						source: url,
					});
				});
				return result;
			}),
		).then((contents) =>
			contents.forEach((content) => {
				if (content) modules.push(...content);
			}),
		);
		if (manual)
			new Notice(
				translate('discoveredModules', { module: modules.length, source: sources.length }),
			);
		dispatch(
			'logGeneral',
			`Discovered ${modules.length} module(s) from ${sources.length} source(s).`,
		);
		return modules;
	};

	private readonly updateModules = async (allowLoad = true) => {
		if (!this.modules.size() || !navigator.onLine) return;
		const { execute, factory, operations } = this.createOperationFactory();
		const { requestUnlock, dispatch } = this.ctx;
		(await this.fetchSources()).forEach((meta) => {
			const { id, source, version } = meta;
			const existing = this.modules.get(id);
			if (!existing || source !== existing.source) return;
			if (compare(version, existing.version) === 1) factory.download(meta, allowLoad);
		});
		const updatedModules = operations.length;
		if (!updatedModules) return;
		await requestUnlock(this.isUpdating, execute);
		dispatch('logGeneral', `Auto-updated ${updatedModules} module(s).`);
	};

	private readonly updateModuleMeta = async (meta: AugmentedModuleMeta) => {
		const existing = this.modules.get(meta.id);
		if (!existing) return;
		this.modules.set(meta.id, meta);
		if (existing.enabled === meta.enabled) return;
		if (meta.enabled) await this.loadModule(meta).catch(() => this.disableModule(meta.id));
		else this.unloadModule(meta.id);
	};

	private readonly enableModule = (
		id: string,
		{ throwError = false } = {},
	): MaybePromise<void> => {
		const meta = this.modules.get(id);
		if (meta?.enabled === false)
			return this.loadModule(meta)
				.then(() => this.modules.set(id, { ...meta, enabled: true }))
				.catch((error: unknown) => {
					if (throwError) throw error;
				});
	};

	private readonly disableModule = (id: string) => {
		const meta = this.modules.get(id);
		if (!meta || !meta.enabled) return;
		this.unloadModule(id);
		this.modules.set(id, { ...meta, enabled: false });
	};

	private readonly readModule = (id: string) =>
		this.ctx.app.vault.adapter.read(this.getModulePath(id));

	private readonly getModulePath = (id: string) => `${this.moduleDir}/${id}${MODULE_EXTENSION}`;

	private readonly parseModulePath = (path: string) =>
		path.slice(this.moduleDir.length + 1, -MODULE_EXTENSION.length).normalize('NFC');

	readonly dispose = () => {
		this.cleanupCallbacks.splice(0).forEach((fn) => fn());
		if (window.syncEngineApiBridge === obsidian) delete window.syncEngineApiBridge;
		if (window.syncEngineRuntimeExports === runtime) delete window.syncEngineRuntimeExports;
		this.loadedModules.clear();
	};

	readonly root = {
		deleteModule: this.deleteModule,
		disableModule: this.disableModule,
		downloadModule: this.downloadModule,
		enableModule: this.enableModule,
		fetchSources: this.fetchSources,
		installModuleFromCode: this.installModuleFromCode,
		isUpdating: this.isUpdating,
		loadAllModules: this.loadAllModules,
		loadModule: this.loadModule,
		moduleSources: this.moduleSources,
		modules: this.modules,
		pluginOutdated: false,
		readModule: this.readModule,
		solidifiedModules: this.solidifiedModules,
		unloadModule: this.unloadModule,
		updateModuleMeta: this.updateModuleMeta,
		updateModules: this.updateModules,
	};
}

async function normalizeSource(source: unknown, pubKey: string): Promise<ModuleSource> {
	const isSource = (src: unknown): src is ModuleSource =>
		typeof src === 'object' &&
		src !== null &&
		'signature' in src &&
		'modules' in src &&
		typeof src.signature === 'string' &&
		Array.isArray(src.modules);
	if (!isSource(source)) throw new TypeError('Wrong source schema!');
	const { signature, modules } = source;
	const key = await crypto.subtle.importKey(
		'raw',
		decodeBase64(pubKey),
		{ name: 'ECDSA', namedCurve: 'P-256' },
		false,
		['verify'],
	);
	const sourceReplica: { signature: unknown } = structuredClone(source);
	delete sourceReplica.signature;
	const signatureMatch = await crypto.subtle.verify(
		{ hash: 'SHA-256', name: 'ECDSA' },
		key,
		decodeBase64(signature),
		toBinary(JSON.stringify(sourceReplica)),
	);
	if (!signatureMatch) throw new Error('Source failed signature verification!');
	source.modules = modules.filter(isValidMeta);
	return source;
}

function isValidMeta(meta: unknown): meta is ModuleMeta {
	const isMetaShape = (item: unknown): item is ModuleMeta => {
		if (!item || typeof item !== 'object') return false;
		const requiredFields = [
			'name',
			'version',
			'description',
			'main',
			'integrity',
			'id',
		] as const;
		return requiredFields.every((field) => typeof (item as never)[field] === 'string');
	};
	if (!isMetaShape(meta)) return false;
	return (
		!/[<>:"/\\|?*]/u.test(meta.id) &&
		meta.integrity.length === 64 &&
		/^[0-9a-f]*$/u.test(meta.integrity)
	);
}

function parseMagicBytes(file: string): StringKV {
	const block = /^\s*\/\*!(?<block>[\s\S]*?)\*\//u.exec(file)?.groups?.block ?? '';
	return Object.fromEntries(
		[...block.matchAll(/^(?<key>.+?):\s*(?<value>.*)$/gmu)].map(({ groups }) => {
			const { key, value } = groups as { key: string; value: string };
			return [key.trim(), value.trim()];
		}),
	);
}
