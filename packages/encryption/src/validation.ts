import { returnBoolean, returnString } from '@repo/shared/validation';
import type { ValidationMap } from '@repo/shared/validation';

export type EncryptionSettings = {
	enabled: boolean;
	password: string;
	// TODO: remove after April 17, 2027
	legacyEndpoint?: string;
};

export const DEFAULT_SETTINGS: EncryptionSettings = {
	enabled: false,
	legacyEndpoint: undefined,
	password: '',
};

export const validation: ValidationMap<EncryptionSettings> = {
	enabled: returnBoolean,
	legacyEndpoint: returnString,
	password: returnString,
};
