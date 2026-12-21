import type { Context } from '@';
import type { Fs } from '@/fs';

export function digOriginal(wrapped: Fs) {
	let original = wrapped;
	while ('original' in original) original = original.original;
	return original;
}
export { default as setNeedMigration } from '@/components/MigrationModal';
export { default as prefixWrapper } from './prefix';
export {
	pipe,
	readWithSize,
	writeWithSize,
	chunkSize,
	concurrency,
	streamThreshold,
	REGRET_ERROR_MESSAGE,
} from '@/utils/pipe';
export { request, OS } from '@/utils/native';
export { settingEntry, validateOnType, editableList } from '@/settings/utils';

export type {
	Translate,
	Fragment,
	Snippet,
	ObsidianLanguageCode,
	TranslationResource,
} from '@/modules/I18n';
export type { Dispatch, On } from '@/modules/EventBus';
export type { Context, Settings, Events, Translations } from '@';
export type {
	IndexedDBDatabase,
	StoreSync,
	MemoryDBDatabase,
	FnVar,
	StoreOperation,
	IndexedDBStore,
	MemoryDBStore,
} from 'uni-kv';
export type { Computed, Ref, Hook } from 'synthkernel';
export type {
	RecordStat,
	RecordStatsMap,
	StatsMap,
	FileStat,
	FolderStat,
	GlobStrategy,
	Progress,
	Stat,
	MaybePromise,
	Binary,
	StringKV,
} from '@/types';
export type {
	ConflictResolver,
	ConflictResolverPayload,
	TaskFactory,
	TaskNames,
	Task,
	Decider,
	TaskInfo,
	TaskResult,
	FailedTaskResult,
	SucceededTaskResult,
	CancelledTaskResult,
	RemoveLocal,
	RemoveRecord,
	RemoveRemote,
	AddRecord,
	Download,
	Upload,
	DeciderInput,
	ResolveConflict,
	CreateLocalDir,
	CreateRemoteDir,
	MoveLocal,
	MoveRemote,
} from '@/sync';
export type {
	DeciderEntry,
	RemoteFsEntry,
	FsWrapperEntry,
	RemoteRequestMiddlewareEntry,
	LocalRequestMiddlewareEntry,
	TriggerEntry,
	OptimizerEntry,
	ConflictResolverEntry,
	ExecuteSync,
} from '@/modules/Registrar';
export type { CallableOrObjectTree, SettingEntry } from '@/modules/Setting';
export type { RecordStore } from '@/modules/Storage';
export type {
	ModuleMeta,
	AugmentedModuleMeta,
	ModuleSource,
	ModuleSourceConfig,
	ModuleCtor,
} from '@/modules/Extensibility';
export type {
	PlanningInternalEvents,
	PlanningOptions,
	ExecutionInternalEvents,
	SyncOutcome,
	PlanningOutcome,
	ExecutionOutcome,
	RemoteLister,
} from '@/modules/Sync';
export type { LabelDefinition } from '@/settings/utils';
export type * from '@/fs/interface';
export type { VaultRequest } from '@/fs';
export type { Request, RequestParam, RequestResponse } from '@/utils/native';
export type { SyncStats } from '@/modules/SyncView';

export type SelectFromContext<O extends object> = Context extends O ? O : never;
