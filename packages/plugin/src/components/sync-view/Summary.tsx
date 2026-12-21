import { IconButton } from './icon';
import { Show } from 'solid-js';
import type { SyncViewTranslations } from '.';
import type { SelectionApi } from './types';
import type { Translate } from '@/modules/I18n';
import type { SyncStage } from '@/modules/Observability';
import type { JSX } from 'solid-js';

export default function Summary(props: {
	onCancel: () => void;
	onConfirm: () => void;
	onStartSync: () => void;
	onStop: () => void;
	selection: SelectionApi | undefined;
	stage: () => SyncStage;
	translate: Translate<SyncViewTranslations>;
}): JSX.Element {
	const confirming = () => props.stage() === 'awaitingConfirmation';
	const busy = () => {
		const stage = props.stage();
		return stage === 'planning' || stage === 'executing';
	};
	const confirmDisabled = () => {
		const selection = props.selection;
		return !selection || selection.selectedCount() === 0;
	};

	return (
		<div class="nav-buttons-container">
			<Show when={confirming()}>
				<IconButton
					class="se-text-[--text-error]!"
					icon="x"
					label={props.translate('cancel')}
					onClick={props.onCancel}
				/>
				<IconButton
					class="se-text-[--color-green]!"
					disabled={confirmDisabled()}
					icon="check"
					label={props.translate('confirm')}
					onClick={props.onConfirm}
				/>
			</Show>
			<Show when={busy()}>
				<IconButton
					class="se-text-[--text-error]!"
					icon="x"
					label={props.translate('stopSync')}
					onClick={props.onStop}
				/>
			</Show>
			<Show when={!busy() && !confirming()}>
				<IconButton
					icon="refresh-cw"
					label={props.translate('startSync')}
					onClick={props.onStartSync}
				/>
			</Show>
		</div>
	);
}
