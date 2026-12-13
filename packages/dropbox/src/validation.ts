import { normalizeBaseDir } from '@repo/shared/path';
import { returnBoolean, returnString } from '@repo/shared/validation';
import type { ValidationMap } from '@repo/shared/validation';

export type DropboxSettings = { baseDirectory: string; useTrash: boolean; accountId: string };

export const DEFAULT_SETTINGS: DropboxSettings = {
	accountId: '',
	baseDirectory: '/',
	useTrash: true,
};

export const validation: ValidationMap<DropboxSettings> = {
	accountId: returnString,
	baseDirectory: (data) => {
		if (typeof data !== 'string') return;
		return normalizeBaseDir(data);
	},
	useTrash: returnBoolean,
};
