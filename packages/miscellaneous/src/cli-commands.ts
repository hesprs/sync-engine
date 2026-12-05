import { sha256Text } from '@hesprs/sync-engine-sdk/dev';
import { decodeBase64 } from '@repo/shared/binary';
import { formatUrl, parseUrl } from '@repo/shared/path';
import type {
	AugmentedModuleMeta,
	Dispatch,
	Events,
	FailedTaskInfo,
	FnVar,
	ModuleCtor,
	ModuleSourceConfig,
	On,
	SelectFromContext,
	StoreSync,
	SyncTerminateReason,
	Task,
	TaskInfo,
	TaskNames,
} from '@hesprs/sync-engine-sdk';
import type { App, CliFlags, CliHandler, PluginManifest } from 'obsidian';

export default class CliCommands {
	private readonly cleanup: Array<() => void> = [];
	private readonly tasks: Array<Task> = [];
	private readonly failedTasks: Array<FailedTaskInfo> = [];
	private readonly completedTasks: Array<TaskInfo> = [];
	private watch: 'none' | 'pending' | 'active' = 'none';

	constructor(
		private readonly ctx: SelectFromContext<{
			registerCliHandler: (
				command: string,
				description: string,
				flags: CliFlags | null,
				handler: CliHandler,
			) => () => void;
			modules: StoreSync<AugmentedModuleMeta>;
			app: App;
			pluginOutdated: boolean;
			fetchSources: (manual?: boolean) => Promise<Array<AugmentedModuleMeta>>;
			updateModuleMeta: (meta: AugmentedModuleMeta) => Promise<void>;
			readModule: (id: string) => Promise<string>;
			downloadModule: (
				meta: AugmentedModuleMeta,
				options?: { throwError?: boolean },
			) => Promise<void>;
			deleteModule: (id: string) => Promise<void>;
			loadedModules: Map<string, ModuleCtor>;
			enableModule: (id: string, options?: { throwError?: boolean }) => Promise<void>;
			disableModule: (id: string) => void;
			loadModule: (
				meta: AugmentedModuleMeta,
				options?: { throwError?: boolean },
			) => Promise<void>;
			unloadModule: (id: string) => void;
			moduleSources: FnVar<Array<ModuleSourceConfig>>;
			on: On<Events>;
			dispatch: Dispatch<Events>;
			requestSync: (trigger: string) => Promise<SyncTerminateReason>;
			getLogs: () => string;
			manifest: PluginManifest;
		}>,
	) {}

	readonly start = () => {
		const {
			registerCliHandler,
			app,
			modules,
			fetchSources,
			updateModuleMeta,
			readModule,
			downloadModule,
			deleteModule,
			loadedModules,
			enableModule,
			disableModule,
			loadModule,
			unloadModule,
			moduleSources,
			on,
			dispatch,
			requestSync,
			getLogs,
			manifest,
		} = this.ctx;
		const { secretStorage } = app;
		const { id: se } = manifest;
		this.cleanup.push(
			on('syncStarted', () => {
				if (this.watch === 'pending') this.watch = 'active';
			}),
			on('executionStarted', (tasks) => {
				if (this.watch === 'active') tasks.forEach((task) => this.tasks.push(task));
			}),
			on('syncTerminated', () => {
				if (this.watch === 'active') this.watch = 'none';
			}),
			on('taskCompleted', (info) => {
				if (this.watch === 'active') this.completedTasks.push(info);
			}),
			on('taskFailed', (info) => {
				if (this.watch === 'active') this.failedTasks.push(info);
			}),
			// ===== Keychain CRUD =====
			registerCliHandler(
				'keychain:list',
				'List secret IDs in the Obsidian Keychain',
				{},
				() => {
					const ids = secretStorage.listSecrets();
					if (!ids.length) return 'No secret in the keychain.';
					return ids.join('\n');
				},
			),
			registerCliHandler(
				'keychain:set',
				'Set a secret in the Obsidian Keychain',
				{
					id: { description: 'The secret ID', required: true, value: '<id>' },
					value: { description: 'The raw secret', required: true, value: '<value>' },
				},
				({ id, value }) => {
					secretStorage.setSecret(id, value);
					return `Set secret "${id}".`;
				},
			),
			registerCliHandler(
				'keychain:delete',
				'Delete a secret in the Obsidian Keychain',
				{ id: { description: 'The secret ID', required: true, value: '<id>' } },
				({ id }) => {
					secretStorage.deleteSecret(id);
					return `Deleted secret "${id}".`;
				},
			),
			// ===== Module CRUD =====
			registerCliHandler(
				`${se}:install-module`,
				'Install or update a Sync Engine module',
				// oxlint-disable-next-line sort-keys
				{
					id: { description: 'The module ID', required: true, value: '<id>' },
					enable: { description: 'Whether to enable after installation' },
					source: {
						description:
							'Specify a source to install from, omit to select the first match',
						value: '<URL>',
					},
				},
				async ({ id, source, enable }) => {
					const selected = await fetchSources().then((mods) =>
						mods.find(
							(mod) =>
								id === mod.id &&
								(source === undefined || source === formatUrl(mod.source)),
						),
					);
					if (!selected) throw new Error('No match found!');
					const existing = modules.has(id);
					await downloadModule(selected, { throwError: true });
					if (enable) await enableModule(id, { throwError: true });
					return `Module "${id}" ${existing ? 'updated' : 'installed'}${enable ? ' and enabled' : ''}.`;
				},
			),
			registerCliHandler(
				`${se}:uninstall-module`,
				'Uninstall a Sync Engine module',
				{ id: { description: 'The module ID', required: true, value: '<id>' } },
				async ({ id }) => {
					if (!modules.has(id)) return `Module "${id}" is not installed.`;
					await deleteModule(id);
					return `Module "${id}" uninstalled.`;
				},
			),
			registerCliHandler(
				`${se}:enable-module`,
				'Enable a Sync Engine module',
				{ id: { description: 'The module ID', required: true, value: '<id>' } },
				async ({ id }) => {
					if (!modules.has(id)) throw new Error(`Module "${id}" is not installed!`);
					if (loadedModules.has(id)) return `Module "${id}" is already enabled.`;
					await enableModule(id, { throwError: true });
					return `Module "${id}" enabled.`;
				},
			),
			registerCliHandler(
				`${se}:disable-module`,
				'Disable a Sync Engine module',
				{ id: { description: 'The module ID', required: true, value: '<id>' } },
				({ id }) => {
					if (!modules.has(id)) throw new Error(`Module "${id}" is not installed!`);
					if (!loadedModules.has(id)) return `Module "${id}" is already disabled.`;
					disableModule(id);
					return `Module "${id}" disabled.`;
				},
			),
			registerCliHandler(
				`${se}:reload-module`,
				'Reload a Sync Engine module',
				{ id: { description: 'The module ID', required: true, value: '<id>' } },
				async ({ id }) => {
					const module = modules.get(id);
					if (!module) throw new Error(`Module "${id}" is not installed!`);
					const lines: Array<string> = [];
					if (loadedModules.has(id)) unloadModule(id);
					else lines.push(`Module "${id}" is not initially enabled.`);
					await loadModule(module, { throwError: true });
					lines.push(`Module "${id}" reloaded.`);
					return lines.join('\n');
				},
			),
			registerCliHandler(
				`${se}:list-modules`,
				'List local or online modules',
				{
					online: {
						description:
							'Whether to list online modules discovered from sources, omit to list locally installed modules instead',
					},
				},
				async ({ online }) => {
					if (online) {
						const mods = await fetchSources();
						if (!mods.length) return 'No modules discovered.';
						const str = mods.map((mod) => describeModule(mod)).join('\n\n');
						return this.ctx.pluginOutdated
							? `${str}\n\nSome modules are hidden since Sync Engine plugin is outdated.`
							: str;
					}
					const mods = modules.values();
					if (!mods.length) return 'No locally installed modules.';
					return mods.map((mod) => describeModule(mod, true)).join('\n\n');
				},
			),
			registerCliHandler(
				`${se}:edit-module`,
				'Edit the metadata of a Sync Engine module',
				// oxlint-disable-next-line sort-keys
				{
					id: { description: 'The module ID', required: true, value: '<id>' },
					name: { description: "The module's pretty name", value: '<name>' },
					version: { description: "The module's version", value: '<semver>' },
					description: { description: 'The module description', value: '<description>' },
					enable: { description: 'Whether to enable the module', value: 'true|false' },
					icon: { description: "The module's icon", value: '<lucide icon id>' },
					'integrity-verification': {
						description: "Whether to verify the module's pinned hash before loading",
						value: 'true|false',
					},
					readme: {
						description: "The module's README page, empty string means no README",
						value: '<url or empty string>',
					},
					source: {
						description:
							"The module's source, can be set to empty string to disable update",
						value: '<url or empty string>',
					},
				},
				async ({
					id,
					description,
					enable,
					icon,
					name,
					readme,
					source,
					version,
					'integrity-verification': integrityVerification,
				}) => {
					const original = modules.get(id);
					if (!original) throw new Error(`Module ${id} isn't installed!`);
					const normalizeUrl = (url: string) => {
						if (url === '') return url;
						const normalized = parseUrl(url);
						if (!normalized) throw new Error('URL is malformed!');
						return normalized;
					};
					const integrity =
						integrityVerification === 'true' && !original.integrity
							? await readModule(id)
									.then(sha256Text)
									.catch(() => '')
							: integrityVerification === 'false' && original.integrity
								? ''
								: original.integrity;
					const enabled =
						enable === 'true' ? true : enable === 'false' ? false : original.enabled;
					await updateModuleMeta({
						description: description ? description.trim() : original.description,
						enabled,
						icon: icon ? icon.trim() : original.icon,
						id,
						integrity,
						main: original.main,
						name: name ? name.trim() : original.name,
						readme:
							readme === undefined
								? original.readme
								: readme
									? normalizeUrl(readme)
									: undefined,
						source: source === undefined ? original.source : normalizeUrl(source),
						version: version ? version.trim() : original.version,
					});
					return `Updated the meta of module "${id}".`;
				},
			),
			// ===== Module Source CRUD =====
			registerCliHandler(
				`${se}:list-sources`,
				'List configured module sources with their public keys',
				{},
				() => {
					const sources = moduleSources();
					if (!sources.length) return 'No sources configured.';
					return sources
						.map(({ url, publicKey }) => `${formatUrl(url)}, public key: ${publicKey}`)
						.join('\n');
				},
			),
			registerCliHandler(
				`${se}:add-source`,
				'Add a module source',
				{
					'public-key': {
						description: "The source's uncompressed base64 ECDSA P-256 public key",
						required: true,
						value: '<public key>',
					},
					url: { description: 'The source URL', required: true, value: '<url>' },
				},
				({ url, 'public-key': publicKey }) => {
					const parsedUrl = parseUrl(url);
					if (!parsedUrl) throw new Error('URL is malformed!');
					const trimmed = publicKey.trim();
					if (decodeBase64(trimmed).byteLength !== 65)
						throw new Error('Public key is malformed!');
					const sources = moduleSources();
					sources.push({ publicKey: trimmed, url: parsedUrl });
					moduleSources(sources);
					return `Added source "${parsedUrl}".`;
				},
			),
			registerCliHandler(
				`${se}:delete-source`,
				'Delete a module source',
				{ url: { description: 'The source URL', required: true, value: '<url>' } },
				({ url }) => {
					const sources = moduleSources();
					if (!sources.some((source) => source.url === url))
						throw new Error(`Source "${url}" not found!`);
					moduleSources(sources.filter((source) => source.url !== url));
					return `Deleted source "${url}".`;
				},
			),
			// ===== Sync Operation =====
			registerCliHandler(
				se,
				'Start a sync run',
				{ 'dry-run': { description: 'Return sync plan instead of executing' } },
				async ({ 'dry-run': dryRun }) => {
					this.watch = 'pending';
					if (dryRun) {
						const cancel = on('executionStarted', () => {
							if (this.watch !== 'active') return;
							dispatch('syncCanceled');
							cancel();
						});
					}
					const syncResult = await requestSync('nonInteractiveManual');
					const result: Array<string> = [];
					const isDisplayable = (name: TaskNames) =>
						name !== 'removeRecord' && name !== 'addRecord';
					const pushCompletedTasks = () =>
						this.completedTasks.forEach(({ name, key }) => {
							if (isDisplayable(name)) result.push(`${name} "${key}" completed`);
						});
					if (syncResult.result === 'noop')
						result.push('Vault already synchronized, no operation executed.');
					else if (syncResult.result === 'failed') {
						result.push(`Sync failed with error "${syncResult.error.message}".`);
						if (this.failedTasks.length) {
							result.push('');
							pushCompletedTasks();
							this.failedTasks.forEach(({ name, key, error }) => {
								if (isDisplayable(name))
									result.push(`${name} "${key}" failed: ${error.message}`);
							});
						}
					} else if (syncResult.result === 'completed') {
						result.push(`Sync completed.`, '');
						pushCompletedTasks();
					} else if (dryRun && this.tasks.length) {
						result.push(
							'Dry run finished with the following plan, run without "dry-run" to execute them:',
							'',
						);
						this.tasks.forEach(({ options, name, key }) => {
							if (!isDisplayable(name)) return;
							result.push(
								name === 'moveLocal' || name === 'moveRemote'
									? `${name} "${key}" from "${options.oldKey}"`
									: `${name} "${key}"`,
							);
						});
					} else result.push('Sync cancelled.');
					this.failedTasks.length = 0;
					this.completedTasks.length = 0;
					this.tasks.length = 0;
					return result.join('\n');
				},
			),
			registerCliHandler(
				`${se}:logs`,
				'Print Sync Engine logs to the terminal, the logs can be very long',
				{},
				getLogs,
			),
		);
	};

	readonly dispose = () => this.cleanup.splice(0).forEach((fn) => fn());
}

function describeModule(
	{ id, version, description, source, name, enabled, readme, integrity }: AugmentedModuleMeta,
	local = false,
): string {
	return `${name}${local ? ` [${enabled ? 'enabled' : 'disabled'}]` : ''}: ${description}\nid: ${id}, version: ${version}, source: ${formatUrl(source)}${readme ? `, readme: ${formatUrl(readme)}` : ''}${local ? `, integrity verification: ${integrity ? 'true' : 'false'}` : ''}`;
}
