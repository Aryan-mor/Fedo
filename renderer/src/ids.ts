// One branded type per kind of id, so a draft id can never be passed where a group id is expected.
// Parse where an id is created or comes in from outside; the brand does the rest at compile time.
import * as z from 'zod/mini';

export const TabId = z.number().brand<'TabId'>();
export type TabId = z.infer<typeof TabId>;

export const DraftId = z.string().brand<'DraftId'>();
export type DraftId = z.infer<typeof DraftId>;

export const GroupId = z.string().brand<'GroupId'>();
export type GroupId = z.infer<typeof GroupId>;

export const VersionId = z.string().brand<'VersionId'>();
export type VersionId = z.infer<typeof VersionId>;

export const AiRunId = z.string().brand<'AiRunId'>();
export type AiRunId = z.infer<typeof AiRunId>;

export const AiMarkId = z.string().brand<'AiMarkId'>();
export type AiMarkId = z.infer<typeof AiMarkId>;

const stamp = (): string => Date.now().toString(36);
const random = (length: number): string => Math.random().toString(36).slice(2, 2 + length);

export const newDraftId = (): DraftId => DraftId.parse(`d${stamp()}${random(4)}`);
/** `suffix` keeps ids apart when several groups are made in the same millisecond */
export const newGroupId = (suffix: number | '' = ''): GroupId => GroupId.parse(`g${stamp()}${suffix}`);
export const newAiRunId = (sequence: number): AiRunId => AiRunId.parse(`j${stamp()}${sequence}`);
export const newAiMarkId = (): AiMarkId => AiMarkId.parse(`m${stamp()}${random(5)}`);
