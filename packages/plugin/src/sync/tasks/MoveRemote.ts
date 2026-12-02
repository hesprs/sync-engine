import { BaseTask } from './interface';
import { moveRecord } from './MoveLocal';
import type { WithOldKey } from './interface';

export default class MoveRemote extends BaseTask<WithOldKey> {
	async exec() {
		const { key, oldKey, remoteFs, record } = this.options;
		await remoteFs.move(oldKey, key);
		moveRecord({ newKey: key, oldKey, store: record });
	}
	readonly name = 'moveRemote';
}
