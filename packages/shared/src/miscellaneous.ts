export function parseTimestamp(time?: string) {
	if (time?.length !== 13) return;
	return Number(time) || undefined;
}

export function normalizeEtag(raw: string) {
	raw = raw.trim();
	if (raw.startsWith('W/')) raw = raw.slice(2);
	return raw.replaceAll(/^"|"$/gu, '');
}

// oxlint-disable-next-line typescript/no-unnecessary-type-parameters
export function createObj<T extends object>(arg?: object): T {
	// oxlint-disable-next-line unicorn/no-null
	return Object.create(arg ?? null) as T;
}
