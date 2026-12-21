import { BaseTask } from '@/sync';
import formatDateTime from '@/utils/format-date';
import { OS } from '@/utils/native';
import { formatTime } from '@/utils/unit-converter';
import { describeError } from '@repo/shared/error';
import { createObj } from '@repo/shared/miscellaneous';
import { apiVersion } from 'obsidian';
import type { SyncStats } from './SyncView';
import type { Events } from '@';
import type { General } from '@/types';
import type { PluginManifest } from 'obsidian';

const MAX_SYNC_LOGS = 100;

export default class EventBus {
	declare readonly events: {
		logSync: string;
		logGeneral: string;
		errorSync: Error;
		errorGeneral: Error;
	};
	private readonly cleanupCallbacks: Array<() => void> = [];
	private readonly syncLogs: Record<string, Array<string>> = {};
	private readonly generalLogs: Array<string> = [];
	private currentId = 'none';
	readonly root;

	constructor(
		private readonly ctx: { manifest: PluginManifest; syncs: Record<string, SyncStats> },
	) {
		const {
			cleanupCallbacks,
			syncLogs,
			putSyncLog,
			putGeneralLog,
			putGeneralError,
			putSyncError,
			getLogs,
		} = this;
		const { on, dispatch } = createEventBus<Events>();

		cleanupCallbacks.push(
			on('logSync', putSyncLog),
			on('errorSync', putSyncError),
			on('logGeneral', putGeneralLog),
			on('errorGeneral', putGeneralError),
			on('syncStarted', ({ id }) => {
				syncLogs[id] = [];
				this.currentId = id;
				const keys = Object.keys(syncLogs);
				if (keys.length > MAX_SYNC_LOGS) delete syncLogs[keys.last() as string];
			}),
			on('executionStarted', ({ tasks }) =>
				putSyncLog(`Execution of ${tasks.length} sync task(s) started.`),
			),
			on('executionProgress', ({ result }) => {
				if (result.type !== 'failed') return;
				const { name, key, error } = result;
				putSyncError(describeError(error, `Task \`${name}\` of \`${key}\` failed`, true));
			}),
			on('syncTerminated', ({ outcome }) => {
				if (outcome instanceof Error)
					putSyncError(describeError(outcome, 'Sync ended with error', true));
				else putSyncLog(`Sync ended with result: \`${outcome}\`.`);
			}),
			on('moduleLoaded', ({ id, version }) =>
				putGeneralLog(`Module \`${id}@${version}\` loaded.`),
			),
			on('moduleUnloaded', (name) => putGeneralLog(`Module \`${name}\` unloaded.`)),
		);

		this.root = { dispatch: dispatch as Dispatch<General>, getLogs, on: on as On<General> };
	}

	private readonly putSyncLog = (log: string) =>
		this.syncLogs[this.currentId]?.push(addLevel('INFO', log));
	private readonly putGeneralLog = (log: string) =>
		this.generalLogs.push(addTime(addLevel('INFO', log)));
	private readonly putSyncError = (error: Error) =>
		this.syncLogs[this.currentId]?.push(...printError(error));
	private readonly putGeneralError = (error: Error) =>
		this.generalLogs.push(...printError(error, true));

	private readonly getLogs = () => {
		const { manifest, syncs } = this.ctx;
		const operatingSystem =
			Object.entries(OS).find(([, isActive]) => isActive)?.[0] ?? 'Unknown';
		const lines: Array<string> = [
			`Generated at: ${formatDateTime(Date.now())}`,
			`Plugin version: ${manifest.version}`,
			`Obsidian API version: ${apiVersion}`,
			`Operating system: ${operatingSystem}`,
			'',
		];
		for (const [id, logs] of Object.entries(this.syncLogs)) {
			const { trigger, started, outcome, ended, tasks } = syncs[id];
			lines.push(
				'---',
				'',
				`Trigger: \`${trigger}\``,
				`Started at: ${formatDateTime(started)}`,
			);
			if (ended)
				lines.push(
					`Ended at: ${formatDateTime(ended)}`,
					`Duration: ${formatTime(ended - started)}`,
				);
			if (tasks) {
				let executing = 0;
				let cancelled = 0;
				let succeeded = 0;
				let failed = 0;
				const taskArray = Object.values(tasks);
				for (const task of taskArray)
					if (task instanceof BaseTask) executing++;
					else if (task.type === 'cancelled') cancelled++;
					else if (task.type === 'succeeded') succeeded++;
					else if (task.type === 'failed') failed++;
				lines.push(
					`Tasks: ${taskArray.length} total${executing ? `, ${executing} executing` : ''}${succeeded ? `, ${succeeded} succeeded` : ''}${failed ? `, ${failed} failed` : ''}${cancelled ? `, ${cancelled} cancelled` : ''}`,
				);
			}
			if (outcome) lines.push(`Outcome: \`${outcome}\``);
			lines.push('Logs:', '');
			for (const log of logs) lines.push(log);
			if (lines.last() !== '') lines.push('');
		}
		if (this.generalLogs.length)
			lines.push('---', '', 'General logs:', '', ...this.generalLogs);
		if (lines.last() !== '') lines.push('');
		return lines.join('\n');
	};

	readonly dispose = () => this.cleanupCallbacks.splice(0).forEach((cleanup) => cleanup());
}

const addLevel = (level: string, msg: string) => `- \`${level}\` - ${msg}`;
const addTime = (msg: string) => `- ${formatDateTime(Date.now(), true)} ${msg}`;

function printError({ cause, message, stack }: Error, time?: boolean): Array<string> {
	let causeString: string | undefined;
	if (cause)
		try {
			causeString = JSON.stringify(cause, undefined, 4);
		} catch {
			// oxlint-disable-next-line typescript/no-base-to-string
			causeString = String(cause);
		}
	const result = [addLevel('ERROR', message)];
	if (time) result[0] = addTime(result[0]);
	if (causeString || stack) {
		result[0] += ':';
		result.push('', '```');
		if (stack) result.push(stack);
		if (causeString) result.push('Cause:', `    ${causeString}`);
		result.push('```', '');
	} else result[0] += '.';
	return result;
}

type EventMap = Record<string, unknown>;
export type Dispatch<O extends EventMap> = ReturnType<typeof createEventBus<O>>['dispatch'];
export type On<O extends EventMap> = ReturnType<typeof createEventBus<O>>['on'];
export function createEventBus<T extends EventMap>() {
	const subscribers = createObj<{ [K in keyof T]?: Set<(arg: T[K]) => void> }>();
	return {
		dispatch: <E extends keyof T>(
			...[event, payload]: T[E] extends undefined
				? [E]
				: undefined extends T[E]
					? [E, T[E]?]
					: [E, T[E]]
		) => subscribers[event]?.forEach((listener) => listener(payload as T[E])),
		on: <E extends keyof T>(event: E, callback: (payload: T[E]) => void) => {
			let set = subscribers[event];
			if (!set) subscribers[event] = set = new Set<(event: T[E]) => void>();
			set.add(callback);
			return () => set.delete(callback);
		},
	};
}
