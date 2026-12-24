import { D as normalizeGlob, O as prepareGlobMatch, a as setNeedMigration, f as editableList, m as validateOnType, p as settingEntry } from "./index-c4c4ef48.spec.js";
import { A as createVaultRequest, D as createRangeReadStream, E as CreateLocalDir, F as request, O as VaultFs, T as CreateRemoteDir, Z as Fs, _ as RemoveRemote, b as MoveRemote, bt as Binary, ft as MaybePromise, g as ResolveConflict, h as Upload, j as OS, l as AddRecord, lt as FileStat, m as TaskNames, u as BaseTask, v as RemoveRecord, w as Download, x as MoveLocal, y as RemoveLocal } from "./index-efa13311.spec.js";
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