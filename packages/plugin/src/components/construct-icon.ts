import { getTaskSide } from '@/sync';
import { setIcon } from 'obsidian';
import type { TaskNames } from '@/sync';

type IconColor = { icon: string; color: string };

const AUXILIARY_STYLES = {
	awaitingConfirmation: { color: 'var(--color-cyan)', icon: 'ellipsis' },
	cancelled: { color: 'var(--text-faint)', icon: 'minus' },
	completed: { color: 'var(--color-green)', icon: 'check' },
	failed: { color: 'var(--color-red)', icon: 'x' },
	local: { color: 'var(--color-green)', icon: 'arrow-down' },
	noop: { color: 'var(--text-faint)', icon: 'check' },
	remote: { color: 'var(--color-blue)', icon: 'arrow-up' },
	warning: { color: 'var(--color-yellow)', icon: 'triangle-alert' },
} as const;
const AUXILIARY_CLASSES = [
	'se-absolute',
	'se-bottom--15%',
	'se-right--15%',
	'se-w-65%!',
	'se-h-65%!',
	'se-stroke-width-3!',
];
const tempEl = createSpan();

export function constructTaskIcon(
	element: HTMLElement,
	name: TaskNames,
	isDir: boolean,
): HTMLElement {
	element.addClass('se-relative');
	const { icon: mainIcon, color: mainColor } = getMain(name, isDir);
	const main = getIcon(mainIcon);
	main.setAttr('stroke', mainColor);
	element.append(main);
	const side = getTaskSide(name);
	if (!side) return element;
	const auxiliaryIconColor = AUXILIARY_STYLES[side];
	main.addClass('se-cropped-icon');
	const { icon: auxiliaryIcon, color: auxiliaryColor } = auxiliaryIconColor;
	const auxiliary = getIcon(auxiliaryIcon);
	auxiliary.addClasses(AUXILIARY_CLASSES);
	auxiliary.setAttr('stroke', auxiliaryColor);
	element.append(auxiliary);
	return element;
}

function getIcon(icon: string) {
	setIcon(tempEl, icon);
	return tempEl.lastElementChild as SVGSVGElement;
}

function getMain(name: TaskNames, isDir: boolean): IconColor {
	const color = 'currentColor';
	const red = 'var(--color-red)';
	if (name === 'createLocalDir' || name === 'createRemoteDir') return { color, icon: 'folder' };
	if (name === 'resolveConflict') return { color: 'var(--color-yellow)', icon: 'combine' };
	if (name === 'download' || name === 'upload') return { color, icon: 'file' };
	if (name === 'removeLocal' || name === 'removeRemote')
		return { color: red, icon: isDir ? 'folder-x' : 'file-x' };
	if (name === 'moveLocal' || name === 'moveRemote')
		return { color, icon: isDir ? 'folder-output' : 'file-output' };
	return { color, icon: 'refresh-cw' };
}

export type SyncIconOptions = {
	auxiliary?: keyof typeof AUXILIARY_STYLES | false;
	spinning?: boolean;
};
/** Renders or incrementally updates the sync icon, spin state, and status badge in a container. */
export function constructSyncIcon(
	container: HTMLElement,
	options?: SyncIconOptions,
): (options: SyncIconOptions) => void {
	container.empty();
	container.addClass('se-relative');
	const main = container.createDiv('se-h-[--icon-size]');
	const spinner = main.createDiv('se-h-[--icon-size]');
	setIcon(spinner, 'refresh-cw');
	let aux: SVGSVGElement | undefined;
	const update = ({ auxiliary, spinning }: SyncIconOptions) => {
		if (spinning) spinner.addClass('se-animate-spin');
		else if (spinning === false) spinner.removeClass('se-animate-spin');
		if (auxiliary || auxiliary === false) aux?.remove();
		if (auxiliary) {
			main.addClass('se-cropped-icon');
			const { icon, color } = AUXILIARY_STYLES[auxiliary];
			const svg = getIcon(icon);
			svg.setAttr('stroke', color);
			svg.addClasses(AUXILIARY_CLASSES);
			container.append(svg);
			aux = svg;
		} else if (auxiliary === false) main.removeClass('se-cropped-icon');
	};
	if (options) update(options);
	return update;
}
