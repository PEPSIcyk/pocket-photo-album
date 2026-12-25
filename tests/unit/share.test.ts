import { describe, expect, it } from 'vitest';
import { createSampleAlbum } from '../../src/data/sampleAlbum';
import {
  createDefaultPhoto,
  insertPhotoIntoAlbum,
  updateCoverInAlbum,
  updatePhotoInAlbum,
} from '../../src/services/albumOps';
import {
  decodeShareHash,
  encodeShareUrl,
  MAX_SAFE_SHARE_HASH_CHARS,
  parseAlbumFile,
  serializeAlbumFile,
  SHARE_LINK_WARN_CHARS,
} from '../../src/services/share';
import {
  compressImageFile,
  downscaleDataUrlForLink,
  ImageProcessError,
} from '../../src/utils/image';

describe('share codec & portable file export/import', () => {
  it('encodes and decodes full album via #share= URL hash cleanly', async () => {
    const sample = createSampleAlbum();
    const edited = updateCoverInAlbum(
      updatePhotoInAlbum(sample, 'photo-1', {
        caption: '分享测试标题',
        diaryText: '分享测试手写日记',
        fontId: 'zhi-mang-xing',
      }),
      { title: '专属共享相册' },
    );
    const withPhoto = insertPhotoIntoAlbum(
      edited,
      createDefaultPhoto({
        id: 'shared-photo',
        imageUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/',
        caption: '新拍的照片',
        fontId: 'long-cang',
      }),
    ).album;

    const encoded = await encodeShareUrl(withPhoto, 'http://localhost:5173/#old');
    expect(encoded.url.startsWith('http://localhost:5173/#share=')).toBe(true);
    expect(encoded.compressedLength).toBeGreaterThan(100);
    expect(encoded.exceedsChatLinkWarning).toBe(
      encoded.compressedLength > SHARE_LINK_WARN_CHARS,
    );

    const hashPart = encoded.url.slice(encoded.url.indexOf('#'));
    const decoded = decodeShareHash(hashPart);
    expect(decoded).not.toBeNull();
    expect('album' in decoded!).toBe(true);
    if (decoded && 'album' in decoded) {
      expect(decoded.album.cover.title).toBe('专属共享相册');
      expect(decoded.album.pages[0].photos[0].caption).toBe('分享测试标题');
      expect(decoded.album.pages[0].photos[0].fontId).toBe('zhi-mang-xing');
      const found = decoded.album.pages
        .flatMap((p) => p.photos)
        .find((p) => p.id === 'shared-photo');
      expect(found?.fontId).toBe('long-cang');
    }
  });

  it('keeps bundled SVG data URLs intact without rasterization during compact fallback', async () => {
    const sample = createSampleAlbum();
    const originalSvgUrl = sample.pages[0].photos[0].imageUrl;
    expect(await downscaleDataUrlForLink(originalSvgUrl)).toBe(originalSvgUrl);

    // Generate incompressible high-entropy text to exceed MAX_SAFE_SHARE_HASH_CHARS
    let seed = 1337;
    const chunks: string[] = [];
    for (let i = 0; i < 420_000; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      chunks.push(String.fromCharCode(65 + (seed % 26)));
    }
    const bigAlbum = updatePhotoInAlbum(sample, 'photo-2', {
      diaryText: chunks.join(''),
    });
    const result = await encodeShareUrl(bigAlbum, 'http://localhost:5173/');
    expect(result.compressedLength).toBeGreaterThan(MAX_SAFE_SHARE_HASH_CHARS);
    expect(result.exceedsChatLinkWarning).toBe(true);
    const decoded = decodeShareHash(result.url.slice(result.url.indexOf('#')));
    expect(decoded && 'album' in decoded).toBe(true);
    if (decoded && 'album' in decoded) {
      expect(decoded.album.pages[0].photos[0].imageUrl).toBe(originalSvgUrl);
    }
  });

  it('rejects non-image files cleanly via ImageProcessError', async () => {
    const badFile = new File(['hello'], 'note.txt', { type: 'text/plain' });
    await expect(compressImageFile(badFile)).rejects.toBeInstanceOf(
      ImageProcessError,
    );
  });

  it('returns null when #share= is absent and { error } when hash is corrupted/truncated', () => {
    expect(decodeShareHash('')).toBeNull();
    expect(decodeShareHash('#section-1')).toBeNull();

    const emptyShare = decodeShareHash('#share=');
    expect(emptyShare && 'error' in emptyShare).toBe(true);

    const brokenShare = decodeShareHash('#share=INVALID_TRUNCATED_PAYLOAD_123');
    expect(brokenShare && 'error' in brokenShare).toBe(true);
  });

  it('serializes and parses .pocketalbum.json files and rejects invalid files', () => {
    const sample = createSampleAlbum();
    const fileContent = serializeAlbumFile(sample);
    const parsed = parseAlbumFile(fileContent);
    expect(parsed.cover.title).toBe(sample.cover.title);
    expect(parsed.pages).toHaveLength(sample.pages.length);

    expect(() => parseAlbumFile('')).toThrow();
    expect(() => parseAlbumFile('{not-json')).toThrow();
    expect(() =>
      parseAlbumFile(JSON.stringify({ format: 'wrong', album: sample })),
    ).toThrow();
  });
});
