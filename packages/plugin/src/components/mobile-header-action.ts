import { ItemView, Platform } from 'obsidian';
import type { App, WorkspaceLeaf } from 'obsidian';

type MobileActionEntry = { btn: HTMLElement; icon: string };

export default class MobileHeaderActions {
	private readonly buttons = new WeakMap<ItemView, MobileActionEntry>();

	constructor(
		private readonly app: App,
		private readonly onClick: (e: MouseEvent) => void,
		private readonly translate: (key: 'openSyncView') => string,
	) {}

	readonly update = (icon: string): void => {
		if (!Platform.isMobile) return;
		const { workspace } = this.app;
		if (!workspace.layoutReady) return;
		workspace.iterateRootLeaves((leaf: WorkspaceLeaf) => {
			if (leaf.isDeferred) return;
			const { view } = leaf;
			if (view instanceof ItemView) this.updateItemView(view, icon);
		});
	};

	readonly cleanup = (): void => {
		this.app.workspace.iterateRootLeaves(({ view }: WorkspaceLeaf) => {
			if (view instanceof ItemView) this.buttons.get(view)?.btn.remove();
		});
	};

	private updateItemView(view: ItemView, icon: string): void {
		let entry = this.buttons.get(view);
		if (entry?.icon === icon) return;
		entry?.btn.remove();
		const btn = view.addAction(icon, this.translate('openSyncView'), this.onClick);
		entry = { btn, icon };
		this.buttons.set(view, entry);
	}
}
