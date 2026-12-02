import { returnString } from '@repo/shared/validation';
import type { MergeOptions } from '@/utils/merge';
import type { ValidationMap } from '@repo/shared/validation';

export type SmartMergeSettings = MergeOptions;

export const DEFAULT_SETTINGS: SmartMergeSettings = {
	conflictAEnd: '</mark>',
	conflictAStart: '<mark class="conflict ours">',
	conflictBEnd: '</mark>',
	conflictBStart: '<mark class="conflict theirs">',
	deletionEnd: '</mark>',
	deletionStart: '<mark class="conflict deleted">',
};

const returnRawString = (data: unknown) => returnString(data, true);

export const validation: ValidationMap<SmartMergeSettings> = {
	conflictAEnd: returnRawString,
	conflictAStart: returnRawString,
	conflictBEnd: returnRawString,
	conflictBStart: returnRawString,
	deletionEnd: returnRawString,
	deletionStart: returnRawString,
};
