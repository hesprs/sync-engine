import { BaseTask } from './interface';
import type { WithOldKey } from './interface';
import type { RecordStore } from '@/modules/Storage';

export default class MoveLocal extends BaseTask<WithOldKey> {
	async exec() {
		const { key, oldKey, localFs, record } = this.options;
		await localFs.move(oldKey, key);
		moveRecord({ newKey: key, oldKey, store: record });
	}
	readonly name = 'moveLocal';
}

export function moveRecord({
	store,
	newKey,
	oldKey,
}: {
	store: RecordStore;
	newKey: string;
	oldKey: string;
}) {
	const value = store.get(oldKey);
	if (value === undefined) return;
	store.set(newKey, value);
	store.delete(oldKey);
}
