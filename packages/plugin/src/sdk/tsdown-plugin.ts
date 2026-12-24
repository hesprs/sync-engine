type SyncEngineConfig = {
	deps?: {
		neverBundle?:
			| true
			| string
			| RegExp
			| Array<string | RegExp>
			| ((
					id: string,
					parentId: string | undefined,
					isResolved: boolean,
			  ) => boolean | null | undefined);
	};
};

type ModuleMeta = Partial<
	Record<'id' | 'name' | 'icon' | 'description' | 'source' | 'version' | 'readme', string>
>;

type MetaOption = ModuleMeta | Array<ModuleMeta> | Record<string, ModuleMeta>;

const MAGIC_KEYS = ['id', 'name', 'icon', 'description', 'source', 'version', 'readme'] as const;

const IMPORT_BRIDGES = [
	['obsidian', 'syncEngineApiBridge'],
	['@hesprs/sync-engine-sdk/runtime', 'syncEngineRuntimeExports'],
] as const;

const EXTERNAL_IDS: Array<string> = IMPORT_BRIDGES.map(([id]) => id);

const escapeRegExp = (value: string) => value.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);

function rewriteImports(code: string, source: string, bridge: string): string {
	const escaped = escapeRegExp(source);
	const quote = `(?<quote>['"])${escaped}\\k<quote>`;
	const windowBridge = `window.${bridge}`;
	const bindingList = (clause: string) =>
		clause
			.slice(1, -1)
			.split(',')
			.map((binding) => binding.trim().replaceAll(/\s+/gu, ' '))
			.filter(Boolean)
			.map((binding) =>
				binding.replace(/^(?<property>.+?)\s+as\s+(?<alias>.+)$/u, '$<property>: $<alias>'),
			)
			.join(', ');
	return code
		.replaceAll(new RegExp(`^[ \\t]*import\\s+${quote}\\s*;?[ \\t]*$`, 'gmu'), '')
		.replaceAll(
			new RegExp(
				`^[ \\t]*import\\s+(?<name>[A-Za-z_$][\\w$]*)\\s+from\\s+${quote}\\s*;?[ \\t]*$`,
				'gmu',
			),
			(_, name: string) => `const ${name} = ${windowBridge};`,
		)
		.replaceAll(
			new RegExp(
				`^[ \\t]*import\\s+\\*\\s+as\\s+(?<name>[A-Za-z_$][\\w$]*)\\s+from\\s+${quote}\\s*;?[ \\t]*$`,
				'gmu',
			),
			(_, name: string) => `const ${name} = ${windowBridge};`,
		)
		.replaceAll(
			new RegExp(
				`^[ \\t]*import\\s+(?<name>\\{[^{}]*\\})\\s+from\\s+${quote}\\s*;?[ \\t]*$`,
				'gmu',
			),
			(_, name: string) => `const { ${bindingList(name)} } = ${windowBridge};`,
		)
		.replaceAll(
			new RegExp(
				`^[ \\t]*import\\s+(?<name>[A-Za-z_$][\\w$]*)\\s*,\\s*(?<clause>\\{[^{}]*\\})\\s+from\\s+${quote}\\s*;?[ \\t]*$`,
				'gmu',
			),
			(_, name: string, clause: string) =>
				`const ${name} = ${windowBridge}; const { ${bindingList(clause)} } = ${windowBridge};`,
		)
		.replaceAll(
			new RegExp(
				`^[ \\t]*import\\s+(?<name>[A-Za-z_$][\\w$]*)\\s*,\\s*\\*\\s+as\\s+(?<ns>[A-Za-z_$][\\w$]*)\\s+from\\s+${quote}\\s*;?[ \\t]*$`,
				'gmu',
			),
			(_, name: string, ns: string) =>
				`const ${name} = ${windowBridge}; const ${ns} = ${windowBridge};`,
		);
}

function magicBytes(meta: ModuleMeta): string {
	const lines = MAGIC_KEYS.filter((key) => meta[key]).map((key) => `${key}: ${meta[key]}`);
	return `/*!\n${lines.join('\n')}\n*/\n`;
}

function resolveMeta(meta: MetaOption, entryName: string): ModuleMeta | undefined {
	if (Array.isArray(meta)) return meta.find(({ id }) => id === entryName);
	if (typeof Object.values(meta)[0] === 'object')
		return (meta as Record<string, ModuleMeta>)[entryName];
	return meta;
}

export default function syncEngineModule(meta?: MetaOption) {
	return {
		name: 'sync-engine-module',
		renderChunk(code: string, chunk: { name: string; isEntry: boolean }) {
			let transformed = code;
			for (const [source, bridge] of IMPORT_BRIDGES)
				transformed = rewriteImports(transformed, source, bridge);
			const resolved = chunk.isEntry && meta ? resolveMeta(meta, chunk.name) : undefined;
			const result =
				resolved && Object.keys(resolved).length > 0
					? magicBytes(resolved) + transformed
					: transformed;
			return result === code ? undefined : { code: result };
		},
		tsdownConfig(config: SyncEngineConfig) {
			config.deps ??= {};
			const { neverBundle } = config.deps;
			if (neverBundle === true) return;
			if (typeof neverBundle === 'function')
				config.deps.neverBundle = (id, importer, isResolved) =>
					EXTERNAL_IDS.includes(id) || neverBundle(id, importer, isResolved);
			else if (Array.isArray(neverBundle)) neverBundle.push(...EXTERNAL_IDS);
			else if (neverBundle) config.deps.neverBundle = [neverBundle, ...EXTERNAL_IDS];
			else config.deps.neverBundle = [...EXTERNAL_IDS];
		},
	};
}
