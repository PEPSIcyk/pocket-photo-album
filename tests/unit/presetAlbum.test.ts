import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSampleAlbum } from '../../src/data/sampleAlbum';
import {
  createDefaultPhoto,
  flattenPhotos,
  MAX_PHOTOS_PER_PAGE,
  mergeAlbumsPreserveLocal,
} from '../../src/services/albumOps';
import { fetchPublishedPresetAlbum } from '../../src/services/presetAlbum';

const TINY_IMAGE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('mergeAlbumsPreserveLocal', () => {
  it('merges only new photos from published album and keeps local additions intact', () => {
    const base = createSampleAlbum();
    const localOnlyPhoto = createDefaultPhoto({
      id: 'local-only-1',
      imageUrl: TINY_IMAGE,
      caption: '伴侣新加的照片',
    });
    const localAlbum = {
      ...base,
      pages: [
        ...base.pages.slice(0, -1),
        {
          ...base.pages[base.pages.length - 1],
          photos: [...base.pages[base.pages.length - 1].photos, localOnlyPhoto],
        },
      ],
    };

    const pubNew1 = createDefaultPhoto({
      id: 'pub-new-1',
      imageUrl: TINY_IMAGE,
      caption: '发布版新增 1',
    });
    const pubNew2 = createDefaultPhoto({
      id: 'pub-new-2',
      imageUrl: TINY_IMAGE,
      caption: '发布版新增 2',
    });
    const pubNew3 = createDefaultPhoto({
      id: 'pub-new-3',
      imageUrl: TINY_IMAGE,
      caption: '发布版新增 3',
    });
    const publishedAlbum = {
      ...base,
      pages: [
        ...base.pages,
        {
          id: 'pub-page-extra',
          title: '新的一页',
          photos: [pubNew1, pubNew2, pubNew3],
          decorSeed: 9,
        },
      ],
    };

    const result = mergeAlbumsPreserveLocal(localAlbum, publishedAlbum);
    expect(result.addedCount).toBe(3);

    const mergedIds = new Set(flattenPhotos(result.album).map((e) => e.photo.id));
    expect(mergedIds.has('local-only-1')).toBe(true);
    expect(mergedIds.has('pub-new-1')).toBe(true);
    expect(mergedIds.has('pub-new-2')).toBe(true);
    expect(mergedIds.has('pub-new-3')).toBe(true);

    for (const page of result.album.pages) {
      expect(page.photos.length).toBeLessThanOrEqual(MAX_PHOTOS_PER_PAGE);
    }
  });

  it('returns addedCount 0 when all published photos already exist locally', () => {
    const base = createSampleAlbum();
    const result = mergeAlbumsPreserveLocal(base, base);
    expect(result.addedCount).toBe(0);
    expect(flattenPhotos(result.album).length).toBe(flattenPhotos(base).length);
  });
});

describe('fetchPublishedPresetAlbum', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when sentinel file sets useBuiltInSample=true', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          format: 'pocket-photo-album',
          schemaVersion: 1,
          exportedAt: 0,
          useBuiltInSample: true,
        }),
      }),
    );

    const res = await fetchPublishedPresetAlbum();
    expect(res).toBeNull();
  });

  it('returns validated album and exportedAt for a published envelope', async () => {
    const sample = createSampleAlbum();
    const exportedAt = 1798200000000;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          format: 'pocket-photo-album',
          schemaVersion: 1,
          exportedAt,
          album: sample,
        }),
      }),
    );

    const res = await fetchPublishedPresetAlbum();
    expect(res).not.toBeNull();
    expect(res?.exportedAt).toBe(exportedAt);
    expect(res?.album.cover.title).toBe(sample.cover.title);
  });

  it('returns null cleanly on 404 or network failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      }),
    );
    expect(await fetchPublishedPresetAlbum()).toBeNull();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('offline')),
    );
    expect(await fetchPublishedPresetAlbum()).toBeNull();
  });
});
