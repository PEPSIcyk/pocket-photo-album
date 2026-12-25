import { describe, expect, it } from 'vitest';
import { createSampleAlbum } from '../../src/data/sampleAlbum';
import {
  createDefaultPhoto,
  deletePhotoFromAlbum,
  flattenPhotos,
  insertPhotoIntoAlbum,
  MAX_PHOTOS_PER_PAGE,
  movePhotoInAlbum,
  updateCoverInAlbum,
  updatePhotoInAlbum,
  validateAlbumData,
} from '../../src/services/albumOps';
import { HANDWRITING_FONTS, getFontFamily } from '../../src/constants/fonts';

describe('albumOps', () => {
  it('ships a valid 4-page 10-photo sample album with 2-3 photos per page', () => {
    const sample = createSampleAlbum();
    expect(sample.pages).toHaveLength(4);
    const total = sample.pages.reduce((sum, page) => sum + page.photos.length, 0);
    expect(total).toBe(10);
    sample.pages.forEach((page) => {
      expect(page.photos.length).toBeGreaterThanOrEqual(2);
      expect(page.photos.length).toBeLessThanOrEqual(MAX_PHOTOS_PER_PAGE);
    });
    expect(HANDWRITING_FONTS.length).toBeGreaterThanOrEqual(5);
    expect(getFontFamily('unknown-font')).toContain('Ma Shan Zheng');
  });

  it('inserts new photos into pages with < 3 photos or appends a new page when full', () => {
    const sample = createSampleAlbum();
    // Sample page capacities: [3, 3, 2, 2]
    const p11 = createDefaultPhoto({
      id: 'new-11',
      imageUrl: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
      caption: '新增第 11 张',
    });
    const res1 = insertPhotoIntoAlbum(sample, p11);
    expect(res1.pageIndex).toBe(2); // First page with < 3 photos
    expect(res1.album.pages[2].photos).toHaveLength(3);

    const p12 = createDefaultPhoto({
      id: 'new-12',
      imageUrl: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
      caption: '新增第 12 张',
    });
    const res2 = insertPhotoIntoAlbum(res1.album, p12, 3);
    expect(res2.pageIndex).toBe(3);
    expect(res2.album.pages[3].photos).toHaveLength(3);

    // Now all 4 pages have 3 photos; inserting another appends page 5
    const p13 = createDefaultPhoto({
      id: 'new-13',
      imageUrl: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
      caption: '新增第 13 张',
    });
    const res3 = insertPhotoIntoAlbum(res2.album, p13, 0);
    expect(res3.pageIndex).toBe(4);
    expect(res3.album.pages).toHaveLength(5);
    expect(res3.album.pages[4].photos).toHaveLength(1);
    res3.album.pages.forEach((p) => {
      expect(p.photos.length).toBeLessThanOrEqual(MAX_PHOTOS_PER_PAGE);
    });
  });

  it('updates photo fields including fontId, caption, diaryText, and cover', () => {
    const sample = createSampleAlbum();
    const updated = updatePhotoInAlbum(sample, 'photo-1', {
      caption: '改写标题',
      diaryText: '改写背面日记',
      fontId: 'zcool-kuaile',
      weather: 'rainy',
      tiltDeg: 10, // should clamp to 3.5
    });
    const first = updated.pages[0].photos[0];
    expect(first.caption).toBe('改写标题');
    expect(first.diaryText).toBe('改写背面日记');
    expect(first.fontId).toBe('zcool-kuaile');
    expect(first.weather).toBe('rainy');
    expect(first.tiltDeg).toBe(3.5);

    const coverUpdated = updateCoverInAlbum(updated, {
      title: '我们的 2025',
      subtitle: 'forever young',
    });
    expect(coverUpdated.cover.title).toBe('我们的 2025');
    expect(coverUpdated.cover.subtitle).toBe('forever young');
    expect(coverUpdated.cover.headerTitle).toBe('我们的碎片 · pieces of us');
  });

  it('moves photos across and within pages while preserving <= 3 photos per page', () => {
    const sample = createSampleAlbum();
    // Move photo-4 (first photo on page 1, flat index 3) to prev (page 0, flat index 2)
    const movedPrev = movePhotoInAlbum(sample, 'photo-4', 'prev');
    expect(movedPrev.pageIndex).toBe(0);
    expect(movedPrev.album.pages[0].photos.map((p) => p.id)).toEqual([
      'photo-1',
      'photo-2',
      'photo-4',
    ]);
    expect(movedPrev.album.pages[1].photos[0].id).toBe('photo-3');

    // Move photo-1 to end (index 9 -> page 3)
    const movedEnd = movePhotoInAlbum(movedPrev.album, 'photo-1', 99);
    expect(movedEnd.pageIndex).toBe(3);
    const flat = flattenPhotos(movedEnd.album);
    expect(flat[flat.length - 1].photo.id).toBe('photo-1');
    movedEnd.album.pages.forEach((p) => {
      expect(p.photos.length).toBeLessThanOrEqual(MAX_PHOTOS_PER_PAGE);
    });
  });

  it('deletes photos cleanly and retains 1 empty page if all photos are deleted', () => {
    let album = createSampleAlbum();
    const allIds = flattenPhotos(album).map((e) => e.photo.id);
    for (const id of allIds) {
      album = deletePhotoFromAlbum(album, id);
    }
    expect(album.pages).toHaveLength(1);
    expect(album.pages[0].photos).toHaveLength(0);

    // Inserting into empty album refills page 0
    const next = insertPhotoIntoAlbum(
      album,
      createDefaultPhoto({
        id: 'reborn-1',
        imageUrl: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
      }),
    );
    expect(next.pageIndex).toBe(0);
    expect(next.album.pages[0].photos).toHaveLength(1);
  });

  it('validates and sanitizes imported album payloads and splits >3-photo pages', () => {
    const sample = createSampleAlbum();
    const oversized = {
      ...sample,
      pages: [
        {
          id: 'big-page',
          photos: [
            sample.pages[0].photos[0],
            sample.pages[0].photos[1],
            sample.pages[0].photos[2],
            sample.pages[1].photos[0],
          ],
          decorSeed: 0,
        },
      ],
    };
    const validated = validateAlbumData(oversized);
    expect(validated.pages).toHaveLength(2);
    expect(validated.pages[0].photos).toHaveLength(3);
    expect(validated.pages[1].photos).toHaveLength(1);

    expect(() => validateAlbumData({ bad: true })).toThrow();
  });
});
