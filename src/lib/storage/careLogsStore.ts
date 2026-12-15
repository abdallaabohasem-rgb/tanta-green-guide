import type { Tree } from '@/data/treeData';
import { isValidEntryDate } from '@/lib/formatters';
import { allowedImageTypeSet, maxPendingTreePhotoBytes } from '@/lib/imageValidation';
import {
  deleteFromStore,
  readAllFromStore,
  writeToStore,
  type SaveStorageResult,
} from './indexedDb';

export const careDbName = 'tanta-green-guide-care';
export const careStoreName = 'careLogs';
export const careDbVersion = 1;
export const provisionalPhotoDatesTarget = 3;

export const careConditions = [
  'جيدة — نمو سليم',
  'محتاجة ري',
  'محتاجة تقليم أو دعم',
  'متضررة أو تحت الملاحظة',
] as const;

export type CareCondition = (typeof careConditions)[number];

const careConditionSet = new Set<string>(careConditions);

export interface CareFollowUpLog {
  id: string;
  treeId: string;
  followUpDate: string;
  condition: CareCondition;
  observation: string;
  createdAt: string;
  photo: Blob | null;
  photoName: string;
  photoType: string;
  photoSize: number;
}

export interface CareLoadResult {
  logs: CareFollowUpLog[];
  hadInvalidData: boolean;
  storageError: boolean;
}

export interface TrackedTreeCareSummary {
  tree: Tree;
  treeId: string;
  latestDate: string;
  latestCondition: CareCondition;
  latestObservation: string;
  latestCreatedAt: string;
  totalLogs: number;
  uniqueFollowUpDates: number;
  documentedPhotoDateCount: number;
  hasTrialBadge: boolean;
}

function upgradeCareDb(db: IDBDatabase) {
  if (!db.objectStoreNames.contains(careStoreName)) {
    const store = db.createObjectStore(careStoreName, { keyPath: 'id' });
    store.createIndex('byTreeId', 'treeId', { unique: false });
  }
}

export function isValidCareLogRecord(
  entry: unknown,
  seenIds?: Set<string>
): entry is CareFollowUpLog {
  if (!entry || typeof entry !== 'object') return false;
  const candidate = entry as Record<string, unknown>;
  const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
  const treeId = typeof candidate.treeId === 'string' ? candidate.treeId.trim() : '';
  const condition = typeof candidate.condition === 'string' ? candidate.condition : '';
  const observation = typeof candidate.observation === 'string' ? candidate.observation.trim() : '';
  const createdAt = typeof candidate.createdAt === 'string' ? candidate.createdAt : '';
  const photo = candidate.photo;

  if (
    !id ||
    seenIds?.has(id) ||
    !treeId ||
    !isValidEntryDate(candidate.followUpDate) ||
    !careConditionSet.has(condition) ||
    !observation ||
    !Number.isFinite(Date.parse(createdAt))
  ) {
    return false;
  }

  if (photo !== null) {
    if (
      !(photo instanceof Blob) ||
      photo.size <= 0 ||
      photo.size > maxPendingTreePhotoBytes ||
      !allowedImageTypeSet.has(photo.type)
    ) {
      return false;
    }
  }

  return true;
}

export function sortCareLogsNewestFirst(logs: CareFollowUpLog[]): CareFollowUpLog[] {
  return [...logs].sort((a, b) => {
    const dateDiff = b.followUpDate.localeCompare(a.followUpDate);
    if (dateDiff !== 0) return dateDiff;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

export function normalizeCareLogRecords(rawRecords: unknown[]): {
  logs: CareFollowUpLog[];
  hadInvalidData: boolean;
} {
  const logs: CareFollowUpLog[] = [];
  const seenIds = new Set<string>();
  let hadInvalidData = false;

  for (const entry of rawRecords) {
    if (!isValidCareLogRecord(entry, seenIds)) {
      hadInvalidData = true;
      continue;
    }
    const id = entry.id.trim();
    seenIds.add(id);
    logs.push({
      id,
      treeId: entry.treeId.trim(),
      followUpDate: entry.followUpDate,
      condition: entry.condition,
      observation: entry.observation.trim(),
      createdAt: entry.createdAt,
      photo: entry.photo,
      photoName: entry.photo
        ? typeof entry.photoName === 'string' && entry.photoName.trim()
          ? entry.photoName
          : 'care-photo'
        : '',
      photoType: entry.photo ? entry.photo.type : '',
      photoSize: entry.photo ? entry.photo.size : 0,
    });
  }

  return { logs: sortCareLogsNewestFirst(logs), hadInvalidData };
}

export function summarizeCareByTree(
  logs: CareFollowUpLog[],
  trees: Tree[]
): TrackedTreeCareSummary[] {
  const existingTrees = new Map(trees.map(tree => [String(tree.id), tree]));
  const grouped = new Map<string, CareFollowUpLog[]>();

  for (const log of sortCareLogsNewestFirst(logs)) {
    if (!existingTrees.has(log.treeId)) continue;
    const list = grouped.get(log.treeId);
    if (list) list.push(log);
    else grouped.set(log.treeId, [log]);
  }

  const summaries: TrackedTreeCareSummary[] = [];
  for (const [treeId, treeLogs] of grouped.entries()) {
    const tree = existingTrees.get(treeId);
    if (!tree || treeLogs.length === 0) continue;
    const latest = treeLogs[0];
    const allDates = new Set<string>();
    const photoDates = new Set<string>();

    for (const item of treeLogs) {
      allDates.add(item.followUpDate);
      if (item.photo !== null) {
        photoDates.add(item.followUpDate);
      }
    }

    const documentedPhotoDateCount = photoDates.size;
    summaries.push({
      tree,
      treeId,
      latestDate: latest.followUpDate,
      latestCondition: latest.condition,
      latestObservation: latest.observation,
      latestCreatedAt: latest.createdAt,
      totalLogs: treeLogs.length,
      uniqueFollowUpDates: allDates.size,
      documentedPhotoDateCount,
      hasTrialBadge: documentedPhotoDateCount >= provisionalPhotoDatesTarget,
    });
  }

  summaries.sort((a, b) => {
    const dateDiff = b.latestDate.localeCompare(a.latestDate);
    if (dateDiff !== 0) return dateDiff;
    return Date.parse(b.latestCreatedAt) - Date.parse(a.latestCreatedAt);
  });

  return summaries;
}

export async function loadCareLogs(): Promise<CareLoadResult> {
  try {
    const rawRecords = await readAllFromStore(
      careDbName,
      careDbVersion,
      careStoreName,
      upgradeCareDb
    );
    const { logs, hadInvalidData } = normalizeCareLogRecords(rawRecords);
    return { logs, hadInvalidData, storageError: false };
  } catch {
    return { logs: [], hadInvalidData: false, storageError: true };
  }
}

export async function addCareLog(entry: CareFollowUpLog): Promise<SaveStorageResult> {
  if (!isValidCareLogRecord(entry)) {
    return { ok: false, reason: 'unavailable' };
  }
  return writeToStore(
    careDbName,
    careDbVersion,
    careStoreName,
    upgradeCareDb,
    entry,
    'add'
  );
}

export async function deleteCareLog(id: string): Promise<boolean> {
  return deleteFromStore(
    careDbName,
    careDbVersion,
    careStoreName,
    upgradeCareDb,
    id
  );
}

export function createCareLogId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `care-${crypto.randomUUID()}`;
  }
  return `care-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
