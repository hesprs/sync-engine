// oxlint-disable-next-line typescript/no-explicit-any
export type General = any;

export function importCode<T>(code: string): Promise<T> {
	return import(
		URL.createObjectURL(new Blob([code], { type: 'application/javascript' }))
	) as Promise<T>;
}

export const requestNative: typeof fetch = fetch;
