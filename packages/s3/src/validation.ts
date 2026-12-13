import { normalizeBaseDir, parseUrl } from '@repo/shared/path';
import { isObject, returnBoolean, returnString, returnUrl } from '@repo/shared/validation';
import type { UrlStyle } from '@/s3/sigv4';
import type { ValidationMap } from '@repo/shared/validation';

export type S3Settings = {
	endpoint: string;
	region: string;
	accessKeyId: string;
	secretAccessKey: string;
	sessionToken: { enabled: boolean; value: string };
	bucket: string;
	urlStyle: UrlStyle;
	prefix: string;
	proxyUrl: { enabled: boolean; value: string };
};

export const DEFAULT_SETTINGS: S3Settings = {
	accessKeyId: '',
	bucket: '',
	endpoint: '',
	prefix: '/',
	proxyUrl: { enabled: false, value: '' },
	region: 'us-east-1',
	secretAccessKey: '',
	sessionToken: { enabled: false, value: '' },
	urlStyle: 'virtualHosted',
};

export const validation: ValidationMap<S3Settings> = {
	accessKeyId: returnString,
	bucket: returnString,
	endpoint: returnUrl,
	prefix: (data) => {
		if (typeof data !== 'string') return;
		return normalizeBaseDir(data);
	},
	proxyUrl: (data) => {
		if (!isObject(data)) return;
		const { enabled, value } = data;
		if (typeof value !== 'string') return;
		const enabledValidated = returnBoolean(enabled) ?? false;
		const valueValidated = enabledValidated ? parseUrl(value) : value.trim();
		if (valueValidated !== undefined)
			return { enabled: enabledValidated, value: valueValidated };
	},
	region: returnString,
	secretAccessKey: returnString,
	sessionToken: (data) => {
		if (!isObject(data)) return;
		const { enabled, value } = data;
		if (typeof value !== 'string') return;
		return { enabled: returnBoolean(enabled) ?? false, value: value.trim() };
	},
	urlStyle: (data) => (data === 'path' || data === 'virtualHosted' ? data : undefined),
};
