import { normalizeBaseDir } from '@repo/shared/path';
import { returnBoolean, returnString, returnUrl } from '@repo/shared/validation';
import type { ValidationMap } from '@repo/shared/validation';

export type WebdavSettings = {
	baseDirectory: string;
	endpoint: string;
	password: string;
	username: string;
	// Server-dependent capabilities
	chunkedUpload: boolean;
	depthInfinity: boolean;
	fileMetadata: boolean;
	timestampHeaders: boolean;
};

export const DEFAULT_SETTINGS: WebdavSettings = {
	baseDirectory: '',
	chunkedUpload: false,
	depthInfinity: false,
	endpoint: '',
	fileMetadata: true,
	password: '',
	timestampHeaders: false,
	username: '',
};

export const validation: ValidationMap<WebdavSettings> = {
	baseDirectory: (data) => {
		if (typeof data !== 'string') return;
		return normalizeBaseDir(data);
	},
	chunkedUpload: returnBoolean,
	depthInfinity: returnBoolean,
	endpoint: returnUrl,
	fileMetadata: returnBoolean,
	password: returnString,
	timestampHeaders: returnBoolean,
	username: returnString,
};
