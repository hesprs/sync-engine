import testKit from '$/test-kit';
import { cancellationMiddleware } from '@/fs';
import { expect, test } from 'bun:test';
import { ref } from 'synthkernel';
import type { RequestResponse } from '@/utils/native';

const { deferred, flush, request } = testKit;

test('cancellation middleware rejects before dispatch', () => {
	const harness = request(() => ({}));
	const wrapped = cancellationMiddleware(harness.request, ref(true));

	expect(() => wrapped('note.md')).toThrow('Sync cancelled by user.');
	expect(harness.calls).toStrictEqual([]);
});

test('cancellation middleware rejects after in-flight response resolves when cancelled', async () => {
	const isCancelled = ref(false);
	const responseDeferred = deferred<Partial<RequestResponse>>();
	const harness = request(() => responseDeferred.promise);
	const wrapped = cancellationMiddleware(harness.request, isCancelled);

	const pending = wrapped('note.md');
	await flush();
	isCancelled(true);
	responseDeferred.resolve({});

	await expect(pending).rejects.toMatchObject({ message: 'Aborted', name: 'AbortError' });
	expect(harness.calls).toStrictEqual([{ url: 'note.md' }]);
});
