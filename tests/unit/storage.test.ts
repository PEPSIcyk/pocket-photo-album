import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createSampleAlbum } from '../../src/data/sampleAlbum';
import {
  createDefaultPhoto,
  insertPhotoIntoAlbum,
  updatePhotoInAlbum,
} from '../../src/services/albumOps';
import {
  clearStorage,
  loadAlbum,
  resetAlbum,
  saveAlbum,
  StorageWriteError,
} from '../../src/services/storage';

describe('storage (IndexedDB)', () => {
  beforeEach(async () => {
    await clearStorage();
  });

  it('returns null when database has no saved album', async () => {
    const loaded = await loadAlbum();
    expect(loaded).toBeNull();
  });

  it('persists and restores inserted photos, text edits, and font choices', async () => {
    const sample = createSampleAlbum();
    const inserted = insertPhotoIntoAlbum(
      sample,
      createDefaultPhoto({
        id: 'custom-photo-1',
        imageUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
        caption: '雨后巷口',
        diaryText: '地面反射着暖黄路灯',
        fontId: 'liu-jian-mao-cao',
      }),
    );
    const updated = updatePhotoInAlbum(inserted.album, 'photo-1', {
      caption: '草莓蛋糕双倍甜',
      fontId: 'zcool-kuaile',
    });

    await saveAlbum(updated);
    const restored = await loadAlbum();
    expect(restored).not.toBeNull();
    expect(restored!.pages[0].photos[0].caption).toBe('草莓蛋糕双倍甜');
    expect(restored!.pages[0].photos[0].fontId).toBe('zcool-kuaile');

    const restoredCustom = restored!.pages
      .flatMap((p) => p.photos)
      .find((p) => p.id === 'custom-photo-1');
    expect(restoredCustom?.diaryText).toBe('地面反射着暖黄路灯');
    expect(restoredCustom?.fontId).toBe('liu-jian-mao-cao');
  });

  it('resets back to sample album cleanly', async () => {
    const sample = createSampleAlbum();
    const modified = updatePhotoInAlbum(sample, 'photo-1', {
      caption: '临时修改',
    });
    await saveAlbum(modified);

    const reset = await resetAlbum(createSampleAlbum());
    expect(reset.pages[0].photos[0].caption).toBe('草莓蛋糕与你 · 05.18');
    const reloaded = await loadAlbum();
    expect(reloaded!.pages[0].photos[0].caption).toBe('草莓蛋糕与你 · 05.18');
  });

  it('throws StorageWriteError when IndexedDB write fails', async () => {
    const sample = createSampleAlbum();
    const openSpy = vi
      .spyOn(indexedDB, 'open')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    await expect(saveAlbum(sample)).rejects.toBeInstanceOf(StorageWriteError);
    openSpy.mockRestore();
  });
});
