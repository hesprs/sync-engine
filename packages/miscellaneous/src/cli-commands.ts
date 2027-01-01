import { sha256Text } from '@hesprs/sync-engine-sdk/dev';
import { decodeBase64 } from '@repo/shared/binary';
import { formatUrl, parseUrl } from '@repo/shared/path';
import type {
	AugmentedModuleMeta,
	FnVar,
	MaybePromise,
	ModuleSourceConfig,
	PlanningOutcome,
	SelectFromContext,
	StoreSync,
	SyncOutcome,
	SyncStats,
	Task,
	TaskResult,
} from '@hesprs/sync-engine-sdk';
import type { App, CliFlags, CliHandler, PluginManifest } from 'obsidian';

export default class CliCommands {
	private readonly cleanup: Array<() => void> = [];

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
			enableModule: (id: string, options?: { throwError?: boolean }) => MaybePromise<void>;
			disableModule: (id: string) => void;
			loadModule: (meta: AugmentedModuleMeta) => Promise<void>;
			unloadModule: (id: string) => void;
			moduleSources: FnVar<Array<ModuleSourceConfig>>;
			planSync: () => Promise<PlanningOutcome>;
			requestSync: (trigger: string) => MaybePromise<SyncOutcome>;
			syncs: Record<string, SyncStats>;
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
			enableModule,
			disableModule,
			loadModule,
			unloadModule,
			moduleSources,
			requestSync,
			getLogs,
			manifest,
			planSync,
			syncs,
		} = this.ctx;
		const { secretStorage } = app;
		const { id: se } = manifest;
		this.cleanup.push(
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
				{
					// oxlint-disable sort-keys
					id: { description: 'The module ID', required: true, value: '<id>' },
					enable: { description: 'Whether to enable after installation' },
					source: {
						description:
							'Specify a source to install from, omit to select the first match',
						value: '<URL>',
					},
					// oxlint-enable sort-keys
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
					const module = modules.get(id);
					if (!module) throw new Error(`Module "${id}" is not installed!`);
					if (module.enabled) return `Module "${id}" is already enabled.`;
					await enableModule(id, { throwError: true });
					return `Module "${id}" enabled.`;
				},
			),
			registerCliHandler(
				`${se}:disable-module`,
				'Disable a Sync Engine module',
				{ id: { description: 'The module ID', required: true, value: '<id>' } },
				({ id }) => {
					const module = modules.get(id);
					if (!module) throw new Error(`Module "${id}" is not installed!`);
					if (!module.enabled) return `Module "${id}" is already disabled.`;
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
					if (module.enabled) unloadModule(id);
					else lines.push(`Module "${id}" is not initially enabled.`);
					await loadModule(module).catch((error: unknown) => {
						disableModule(module.id);
						throw error;
					});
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
				{
					// oxlint-disable sort-keys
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
					// oxlint-enable sort-keys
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
					const result: Array<string> = [];
					const processOutcome = (outcome: SyncOutcome) => {
						if (outcome === 'noop')
							result.push('Vault already synchronized, no operation executed.');
						else if (outcome === 'cancelled') result.push('Sync cancelled.');
						else if (outcome === 'completed') result.push('Sync completed.');
						else result.push(`Sync failed with error "${outcome.message}".`);
					};
					if (dryRun) {
						const outcome = await planSync();
						if (Array.isArray(outcome)) {
							result.push(
								'Dry run finished with the following plan, run without "dry-run" to execute:',
								'',
							);
							outcome.forEach(({ options, name, key }) =>
								result.push(
									name === 'moveLocal' || name === 'moveRemote'
										? `${name} "${key}" from "${options.oldKey}"`
										: `${name} "${key}"`,
								),
							);
						} else processOutcome(outcome);
						return result.join('\n');
					}
					const syncResult = await requestSync('nonInteractiveManual');
					const { tasks } = Object.values(syncs)[0];
					processOutcome(syncResult);
					if (tasks) {
						result.push('');
						const pushTask = ({ name, key }: Task | TaskResult, append: string) =>
							result.push(`${name} "${key}" ${append}`);
						for (const task of Object.values(tasks))
							if (!('type' in task)) pushTask(task, 'executing');
							else if (task.type === 'failed')
								pushTask(task, `failed: ${task.error.message}`);
							else pushTask(task, task.type);
					}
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
