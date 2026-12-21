import { createSignal, getOwner, onCleanup } from 'solid-js';
import { createStore, produce } from 'solid-js/store';
import type { Computed, Ref } from 'synthkernel';
import type { StoreSync } from 'uni-kv';

// Returns a wrapper over the source store and a Solid store mirror of its contents.
export function solidifyStore<T>({
	clear,
	get,
	set,
	keys,
	entries,
	values,
	has,
	size,
	delete: del,
}: StoreSync<T>): readonly [StoreSync<T>, Record<string, T>] {
	const [mirror, setMirror] = createStore<Record<string, T>>(Object.fromEntries(entries()));
	return [
		{
			clear: () => {
				clear();
				setMirror(
					produce((draft) => Object.keys(draft).forEach((key) => delete draft[key])),
				);
			},
			delete: (key) => {
				del(key);
				setMirror(produce((draft) => delete draft[key]));
			},
			entries,
			get,
			has,
			keys,
			set: (key, value) => {
				set(key, value);
				setMirror(key, value);
			},
			size,
			values,
		},
		mirror,
	];
}

// Returns a getter and a setter over a SynthKernel ref, both usable inside Solid computations.
export function solidifyRef<T>(
	source: Ref<T> | Computed<T>,
): readonly [() => T, (value: T) => void] {
	const [value, setValue] = createSignal(source());
	const unsubscribe = source.subscribe((next) => setValue(() => next));
	if (getOwner()) onCleanup(unsubscribe);
	return [value, source];
}
