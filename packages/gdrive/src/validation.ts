import { normalizeBaseDir } from '@repo/shared/path';
import { returnBoolean, returnString } from '@repo/shared/validation';
import type { ValidationMap } from '@repo/shared/validation';

export type GdriveSettings = { baseDirectory: string; useTrash: boolean; userId: string };

export const DEFAULT_SETTINGS: GdriveSettings = { baseDirectory: '', useTrash: true, userId: '' };

export const validation: ValidationMap<GdriveSettings> = {
	baseDirectory: (data) => {
		if (typeof data !== 'string') return;
		return normalizeBaseDir(data);
	},
	useTrash: returnBoolean,
	userId: returnString,
};
