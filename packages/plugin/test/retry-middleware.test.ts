import testKit from '$/test-kit';
import { retryMiddleware } from '@/fs';
import { expect, spyOn, test } from 'bun:test';

const { request } = testKit;
const sleepSpy = spyOn(globalThis, 'sleep').mockImplementation(() => Promise.resolve());

test('retry middleware retries retryable request and waits between attempts', async () => {
	sleepSpy.mockClear();
	let attempts = 0;
	const harness = request(() => {
		attempts += 1;
		if (attempts < 3) throw { res: { status: 503 } };
		return {};
	});
	const wrapped = retryMiddleware(harness.request, { maxRetry: 2, retryDelay: () => 25 });

	await expect(wrapped('retry.md')).resolves.toMatchObject({ status: 200 });
	expect(harness.calls).toStrictEqual([
		{ url: 'retry.md' },
		{ url: 'retry.md' },
		{ url: 'retry.md' },
	]);
	expect(sleepSpy).toHaveBeenCalledTimes(2);
	expect(sleepSpy).toHaveBeenNthCalledWith(1, 25);
	expect(sleepSpy).toHaveBeenNthCalledWith(2, 25);
});

test('retry middleware stops on non-retryable error', async () => {
	sleepSpy.mockClear();
	const harness = request(() => {
		throw { res: { status: 404 } };
	});
	const wrapped = retryMiddleware(harness.request, {
		isRetryable: () => false,
		maxRetry: 3,
		retryDelay: () => 25,
	});

	await expect(wrapped('missing.md')).rejects.toStrictEqual({ res: { status: 404 } });
	expect(harness.calls).toStrictEqual([{ url: 'missing.md' }]);
	expect(sleepSpy).not.toHaveBeenCalled();
});

test('retry middleware retries iOS timeout error with localized message and numeric code', async () => {
	sleepSpy.mockClear();
	let attempts = 0;
	const harness = request(() => {
		attempts += 1;
		if (attempts < 2)
			throw {
				code: -1001,
				domain: 'NSURLErrorDomain',
				message: 'Die Anfrage hat eine Zeitüberschreitung verursacht.',
			};
		return {};
	});
	const wrapped = retryMiddleware(harness.request, { maxRetry: 2, retryDelay: () => 25 });

	await expect(wrapped('timeout.md')).resolves.toMatchObject({ status: 200 });
	expect(harness.calls).toStrictEqual([{ url: 'timeout.md' }, { url: 'timeout.md' }]);
	expect(sleepSpy).toHaveBeenCalledTimes(1);
});

test('retry middleware retries Capacitor-bridged URLSession error with domain string as code', async () => {
	sleepSpy.mockClear();
	const harness = request(() => {
		throw { code: 'NSURLErrorDomain', message: '请求超时。' };
	});
	const wrapped = retryMiddleware(harness.request, { maxRetry: 2, retryDelay: () => 25 });

	await expect(wrapped('capacitor.md')).rejects.toStrictEqual({
		code: 'NSURLErrorDomain',
		message: '请求超时。',
	});
	expect(harness.calls).toStrictEqual([
		{ url: 'capacitor.md' },
		{ url: 'capacitor.md' },
		{ url: 'capacitor.md' },
	]);
	expect(sleepSpy).toHaveBeenCalledTimes(2);
});

test('retry middleware stops on non-retryable URLSession error code', async () => {
	sleepSpy.mockClear();
	const harness = request(() => {
		throw { code: -1200, domain: 'NSURLErrorDomain', message: 'An SSL error has occurred.' };
	});
	const wrapped = retryMiddleware(harness.request, { maxRetry: 3, retryDelay: () => 25 });

	await expect(wrapped('ssl.md')).rejects.toStrictEqual({
		code: -1200,
		domain: 'NSURLErrorDomain',
		message: 'An SSL error has occurred.',
	});
	expect(harness.calls).toStrictEqual([{ url: 'ssl.md' }]);
	expect(sleepSpy).not.toHaveBeenCalled();
});

test('retry middleware retries returned retryable status response', async () => {
	sleepSpy.mockClear();
	let attempts = 0;
	const harness = request(() => {
		attempts += 1;
		return attempts < 3 ? { status: 503 } : { status: 200 };
	});
	const wrapped = retryMiddleware(harness.request, { maxRetry: 2, retryDelay: () => 25 });

	await expect(wrapped('flaky.md', { throw: false })).resolves.toMatchObject({ status: 200 });
	expect(harness.calls).toStrictEqual([
		{ throw: false, url: 'flaky.md' },
		{ throw: false, url: 'flaky.md' },
		{ throw: false, url: 'flaky.md' },
	]);
	expect(sleepSpy).toHaveBeenCalledTimes(2);
});

test('retry middleware returns retryable status response after exhausting retries', async () => {
	sleepSpy.mockClear();
	const harness = request(() => ({ status: 503 }));
	const wrapped = retryMiddleware(harness.request, { maxRetry: 2, retryDelay: () => 25 });

	await expect(wrapped('down.md', { throw: false })).resolves.toMatchObject({ status: 503 });
	expect(harness.calls).toHaveLength(3);
	expect(sleepSpy).toHaveBeenCalledTimes(2);
});
