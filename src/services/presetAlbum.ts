import type { AlbumData } from '../types/album';
import { validateAlbumData } from './albumOps';

const LAST_SYNCED_KEY = 'pocket_photo_album_preset_synced_at_v1';
const DISMISSED_KEY = 'pocket_photo_album_preset_dismissed_at_v1';

export interface PublishedPresetAlbum {
  album: AlbumData;
  exportedAt: number;
}

interface RawPresetEnvelope {
  format?: unknown;
  schemaVersion?: unknown;
  exportedAt?: unknown;
  useBuiltInSample?: unknown;
  album?: unknown;
}

export async function fetchPublishedPresetAlbum(): Promise<PublishedPresetAlbum | null> {
  if (typeof fetch !== 'function') {
    return null;
  }

  try {
    const response = await fetch('./default-album.json', {
      cache: 'no-cache',
    });
    if (!response.ok) {
      return null;
    }

    const parsed: unknown = await response.json();
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const env = parsed as RawPresetEnvelope;
    if (env.useBuiltInSample === true) {
      return null;
    }

    const exportedAt =
      typeof env.exportedAt === 'number' && Number.isFinite(env.exportedAt)
        ? env.exportedAt
        : 0;
    if (exportedAt <= 0) {
      return null;
    }

    if (env.format !== 'pocket-photo-album' || !env.album) {
      return null;
    }

    const album = validateAlbumData(env.album);
    return { album, exportedAt };
  } catch {
    return null;
  }
}

function readTimestamp(key: string): number {
  try {
    if (typeof localStorage === 'undefined') {
      return 0;
    }
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

function writeTimestamp(key: string, ts: number): void {
  try {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(key, String(Math.max(0, Math.floor(ts))));
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function getLastSyncedPresetAt(): number {
  return readTimestamp(LAST_SYNCED_KEY);
}

export function setLastSyncedPresetAt(ts: number): void {
  writeTimestamp(LAST_SYNCED_KEY, ts);
}

export function getDismissedPresetAt(): number {
  return readTimestamp(DISMISSED_KEY);
}

export function setDismissedPresetAt(ts: number): void {
  writeTimestamp(DISMISSED_KEY, ts);
}
