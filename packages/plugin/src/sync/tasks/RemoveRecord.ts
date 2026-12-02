import { BaseTask } from './interface';

export default class RemoveRecord extends BaseTask {
	exec() {
		this.record.delete(this.key);
	}
	readonly name = 'removeRecord';
}
