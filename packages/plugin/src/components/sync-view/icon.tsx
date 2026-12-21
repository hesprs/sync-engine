import { constructTaskIcon } from '../construct-icon';
import { setIcon, setTooltip } from 'obsidian';
import { createEffect, createMemo } from 'solid-js';
import type { TaskNames } from '@/sync';
import type { JSX } from 'solid-js';

const ICON_BASE =
	'se-inline-flex se-items-center se-justify-center se-size-[--icon-size] se-shrink-0 [&_svg]:se-block [&_svg]:se-h-full! [&_svg]:se-w-full! [&_svg]:se-m-0! [&_svg]:se-opacity-100!';

export function Icon(props: { class?: string; name: string }): JSX.Element {
	const name = createMemo(() => props.name);
	return (
		<span
			aria-hidden="true"
			class={`${ICON_BASE} ${props.class ?? ''}`}
			ref={(element) => createEffect(() => setIcon(element, name()))}
		/>
	);
}

export function IconButton(props: {
	class?: string;
	disabled?: boolean;
	icon: string;
	label: string;
	onClick: () => void;
}): JSX.Element {
	return (
		<button
			class={`clickable-icon nav-action-button ${props.class ?? ''}`}
			disabled={props.disabled}
			onClick={props.onClick}
			ref={(element) => {
				setIcon(element, props.icon);
				setTooltip(element, props.label);
			}}
			type="button"
		/>
	);
}

export function TaskIcon(props: { isDir: boolean; label: string; name: TaskNames }): JSX.Element {
	return (
		<span
			class="se-relative se-inline-flex se-size-[--icon-size] se-shrink-0 se-items-center se-justify-center"
			ref={(element) =>
				createEffect(() => {
					const { isDir, label, name } = props;
					element.empty();
					constructTaskIcon(element, name, isDir);
					setTooltip(element, label);
				})
			}
		/>
	);
}
