import { openMemoryDB } from 'uni-kv';
import type { S3DB } from '@';
import type { Binary, StringKV } from '@hesprs/sync-engine-sdk';

export const memoryDB: S3DB = openMemoryDB<
	Record<string, unknown>,
	{ s3Key?: Binary; s3KeyMarker?: string }
>('s3-test') as never;

export const emptyBinary: Binary = new Uint8Array(0);

export const defaultS3Options = {
	accessKeyId: 'access-key',
	bucket: 'vault',
	endpoint: 'https://s3.example.com',
	region: 'us-east-1',
	secretAccessKey: 'secret-key',
	sessionToken: 'session-token',
	urlStyle: 'path',
} as const;

export const defaultCredentials = {
	accessKeyId: defaultS3Options.accessKeyId,
	region: defaultS3Options.region,
	secretAccessKey: defaultS3Options.secretAccessKey,
	service: 's3',
	sessionToken: defaultS3Options.sessionToken,
} as const;

export function response(
	options: { body?: Binary; headers?: StringKV; status?: number; text?: string } = {},
) {
	return {
		bytes: () => options.body ?? emptyBinary,
		headers: options.headers ?? {},
		status: options.status ?? 200,
		text: () => options.text ?? '',
	};
}
