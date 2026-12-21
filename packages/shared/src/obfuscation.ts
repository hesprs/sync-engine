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
