import LZString from 'lz-string';
import type { AlbumData } from '../types/album';
import { downscaleDataUrlForLink } from '../utils/image';
import { validateAlbumData } from './albumOps';

export const SHARE_LINK_WARN_CHARS = 65_536;
export const MAX_SAFE_SHARE_HASH_CHARS = 240_000;
const HARD_MAX_SHARE_HASH_CHARS = 1_500_000;
const SHARE_HASH_PREFIX = '#share=';

export interface ShareEnvelope {
  format: 'pocket-photo-album';
  schemaVersion: 1;
  exportedAt: number;
  album: AlbumData;
}

export class ShareTooLargeError extends Error {
  constructor(
    message = '相册照片较多导致分享链接过长，建议直接导出 .pocketalbum.json 文件发送给对方导入',
  ) {
    super(message);
    this.name = 'ShareTooLargeError';
  }
}

export interface EncodeShareUrlResult {
  url: string;
  compressedLength: number;
  usedCompactImages: boolean;
  exceedsChatLinkWarning: boolean;
}

function buildEnvelope(album: AlbumData): ShareEnvelope {
  return {
    format: 'pocket-photo-album',
    schemaVersion: 1,
    exportedAt: Date.now(),
    album,
  };
}

function stripHashFromUrl(baseUrl: string): string {
  const hashIndex = baseUrl.indexOf('#');
  return hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;
}

async function createCompactAlbumClone(album: AlbumData): Promise<AlbumData> {
  const compactPages = await Promise.all(
    album.pages.map(async (page) => ({
      ...page,
      photos: await Promise.all(
        page.photos.map(async (photo) => ({
          ...photo,
          imageUrl: await downscaleDataUrlForLink(photo.imageUrl, 480, 0.58),
        })),
      ),
    })),
  );

  return {
    ...album,
    pages: compactPages,
  };
}

export async function encodeShareUrl(
  album: AlbumData,
  baseUrl: string,
): Promise<EncodeShareUrlResult> {
  const cleanBase = stripHashFromUrl(baseUrl);
  const fullPayload = JSON.stringify(buildEnvelope(album));
  let compressed = LZString.compressToEncodedURIComponent(fullPayload);
  let usedCompactImages = false;

  if (compressed.length > MAX_SAFE_SHARE_HASH_CHARS) {
    const compactAlbum = await createCompactAlbumClone(album);
    const compactPayload = JSON.stringify(buildEnvelope(compactAlbum));
    const compactCompressed =
      LZString.compressToEncodedURIComponent(compactPayload);
    if (compactCompressed.length < compressed.length) {
      compressed = compactCompressed;
      usedCompactImages = true;
    }
  }

  if (compressed.length > HARD_MAX_SHARE_HASH_CHARS) {
    throw new ShareTooLargeError();
  }

  return {
    url: `${cleanBase}${SHARE_HASH_PREFIX}${compressed}`,
    compressedLength: compressed.length,
    usedCompactImages,
    exceedsChatLinkWarning: compressed.length > SHARE_LINK_WARN_CHARS,
  };
}

function extractValidatedAlbumFromEnvelope(parsed: unknown): AlbumData {
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    'format' in parsed &&
    'album' in parsed
  ) {
    const env = parsed as Partial<ShareEnvelope>;
    if (env.format !== 'pocket-photo-album') {
      throw new Error('分享文件格式不正确，请选择有效的相册文件');
    }
    return validateAlbumData(env.album);
  }

  // Also tolerate raw AlbumData if someone passes serialized album object
  return validateAlbumData(parsed);
}

export function decodeShareHash(
  hash: string,
): { album: AlbumData } | { error: string } | null {
  if (!hash || !hash.includes(SHARE_HASH_PREFIX)) {
    return null;
  }

  const startIdx = hash.indexOf(SHARE_HASH_PREFIX);
  let encoded = hash.slice(startIdx + SHARE_HASH_PREFIX.length);
  const ampIndex = encoded.indexOf('&');
  if (ampIndex >= 0) {
    encoded = encoded.slice(0, ampIndex);
  }

  if (!encoded || encoded.trim().length === 0) {
    return { error: '分享链接已损坏或被截断，已为您加载本地相册' };
  }

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) {
      return { error: '分享链接已损坏或被截断，已为您加载本地相册' };
    }
    const parsed: unknown = JSON.parse(json);
    const album = extractValidatedAlbumFromEnvelope(parsed);
    return { album };
  } catch {
    return { error: '分享链接已损坏或被截断，已为您加载本地相册' };
  }
}

export function serializeAlbumFile(album: AlbumData): string {
  return JSON.stringify(buildEnvelope(album), null, 2);
}

export function parseAlbumFile(text: string): AlbumData {
  if (!text || text.trim().length === 0) {
    throw new Error('文件内容为空，无法导入相册');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('无法解析相册文件，请确认选择的是有效的 .pocketalbum.json 文件');
  }

  return extractValidatedAlbumFromEnvelope(parsed);
}
