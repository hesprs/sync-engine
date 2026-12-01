import { normalizeGlob } from '@/utils/glob-match';
import { normalizeBaseDir } from '@repo/shared/path';
import { isObject, returnBoolean, returnString } from '@repo/shared/validation';
import type { Settings } from '@';
import type { TogglableValue } from '@/types';
import type { ValidationMap } from '@repo/shared/validation';

function validateTogglableValue(
	data: unknown,
	rejectZero = false,
	defaultEnabled = false,
): TogglableValue | undefined {
	if (!isObject(data)) return;
	const { enabled, value } = data;
	if (typeof value !== 'number' || (rejectZero && !value)) return;
	return { enabled: returnBoolean(enabled) ?? defaultEnabled, value };
}

function mapFilter<T>(data: Array<unknown>, predicate: (data: unknown) => T | undefined) {
	const result: Array<T> = [];
	for (const item of data) {
		const verdict = predicate(item);
		if (verdict !== undefined) result.push(verdict);
	}
	return result;
}

const validation: ValidationMap<Settings> = {
	asymmetricStorage: returnBoolean,
	avoidAutoSyncWhenOffline: returnBoolean,
	confirmDeleteInAutoSync: returnBoolean,
	confirmTasksInSync: returnBoolean,
	conflictResolver: returnString,
	customHeaders: (data) => {
		if (!Array.isArray(data)) return;
		return mapFilter(data, (entry) => {
			if (!isObject(entry)) return;
			const { value, key, type } = entry;
			if (typeof value !== 'string' || typeof key !== 'string') return;
			return {
				key: key.trim(),
				type: type === 'secret' || type === 'plaintext' ? type : 'plaintext',
				value: value.trim(),
			};
		});
	},
	exportLogsDirectory: (data) => {
		if (typeof data !== 'string') return;
		return normalizeBaseDir(data);
	},
	focusSync: validateTogglableValue,
	maxFileSize: (data) => validateTogglableValue(data, true),
	maxRequestConcurrency: (data) => validateTogglableValue(data, true, true),
	minRequestInterval: validateTogglableValue,
	moduleAutoUpdate: returnBoolean,
	modules: (data) => {
		if (!isObject(data)) return;
		for (const [k, v] of Object.entries(data)) if (!isObject(v)) delete data[k];
		return data as never;
	},
	noticeStatusOnMobile: returnBoolean,
	realtimeSync: validateTogglableValue,
	realtimeSyncFastMode: returnBoolean,
	remoteFs: returnString,
	scheduledSync: (data) => validateTogglableValue(data, true),
	startupSync: validateTogglableValue,
	stateVersion: returnString,
	syncStrategy: (data) => {
		if (!Array.isArray(data)) return;
		return mapFilter(data, (rule) => {
			if (!isObject(rule)) return;
			const { expr, strategy } = rule;
			if (typeof expr !== 'string' || typeof strategy !== 'string') return;
			const normalizedExpr = normalizeGlob(expr);
			if (!normalizedExpr) return;
			return { expr: normalizedExpr, strategy: strategy.trim() };
		});
	},
};

export default validation;
