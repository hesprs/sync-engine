import renderSyncIcon, { setAttrIfChanged } from '@/components/render-sync-icon';
import { ItemView, Platform } from 'obsidian';
import type { Workspace, WorkspaceLeaf } from 'obsidian';

export type MobileHeaderIconState = {
	badge?: 'warning' | 'error';
	spinning: boolean;
	title: string;
};

type MobileActionEntry = { btn: HTMLElement; icon: string; title: string };

const ACTION_CLASS = 'sync-engine-mobile-action';

function resolveNativeMobileIcon(spinning: boolean, badge?: 'warning' | 'error'): string {
	if (spinning) return 'loader-circle';
	if (badge === 'error') return 'x-circle';
	if (badge === 'warning') return 'triangle-alert';
	return 'refresh-cw';
}

function hasNativeChrome(): boolean {
	return typeof document !== 'undefined' && document.body.classList.contains('has-native-chrome');
}

function findViewActions(container: HTMLElement): HTMLElement | undefined {
	return (
		container.querySelector<HTMLElement>('.view-actions') ??
		container.closest('.workspace-leaf-content')?.querySelector<HTMLElement>('.view-actions') ??
		undefined
	);
}

export default class MobileHeaderActions {
	private buttons = new WeakMap<ItemView, MobileActionEntry>();

	constructor(
		private readonly app: { workspace?: Workspace },
		private readonly onClick: (e: MouseEvent) => void,
	) {}

	readonly update = ({ badge, spinning, title }: MobileHeaderIconState): void => {
		if (!Platform.isMobile) return;
		const { workspace } = this.app;
		if (!workspace?.iterateRootLeaves || !workspace.layoutReady) return;

		const nativeChrome = hasNativeChrome();

		workspace.iterateRootLeaves((leaf: WorkspaceLeaf) => {
			if ((leaf as { isDeferred?: boolean }).isDeferred) return;
			const { view } = leaf;
			if (!view) return;

			if (view instanceof ItemView && typeof view.addAction === 'function') {
				this.updateItemView(view, { badge, nativeChrome, spinning, title });
				return;
			}

			if (nativeChrome) return;
			const container = view.containerEl;
			if (!container) return;
			const viewActions = findViewActions(container);
			if (!viewActions) return;

			let btn = viewActions.querySelector<HTMLElement>(`.${ACTION_CLASS}`) ?? undefined;
			if (!btn) {
				btn = viewActions.createEl('button', {
					cls: `clickable-icon view-action ${ACTION_CLASS}`,
				});
				viewActions.prepend(btn);
				btn.addEventListener('click', this.onClick);
			}

			renderSyncIcon(btn, badge, spinning);
			setAttrIfChanged(btn, 'aria-label', title);
			setAttrIfChanged(btn, 'title', title);
		});
	};

	private updateItemView(
		view: ItemView,
		state: MobileHeaderIconState & { nativeChrome: boolean },
	): void {
		const { badge, nativeChrome, spinning, title } = state;
		let entry = this.buttons.get(view);

		if (nativeChrome) {
			const nextIcon = resolveNativeMobileIcon(spinning, badge);
			if (!entry || entry.icon !== nextIcon || entry.title !== title) {
				entry?.btn.remove();
				const btn = view.addAction(nextIcon, title, this.onClick);
				btn.addClass(ACTION_CLASS);
				entry = { btn, icon: nextIcon, title };
				this.buttons.set(view, entry);
			}
			return;
		}

		if (!entry) {
			const btn = view.addAction('refresh-cw', title, this.onClick);
			btn.addClass(ACTION_CLASS);
			entry = { btn, icon: 'refresh-cw', title };
			this.buttons.set(view, entry);
		}

		renderSyncIcon(entry.btn, badge, spinning);
		setAttrIfChanged(entry.btn, 'aria-label', title);
		setAttrIfChanged(entry.btn, 'title', title);
	}

	readonly cleanup = (): void => {
		if (typeof document !== 'undefined')
			document.querySelectorAll(`.${ACTION_CLASS}`).forEach((el) => el.remove());
		if (this.app.workspace?.iterateRootLeaves)
			this.app.workspace.iterateRootLeaves((leaf: WorkspaceLeaf) => {
				if (leaf.view instanceof ItemView) this.buttons.get(leaf.view)?.btn.remove();
				const container = leaf.view?.containerEl;
				if (!container) return;
				const viewActions = findViewActions(container);
				if (!viewActions) return;
				viewActions.querySelectorAll(`.${ACTION_CLASS}`).forEach((el) => el.remove());
			});
		this.buttons = new WeakMap();
	};
}
