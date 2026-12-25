import type { AlbumData } from '../types/album';
import { validateAlbumData } from './albumOps';

const DB_NAME = 'pocket_photo_album_db';
const DB_VERSION = 1;
const STORE_NAME = 'albums';
const ACTIVE_KEY = 'active-album';
const LS_FALLBACK_KEY = 'pocket_photo_album_fallback_v1';

export class StorageWriteError extends Error {
  constructor(
    message = '本地存储空间不足或受限，建议立即导出 .pocketalbum.json 备份',
  ) {
    super(message);
    this.name = 'StorageWriteError';
  }
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('无法打开本地数据库'));
    } catch (err) {
      reject(err);
    }
  });
}

function readFromLocalStorage(): AlbumData | null {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return validateAlbumData(parsed);
  } catch {
    return null;
  }
}

function writeToLocalStorage(album: AlbumData): void {
  try {
    if (typeof localStorage === 'undefined') {
      throw new StorageWriteError();
    }
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(album));
  } catch (err) {
    if (err instanceof StorageWriteError) {
      throw err;
    }
    throw new StorageWriteError();
  }
}

export async function loadAlbum(): Promise<AlbumData | null> {
  if (!hasIndexedDb()) {
    return readFromLocalStorage();
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    const result = await new Promise<unknown>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(ACTIVE_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
    if (!result) {
      return null;
    }
    return validateAlbumData(result);
  } catch {
    return readFromLocalStorage();
  } finally {
    db?.close();
  }
}

export async function saveAlbum(album: AlbumData): Promise<void> {
  if (!hasIndexedDb()) {
    writeToLocalStorage(album);
    return;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(album, ACTIVE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error ?? new Error('事务中止'));
    });
  } catch {
    throw new StorageWriteError();
  } finally {
    db?.close();
  }
}

export async function resetAlbum(sample: AlbumData): Promise<AlbumData> {
  const cloned: AlbumData = JSON.parse(JSON.stringify(sample));
  cloned.updatedAt = Date.now();
  await saveAlbum(cloned);
  return cloned;
}

export async function clearStorage(): Promise<void> {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LS_FALLBACK_KEY);
    }
  } catch {
    // ignore restricted storage errors during clear
  }

  if (!hasIndexedDb()) {
    return;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(ACTIVE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore errors when clearing test storage
  } finally {
    db?.close();
  }
}
