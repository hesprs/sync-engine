import { editableList, normalizeGlob, prepareGlobMatch, setNeedMigration, settingEntry, validateOnType } from "./index-c4c4ef48.spec.js";
import { AddRecord, BaseTask, Binary, CreateLocalDir, CreateRemoteDir, Download, FileStat, Fs, MaybePromise, MoveLocal, MoveRemote, OS, RemoveLocal, RemoveRecord, RemoveRemote, ResolveConflict, TaskNames, Upload, VaultFs, createRangeReadStream, createVaultRequest, request } from "./index-efa13311.spec.js";
export declare const REGRET_ERROR_MESSAGE = "=== Sync Engine Operation Regretted ===";
declare const { chunkSize, concurrency, streamThreshold }: {
  streamThreshold: number;
  chunkSize: number;
  concurrency: number;
};
export declare function pipe({ from, to, stat, key }: {
  from: Fs;
  to: Fs;
  key: string;
  stat: FileStat;
}): MaybePromise<string>;
export declare function readWithSize(fs: Fs, key: string, stat: FileStat): Promise<Binary | ReadableStream<Binary>>;
export declare function writeWithSize(fs: Fs, key: string, value: MaybePromise<Binary | ReadableStream<Binary>>, stat: FileStat): MaybePromise<string>;
declare const AUXILIARY_STYLES: {
  readonly awaitingConfirmation: {
    readonly color: 'var(--color-cyan)';
    readonly icon: 'ellipsis';
  };
  readonly cancelled: {
    readonly color: 'var(--text-faint)';
    readonly icon: 'minus';
  };
  readonly completed: {
    readonly color: 'var(--color-green)';
    readonly icon: 'check';
  };
  readonly failed: {
    readonly color: 'var(--color-red)';
    readonly icon: 'x';
  };
  readonly local: {
    readonly color: 'var(--color-green)';
    readonly icon: 'arrow-down';
  };
  readonly noop: {
    readonly color: 'var(--text-faint)';
    readonly icon: 'check';
  };
  readonly remote: {
    readonly color: 'var(--color-blue)';
    readonly icon: 'arrow-up';
  };
  readonly warning: {
    readonly color: 'var(--color-yellow)';
    readonly icon: 'triangle-alert';
  };
};
export declare function constructTaskIcon(element: HTMLElement, name: TaskNames, isDir: boolean): HTMLElement;
type SyncIconOptions = {
  auxiliary?: keyof typeof AUXILIARY_STYLES | false;
  spinning?: boolean;
};
/** Renders or incrementally updates the sync icon, spin state, and status badge in a container. */
export declare function constructSyncIcon(container: HTMLElement, options?: SyncIconOptions): (options: SyncIconOptions) => void;
export { AddRecord, BaseTask, CreateLocalDir, CreateRemoteDir, Download, MoveLocal, MoveRemote, OS, RemoveLocal, RemoveRecord, RemoveRemote, ResolveConflict, Upload, VaultFs, chunkSize, concurrency, createRangeReadStream, createVaultRequest, editableList, normalizeGlob, prepareGlobMatch, request, setNeedMigration, settingEntry, streamThreshold, validateOnType };