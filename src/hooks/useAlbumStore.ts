import { useCallback, useEffect, useRef, useState } from 'react';
import { createSampleAlbum } from '../data/sampleAlbum';
import {
  createDefaultPhoto,
  deletePhotoFromAlbum,
  flattenPhotos,
  insertPhotoIntoAlbum,
  mergeAlbumsPreserveLocal,
  movePhotoInAlbum,
  updateCoverInAlbum,
  updatePhotoInAlbum,
} from '../services/albumOps';
import {
  fetchPublishedPresetAlbum,
  getDismissedPresetAt,
  getLastSyncedPresetAt,
  setDismissedPresetAt,
  setLastSyncedPresetAt,
  type PublishedPresetAlbum,
} from '../services/presetAlbum';
import { decodeShareHash } from '../services/share';
import { loadAlbum, resetAlbum, saveAlbum, StorageWriteError } from '../services/storage';
import type { AlbumCover, AlbumData, PhotoItem } from '../types/album';

export interface UseAlbumStoreResult {
  album: AlbumData;
  isLoading: boolean;
  isSharePreview: boolean;
  pendingPresetUpdate: PublishedPresetAlbum | null;
  toastMessage: string | null;
  dismissToast: () => void;
  showToast: (msg: string) => void;
  mode: 'cover' | 'book';
  setMode: (mode: 'cover' | 'book') => void;
  currentPageIndex: number;
  setCurrentPageIndex: (index: number) => void;
  liftedPhotoId: string | null;
  isFlipped: boolean;
  liftPhoto: (photoId: string) => void;
  putBackPhoto: () => void;
  toggleFlip: () => void;
  stepLiftedPhoto: (delta: -1 | 1, isSpreadMode: boolean) => void;
  insertPhoto: (
    partial: Partial<PhotoItem> & { imageUrl: string },
    targetPageIndex?: number,
  ) => Promise<void>;
  replacePhoto: (photoId: string, imageUrl: string) => Promise<void>;
  updatePhoto: (photoId: string, patch: Partial<PhotoItem>) => Promise<void>;
  deletePhoto: (photoId: string) => Promise<void>;
  movePhoto: (
    photoId: string,
    directionOrIndex: 'prev' | 'next' | number,
    isSpreadMode: boolean,
  ) => Promise<void>;
  updateCover: (patch: Partial<AlbumCover>) => Promise<void>;
  resetToSample: () => Promise<void>;
  importAlbum: (nextAlbum: AlbumData) => Promise<boolean>;
  acceptSharePreview: () => Promise<void>;
  exitSharePreview: () => Promise<void>;
  mergePresetUpdate: () => Promise<void>;
  replaceWithPresetUpdate: () => Promise<void>;
  dismissPresetUpdate: () => void;
}

function clearShareHashFromUrl(): void {
  if (typeof window === 'undefined' || typeof window.history?.replaceState !== 'function') {
    return;
  }
  if (window.location.hash && window.location.hash.includes('share=')) {
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', cleanUrl);
  }
}

export function useAlbumStore(): UseAlbumStoreResult {
  const [album, setAlbum] = useState<AlbumData>(() => createSampleAlbum());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSharePreview, setIsSharePreview] = useState<boolean>(false);
  const [pendingPresetUpdate, setPendingPresetUpdate] =
    useState<PublishedPresetAlbum | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<'cover' | 'book'>('cover');
  const [currentPageIndex, setCurrentPageIndexState] = useState<number>(0);
  const [liftedPhotoId, setLiftedPhotoId] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const albumRef = useRef<AlbumData>(album);
  albumRef.current = album;

  const isSharePreviewRef = useRef<boolean>(isSharePreview);
  isSharePreviewRef.current = isSharePreview;

  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(msg);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToastMessage(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const persistIfLocal = useCallback(
    async (nextAlbum: AlbumData) => {
      if (isSharePreviewRef.current) {
        return;
      }
      try {
        await saveAlbum(nextAlbum);
      } catch (err) {
        if (err instanceof StorageWriteError) {
          showToast(err.message);
        } else {
          showToast('本地保存失败，建议立即导出 .pocketalbum.json 备份');
        }
      }
    },
    [showToast],
  );

  const initializeFromLocationAndStorage = useCallback(
    async (cancelledRef: { current: boolean }) => {
      setIsLoading(true);
      try {
        const currentHash = typeof window !== 'undefined' ? window.location.hash : '';
        const shareResult = decodeShareHash(currentHash);
        const [localAlbum, publishedPreset] = await Promise.all([
          loadAlbum(),
          fetchPublishedPresetAlbum(),
        ]);

        if (cancelledRef.current) {
          return;
        }

        if (shareResult && 'album' in shareResult) {
          setPendingPresetUpdate(null);
          if (localAlbum === null) {
            // Case (a): #share= valid & IndexedDB empty -> save locally, clear hash, not preview
            setAlbum(shareResult.album);
            albumRef.current = shareResult.album;
            setIsSharePreview(false);
            isSharePreviewRef.current = false;
            setCurrentPageIndexState(0);
            setLiftedPhotoId(null);
            setIsFlipped(false);
            clearShareHashFromUrl();
            try {
              await saveAlbum(shareResult.album);
            } catch (err) {
              if (!cancelledRef.current) {
                showToast(
                  err instanceof StorageWriteError
                    ? err.message
                    : '分享相册已加载，但本地持久化空间受限',
                );
              }
            }
          } else {
            // Case (b): #share= valid & IndexedDB non-empty -> enter non-destructive preview
            setAlbum(shareResult.album);
            albumRef.current = shareResult.album;
            setIsSharePreview(true);
            isSharePreviewRef.current = true;
            setCurrentPageIndexState(0);
            setLiftedPhotoId(null);
            setIsFlipped(false);
          }
        } else if (shareResult && 'error' in shareResult) {
          // Case (c): #share= corrupted -> non-fatal toast, fallback cleanly, clear invalid hash
          const fallbackAlbum =
            localAlbum ?? publishedPreset?.album ?? createSampleAlbum();
          setAlbum(fallbackAlbum);
          albumRef.current = fallbackAlbum;
          setIsSharePreview(false);
          isSharePreviewRef.current = false;
          setPendingPresetUpdate(null);
          clearShareHashFromUrl();
          showToast(shareResult.error);
        } else {
          // Standard startup
          if (localAlbum === null) {
            if (publishedPreset) {
              setAlbum(publishedPreset.album);
              albumRef.current = publishedPreset.album;
              setPendingPresetUpdate(null);
              setLastSyncedPresetAt(publishedPreset.exportedAt);
              try {
                await saveAlbum(publishedPreset.album);
              } catch {
                // Non-fatal: keep published album in memory
              }
            } else {
              const sample = createSampleAlbum();
              setAlbum(sample);
              albumRef.current = sample;
              setPendingPresetUpdate(null);
            }
          } else {
            setAlbum(localAlbum);
            albumRef.current = localAlbum;
            if (
              publishedPreset &&
              publishedPreset.exportedAt > getLastSyncedPresetAt() &&
              publishedPreset.exportedAt > getDismissedPresetAt()
            ) {
              setPendingPresetUpdate(publishedPreset);
            } else {
              setPendingPresetUpdate(null);
            }
          }
          setIsSharePreview(false);
          isSharePreviewRef.current = false;
        }
      } catch {
        if (!cancelledRef.current) {
          const fallback = createSampleAlbum();
          setAlbum(fallback);
          albumRef.current = fallback;
          setIsSharePreview(false);
          isSharePreviewRef.current = false;
          showToast('读取本地相册失败，已为您加载示例相册');
        }
      } finally {
        if (!cancelledRef.current) {
          setIsLoading(false);
        }
      }
    },
    [showToast],
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    void initializeFromLocationAndStorage(cancelledRef);

    const handleHashChange = () => {
      if (window.location.hash.includes('share=')) {
        void initializeFromLocationAndStorage(cancelledRef);
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      cancelledRef.current = true;
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [initializeFromLocationAndStorage]);

  const setCurrentPageIndex = useCallback((index: number) => {
    const total = albumRef.current.pages.length;
    const clamped = Math.max(0, Math.min(Math.max(0, total - 1), index));
    setCurrentPageIndexState(clamped);
  }, []);

  const liftPhoto = useCallback((photoId: string) => {
    setLiftedPhotoId(photoId);
    setIsFlipped(false);
  }, []);

  const putBackPhoto = useCallback(() => {
    setLiftedPhotoId(null);
    setIsFlipped(false);
  }, []);

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const stepLiftedPhoto = useCallback(
    (delta: -1 | 1, isSpreadMode: boolean) => {
      if (!liftedPhotoId) {
        return;
      }
      const flat = flattenPhotos(albumRef.current);
      if (flat.length === 0) {
        return;
      }
      const currentIdx = flat.findIndex((entry) => entry.photo.id === liftedPhotoId);
      if (currentIdx === -1) {
        return;
      }
      const nextIdx = Math.max(0, Math.min(flat.length - 1, currentIdx + delta));
      if (nextIdx === currentIdx) {
        return;
      }
      const target = flat[nextIdx];
      setLiftedPhotoId(target.photo.id);
      setIsFlipped(false);
      const syncedPage = isSpreadMode
        ? Math.floor(target.pageIndex / 2) * 2
        : target.pageIndex;
      setCurrentPageIndexState(syncedPage);
    },
    [liftedPhotoId],
  );

  const insertPhoto = useCallback(
    async (
      partial: Partial<PhotoItem> & { imageUrl: string },
      targetPageIndex?: number,
    ) => {
      const newPhoto = createDefaultPhoto(partial);
      const res = insertPhotoIntoAlbum(albumRef.current, newPhoto, targetPageIndex);
      albumRef.current = res.album;
      setAlbum(res.album);
      setCurrentPageIndexState(res.pageIndex);
      await persistIfLocal(res.album);
    },
    [persistIfLocal],
  );

  const replacePhoto = useCallback(
    async (photoId: string, imageUrl: string) => {
      const nextAlbum = updatePhotoInAlbum(albumRef.current, photoId, { imageUrl });
      albumRef.current = nextAlbum;
      setAlbum(nextAlbum);
      await persistIfLocal(nextAlbum);
    },
    [persistIfLocal],
  );

  const updatePhoto = useCallback(
    async (photoId: string, patch: Partial<PhotoItem>) => {
      const nextAlbum = updatePhotoInAlbum(albumRef.current, photoId, patch);
      albumRef.current = nextAlbum;
      setAlbum(nextAlbum);
      await persistIfLocal(nextAlbum);
    },
    [persistIfLocal],
  );

  const deletePhoto = useCallback(
    async (photoId: string) => {
      const nextAlbum = deletePhotoFromAlbum(albumRef.current, photoId);
      albumRef.current = nextAlbum;
      setAlbum(nextAlbum);
      if (liftedPhotoId === photoId) {
        setLiftedPhotoId(null);
        setIsFlipped(false);
      }
      setCurrentPageIndexState((prev) =>
        Math.max(0, Math.min(nextAlbum.pages.length - 1, prev)),
      );
      await persistIfLocal(nextAlbum);
    },
    [liftedPhotoId, persistIfLocal],
  );

  const movePhoto = useCallback(
    async (
      photoId: string,
      directionOrIndex: 'prev' | 'next' | number,
      isSpreadMode: boolean,
    ) => {
      const res = movePhotoInAlbum(albumRef.current, photoId, directionOrIndex);
      albumRef.current = res.album;
      setAlbum(res.album);
      const syncedPage = isSpreadMode
        ? Math.floor(res.pageIndex / 2) * 2
        : res.pageIndex;
      setCurrentPageIndexState(syncedPage);
      await persistIfLocal(res.album);
    },
    [persistIfLocal],
  );

  const updateCover = useCallback(
    async (patch: Partial<AlbumCover>) => {
      const nextAlbum = updateCoverInAlbum(albumRef.current, patch);
      albumRef.current = nextAlbum;
      setAlbum(nextAlbum);
      await persistIfLocal(nextAlbum);
    },
    [persistIfLocal],
  );

  const resetToSample = useCallback(async () => {
    const publishedPreset = await fetchPublishedPresetAlbum();
    const baseAlbum = publishedPreset?.album ?? createSampleAlbum();
    try {
      const saved = await resetAlbum(baseAlbum);
      albumRef.current = saved;
      setAlbum(saved);
      if (publishedPreset) {
        setLastSyncedPresetAt(publishedPreset.exportedAt);
      }
    } catch (err) {
      albumRef.current = baseAlbum;
      setAlbum(baseAlbum);
      showToast(
        err instanceof StorageWriteError
          ? err.message
          : '恢复默认示例成功，但本地存储受限',
      );
    }
    setPendingPresetUpdate(null);
    setIsSharePreview(false);
    isSharePreviewRef.current = false;
    clearShareHashFromUrl();
    setLiftedPhotoId(null);
    setIsFlipped(false);
    setCurrentPageIndexState(0);
  }, [showToast]);

  const importAlbum = useCallback(
    async (nextAlbum: AlbumData): Promise<boolean> => {
      albumRef.current = nextAlbum;
      setAlbum(nextAlbum);
      setIsSharePreview(false);
      isSharePreviewRef.current = false;
      clearShareHashFromUrl();
      setLiftedPhotoId(null);
      setIsFlipped(false);
      setCurrentPageIndexState(0);
      try {
        await saveAlbum(nextAlbum);
        return true;
      } catch (err) {
        showToast(
          err instanceof StorageWriteError
            ? err.message
            : '导入成功，但写入本地存储失败',
        );
        return false;
      }
    },
    [showToast],
  );

  const acceptSharePreview = useCallback(async () => {
    const current = albumRef.current;
    try {
      await saveAlbum(current);
      showToast('已导入并保存到本地相册');
    } catch (err) {
      showToast(
        err instanceof StorageWriteError
          ? err.message
          : '导入本地存储失败，建议导出 .pocketalbum.json 备份',
      );
    }
    setIsSharePreview(false);
    isSharePreviewRef.current = false;
    clearShareHashFromUrl();
  }, [showToast]);

  const exitSharePreview = useCallback(async () => {
    clearShareHashFromUrl();
    setIsSharePreview(false);
    isSharePreviewRef.current = false;
    setLiftedPhotoId(null);
    setIsFlipped(false);
    setCurrentPageIndexState(0);
    try {
      const local = await loadAlbum();
      const restored = local ?? createSampleAlbum();
      albumRef.current = restored;
      setAlbum(restored);
      showToast('已退出分享预览，恢复本地相册');
    } catch {
      const fallback = createSampleAlbum();
      albumRef.current = fallback;
      setAlbum(fallback);
      showToast('已退出分享预览');
    }
  }, [showToast]);

  const mergePresetUpdate = useCallback(async () => {
    if (!pendingPresetUpdate) return;
    const { album: merged, addedCount } = mergeAlbumsPreserveLocal(
      albumRef.current,
      pendingPresetUpdate.album,
    );
    albumRef.current = merged;
    setAlbum(merged);
    setLastSyncedPresetAt(pendingPresetUpdate.exportedAt);
    setPendingPresetUpdate(null);
    try {
      await saveAlbum(merged);
      showToast(
        addedCount > 0
          ? `已合并 ${addedCount} 张新照片，并保留了你的本地修改！`
          : '已是最新内容，你的本地照片已完整保留',
      );
    } catch (err) {
      showToast(
        err instanceof StorageWriteError
          ? err.message
          : '合并成功，但写入本地存储失败',
      );
    }
  }, [pendingPresetUpdate, showToast]);

  const replaceWithPresetUpdate = useCallback(async () => {
    if (!pendingPresetUpdate) return;
    const next = pendingPresetUpdate.album;
    albumRef.current = next;
    setAlbum(next);
    setLastSyncedPresetAt(pendingPresetUpdate.exportedAt);
    setPendingPresetUpdate(null);
    setLiftedPhotoId(null);
    setIsFlipped(false);
    setCurrentPageIndexState(0);
    try {
      await saveAlbum(next);
      showToast('已更新为公网最新发布版相册！');
    } catch (err) {
      showToast(
        err instanceof StorageWriteError
          ? err.message
          : '更新成功，但写入本地存储失败',
      );
    }
  }, [pendingPresetUpdate, showToast]);

  const dismissPresetUpdate = useCallback(() => {
    if (pendingPresetUpdate) {
      setDismissedPresetAt(pendingPresetUpdate.exportedAt);
    }
    setPendingPresetUpdate(null);
  }, [pendingPresetUpdate]);

  return {
    album,
    isLoading,
    isSharePreview,
    pendingPresetUpdate,
    toastMessage,
    dismissToast,
    showToast,
    mode,
    setMode,
    currentPageIndex,
    setCurrentPageIndex,
    liftedPhotoId,
    isFlipped,
    liftPhoto,
    putBackPhoto,
    toggleFlip,
    stepLiftedPhoto,
    insertPhoto,
    replacePhoto,
    updatePhoto,
    deletePhoto,
    movePhoto,
    updateCover,
    resetToSample,
    importAlbum,
    acceptSharePreview,
    exitSharePreview,
    mergePresetUpdate,
    replaceWithPresetUpdate,
    dismissPresetUpdate,
  };
}
