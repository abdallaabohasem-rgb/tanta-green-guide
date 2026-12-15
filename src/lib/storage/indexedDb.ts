export type SaveStorageResult =
  | { ok: true }
  | { ok: false; reason: 'quota' | 'unavailable' };

export function openIndexedDb(
  dbName: string,
  version: number,
  onUpgrade: (db: IDBDatabase) => void
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(dbName, version);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      onUpgrade(request.result);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error ?? new Error(`Failed to open ${dbName}`));
    request.onblocked = () => reject(new Error(`Blocked opening ${dbName}`));
  });
}

export async function readAllFromStore(
  dbName: string,
  version: number,
  storeName: string,
  onUpgrade: (db: IDBDatabase) => void
): Promise<unknown[]> {
  let db: IDBDatabase | null = null;
  try {
    db = await openIndexedDb(dbName, version, onUpgrade);
    const database = db;
    return await new Promise<unknown[]>((resolve, reject) => {
      const tx = database.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
      request.onerror = () => reject(request.error ?? new Error(`Failed reading ${storeName}`));
      tx.onabort = () => reject(tx.error ?? new Error(`Read transaction aborted on ${storeName}`));
    });
  } finally {
    db?.close();
  }
}

export async function writeToStore<T>(
  dbName: string,
  version: number,
  storeName: string,
  onUpgrade: (db: IDBDatabase) => void,
  record: T,
  mode: 'put' | 'add' = 'put'
): Promise<SaveStorageResult> {
  let db: IDBDatabase | null = null;
  try {
    db = await openIndexedDb(dbName, version, onUpgrade);
    const database = db;
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      if (mode === 'add') store.add(record);
      else store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error(`Failed writing ${storeName}`));
      tx.onabort = () => reject(tx.error ?? new Error(`Write transaction aborted on ${storeName}`));
    });
    return { ok: true };
  } catch (error) {
    const errorName = error && typeof error === 'object' && 'name' in error ? String(error.name) : '';
    return { ok: false, reason: errorName === 'QuotaExceededError' ? 'quota' : 'unavailable' };
  } finally {
    db?.close();
  }
}

export async function deleteFromStore(
  dbName: string,
  version: number,
  storeName: string,
  onUpgrade: (db: IDBDatabase) => void,
  id: string
): Promise<boolean> {
  let db: IDBDatabase | null = null;
  try {
    db = await openIndexedDb(dbName, version, onUpgrade);
    const database = db;
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error(`Failed deleting from ${storeName}`));
      tx.onabort = () => reject(tx.error ?? new Error(`Delete transaction aborted on ${storeName}`));
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}
