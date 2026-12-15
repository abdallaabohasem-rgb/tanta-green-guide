import { isValidCoordinates } from '@/data/treeData';
import { allowedImageTypeSet, maxPendingTreePhotoBytes } from '@/lib/imageValidation';
import type { Coordinates } from '@/types/domain';
import {
  deleteFromStore,
  readAllFromStore,
  writeToStore,
  type SaveStorageResult,
} from './indexedDb';

export const observedTreesDbName = 'tanta-green-guide';
export const observedTreesStoreName = 'pendingTrees';
export const observedTreesDbVersion = 1;
export const pendingTreeStatus = 'بانتظار المراجعة' as const;

export interface PendingTreeSubmission {
  id: string;
  location: Coordinates;
  description: string;
  status: typeof pendingTreeStatus;
  photo: Blob;
  photoName: string;
  photoType: string;
  photoSize: number;
  createdAt: string;
}

export interface PendingTreeLoadResult {
  submissions: PendingTreeSubmission[];
  hadInvalidData: boolean;
  storageError: boolean;
}

function upgradePendingTreesDb(db: IDBDatabase) {
  if (!db.objectStoreNames.contains(observedTreesStoreName)) {
    db.createObjectStore(observedTreesStoreName, { keyPath: 'id' });
  }
}

export function isValidPendingTreeRecord(
  entry: unknown,
  seenIds?: Set<string>
): entry is PendingTreeSubmission {
  if (!entry || typeof entry !== 'object') return false;
  const candidate = entry as Record<string, unknown>;
  const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
  const description = typeof candidate.description === 'string' ? candidate.description.trim() : '';
  const createdAt = typeof candidate.createdAt === 'string' ? candidate.createdAt : '';
  const photo = candidate.photo;

  return Boolean(
    id &&
      !seenIds?.has(id) &&
      isValidCoordinates(candidate.location) &&
      description &&
      candidate.status === pendingTreeStatus &&
      Number.isFinite(Date.parse(createdAt)) &&
      photo instanceof Blob &&
      photo.size > 0 &&
      photo.size <= maxPendingTreePhotoBytes &&
      allowedImageTypeSet.has(photo.type)
  );
}

export function normalizePendingTreeRecords(rawRecords: unknown[]): {
  submissions: PendingTreeSubmission[];
  hadInvalidData: boolean;
} {
  const submissions: PendingTreeSubmission[] = [];
  const seenIds = new Set<string>();
  let hadInvalidData = false;

  for (const entry of rawRecords) {
    if (!isValidPendingTreeRecord(entry, seenIds)) {
      hadInvalidData = true;
      continue;
    }
    const id = entry.id.trim();
    seenIds.add(id);
    submissions.push({
      id,
      location: [entry.location[0], entry.location[1]],
      description: entry.description.trim(),
      status: pendingTreeStatus,
      photo: entry.photo,
      photoName: typeof entry.photoName === 'string' && entry.photoName.trim() ? entry.photoName : 'tree-photo',
      photoType: entry.photo.type,
      photoSize: entry.photo.size,
      createdAt: entry.createdAt,
    });
  }

  submissions.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return { submissions, hadInvalidData };
}

export async function loadPendingTrees(): Promise<PendingTreeLoadResult> {
  try {
    const rawRecords = await readAllFromStore(
      observedTreesDbName,
      observedTreesDbVersion,
      observedTreesStoreName,
      upgradePendingTreesDb
    );
    const { submissions, hadInvalidData } = normalizePendingTreeRecords(rawRecords);
    return { submissions, hadInvalidData, storageError: false };
  } catch {
    return { submissions: [], hadInvalidData: false, storageError: true };
  }
}

export async function addPendingTree(submission: PendingTreeSubmission): Promise<SaveStorageResult> {
  if (!isValidPendingTreeRecord(submission)) {
    return { ok: false, reason: 'unavailable' };
  }
  return writeToStore(
    observedTreesDbName,
    observedTreesDbVersion,
    observedTreesStoreName,
    upgradePendingTreesDb,
    submission,
    'put'
  );
}

export async function deletePendingTree(id: string): Promise<boolean> {
  return deleteFromStore(
    observedTreesDbName,
    observedTreesDbVersion,
    observedTreesStoreName,
    upgradePendingTreesDb,
    id
  );
}

export function createPendingTreeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `pending-tree-${crypto.randomUUID()}`;
  }
  return `pending-tree-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
