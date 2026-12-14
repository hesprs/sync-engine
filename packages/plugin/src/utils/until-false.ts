import { STOP_PROPAGATION } from 'synthkernel';
import type { Ref } from 'synthkernel';

export default function untilFalse(ref: Ref<boolean>, stop = false) {
	if (!ref()) return;
	return new Promise<void>((resolve) => {
		const unsub = ref.subscribe((isTrue) => {
			if (isTrue) return;
			unsub();
			resolve();
			if (stop) return STOP_PROPAGATION;
		});
	});
}
