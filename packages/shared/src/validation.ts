import { parseUrl } from './path';

export type ValidationMap<T extends Record<string, unknown>> = {
	[K in keyof T]-?: (data: unknown) => T[K] | undefined;
};

export function isObject(data: unknown): data is Record<string, unknown> {
	return typeof data === 'object' && !Array.isArray(data) && data !== null;
}

export function returnBoolean(data: unknown) {
	if (typeof data === 'boolean') return data;
}

export function returnString(data: unknown, raw = false) {
	if (typeof data === 'string') return raw ? data : data.trim();
}

export function returnUrl(data: unknown) {
	if (typeof data !== 'string') return;
	return parseUrl(data);
}
