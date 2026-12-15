import { isValidEntryDate } from '@/lib/formatters';
import { allowedImageTypeSet, maxPendingTreePhotoBytes } from '@/lib/imageValidation';
import {
  deleteFromStore,
  readAllFromStore,
  writeToStore,
  type SaveStorageResult,
} from './indexedDb';

export const treeStoriesDbName = 'tanta-green-guide-stories';
export const treeStoriesStoreName = 'treeStories';
export const treeStoriesDbVersion = 1;

export interface TreeStoryEntry {
  id: string;
  treeId: string;
  story: string;
  entryDate: string;
  createdAt: string;
  photo: Blob | null;
  photoName: string;
  photoType: string;
  photoSize: number;
}

export interface TreeStoryLoadResult {
  entries: TreeStoryEntry[];
  hadInvalidData: boolean;
  storageError: boolean;
}

function upgradeStoriesDb(db: IDBDatabase) {
  if (!db.objectStoreNames.contains(treeStoriesStoreName)) {
    const store = db.createObjectStore(treeStoriesStoreName, { keyPath: 'id' });
    store.createIndex('byTreeId', 'treeId', { unique: false });
  }
}

export function isValidTreeStoryRecord(
  entry: unknown,
  seenIds?: Set<string>
): entry is TreeStoryEntry {
  if (!entry || typeof entry !== 'object') return false;
  const candidate = entry as Record<string, unknown>;
  const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
  const treeId = typeof candidate.treeId === 'string' ? candidate.treeId.trim() : '';
  const story = typeof candidate.story === 'string' ? candidate.story.trim() : '';
  const createdAt = typeof candidate.createdAt === 'string' ? candidate.createdAt : '';
  const photo = candidate.photo;

  if (
    !id ||
    seenIds?.has(id) ||
    !treeId ||
    !story ||
    !isValidEntryDate(candidate.entryDate) ||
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

export function normalizeTreeStoryRecords(rawRecords: unknown[]): {
  entries: TreeStoryEntry[];
  hadInvalidData: boolean;
} {
  const entries: TreeStoryEntry[] = [];
  const seenIds = new Set<string>();
  let hadInvalidData = false;

  for (const entry of rawRecords) {
    if (!isValidTreeStoryRecord(entry, seenIds)) {
      hadInvalidData = true;
      continue;
    }
    const id = entry.id.trim();
    seenIds.add(id);
    entries.push({
      id,
      treeId: entry.treeId.trim(),
      story: entry.story.trim(),
      entryDate: entry.entryDate,
      createdAt: entry.createdAt,
      photo: entry.photo,
      photoName: entry.photo
        ? typeof entry.photoName === 'string' && entry.photoName.trim()
          ? entry.photoName
          : 'tree-growth-photo'
        : '',
      photoType: entry.photo ? entry.photo.type : '',
      photoSize: entry.photo ? entry.photo.size : 0,
    });
  }

  entries.sort((a, b) => {
    const dateDiff = a.entryDate.localeCompare(b.entryDate);
    if (dateDiff !== 0) return dateDiff;
    return Date.parse(a.createdAt) - Date.parse(b.createdAt);
  });

  return { entries, hadInvalidData };
}

export async function loadTreeStories(): Promise<TreeStoryLoadResult> {
  try {
    const rawRecords = await readAllFromStore(
      treeStoriesDbName,
      treeStoriesDbVersion,
      treeStoriesStoreName,
      upgradeStoriesDb
    );
    const { entries, hadInvalidData } = normalizeTreeStoryRecords(rawRecords);
    return { entries, hadInvalidData, storageError: false };
  } catch {
    return { entries: [], hadInvalidData: false, storageError: true };
  }
}

export async function addTreeStory(entry: TreeStoryEntry): Promise<SaveStorageResult> {
  if (!isValidTreeStoryRecord(entry)) {
    return { ok: false, reason: 'unavailable' };
  }
  return writeToStore(
    treeStoriesDbName,
    treeStoriesDbVersion,
    treeStoriesStoreName,
    upgradeStoriesDb,
    entry,
    'put'
  );
}

export async function deleteTreeStory(id: string): Promise<boolean> {
  return deleteFromStore(
    treeStoriesDbName,
    treeStoriesDbVersion,
    treeStoriesStoreName,
    upgradeStoriesDb,
    id
  );
}

export function createTreeStoryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `story-${crypto.randomUUID()}`;
  }
  return `story-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
