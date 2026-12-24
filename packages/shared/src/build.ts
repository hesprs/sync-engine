import catalog from '../../../modules.json';

type ModuleMeta = Partial<
	Record<'name' | 'icon' | 'description' | 'source' | 'version' | 'readme', string>
> & { id: string };

export const moduleCatalog = catalog.modules.map((module): ModuleMeta =>
	Object.assign(module, { source: 'https://sync.consensia.cc/modules.json' }),
);

const key = 'sync-engine-cosmetics';

export function unveil(encoded: string) {
	return atob(encoded)
		.split('')
		.map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length)))
		.join('');
}

export function obfuscate(original: string) {
	return btoa(
		original
			.split('')
			.map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length)))
			.join(''),
	);
}
