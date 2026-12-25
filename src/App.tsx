import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AlbumCover } from './components/AlbumCover';
import { BookStage } from './components/BookStage';
import { InstallGuideModal } from './components/InstallGuideModal';
import { LiftedPhotoModal } from './components/LiftedPhotoModal';
import { PhotoEditorModal } from './components/PhotoEditorModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import { TocDrawer } from './components/TocDrawer';
import { TopBar } from './components/TopBar';
import { useAlbumStore } from './hooks/useAlbumStore';
import { usePwaInstall } from './hooks/usePwaInstall';
import { flattenPhotos } from './services/albumOps';
import type { PhotoItem } from './types/album';

interface EditorState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  photoId?: string;
  targetPageIndex?: number;
}

const SPREAD_MEDIA_QUERY = '(min-width: 768px)';

function getInitialSpreadMode(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(SPREAD_MEDIA_QUERY).matches;
}

export function App() {
  const {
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
  } = useAlbumStore();

  const { isStandalone, isIOS, canPromptInstall, triggerInstall } = usePwaInstall();

  const [isSpreadMode, setIsSpreadMode] = useState<boolean>(getInitialSpreadMode);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);
  const [editorState, setEditorState] = useState<EditorState>({
    isOpen: false,
    mode: 'create',
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia(SPREAD_MEDIA_QUERY);
    const updateMatch = () => setIsSpreadMode(mediaQuery.matches);
    updateMatch();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', updateMatch);
      return () => mediaQuery.removeEventListener('change', updateMatch);
    }
    mediaQuery.addListener(updateMatch);
    return () => mediaQuery.removeListener(updateMatch);
  }, []);

  const totalPages = Math.max(1, album.pages.length);
  const clampedPageIndex = Math.max(
    0,
    Math.min(currentPageIndex, totalPages - 1),
  );
  const effectivePageIndex = isSpreadMode
    ? Math.floor(clampedPageIndex / 2) * 2
    : clampedPageIndex;

  const pageIndicatorText = useMemo(() => {
    if (isSpreadMode) {
      const rightIndex = effectivePageIndex + 1;
      if (rightIndex < totalPages) {
        return `第 ${effectivePageIndex + 1}–${rightIndex + 1} / ${totalPages} 页`;
      }
      return `第 ${effectivePageIndex + 1} / ${totalPages} 页`;
    }
    return `第 ${effectivePageIndex + 1} / ${totalPages} 页`;
  }, [effectivePageIndex, isSpreadMode, totalPages]);

  const flatPhotos = useMemo(() => flattenPhotos(album), [album]);

  const liftedIndex = useMemo(() => {
    if (!liftedPhotoId) return -1;
    return flatPhotos.findIndex((entry) => entry.photo.id === liftedPhotoId);
  }, [flatPhotos, liftedPhotoId]);

  const liftedEntry = liftedIndex >= 0 ? flatPhotos[liftedIndex] : undefined;

  const editingIndex = useMemo(() => {
    if (!editorState.isOpen || editorState.mode !== 'edit') return -1;
    const targetId = editorState.photoId ?? liftedPhotoId;
    if (!targetId) return -1;
    return flatPhotos.findIndex((entry) => entry.photo.id === targetId);
  }, [editorState, flatPhotos, liftedPhotoId]);

  const editingEntry = editingIndex >= 0 ? flatPhotos[editingIndex] : undefined;

  const handleOpenCreateEditor = (targetPageIndex?: number) => {
    setEditorState({
      isOpen: true,
      mode: 'create',
      targetPageIndex:
        typeof targetPageIndex === 'number'
          ? targetPageIndex
          : effectivePageIndex,
    });
  };

  const handleSelectPage = (pageIndex: number) => {
    const safeIndex = Math.max(0, Math.min(pageIndex, totalPages - 1));
    const aligned = isSpreadMode ? Math.floor(safeIndex / 2) * 2 : safeIndex;
    setCurrentPageIndex(aligned);
    if (mode !== 'book') {
      setMode('book');
    }
  };

  // Keyboard navigation when modals are closed
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInputFocused =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        if (editorState.isOpen) {
          setEditorState((prev) => ({ ...prev, isOpen: false }));
          return;
        }
        if (isShareOpen) {
          setIsShareOpen(false);
          return;
        }
        if (isSettingsOpen) {
          setIsSettingsOpen(false);
          return;
        }
        if (isInstallGuideOpen) {
          setIsInstallGuideOpen(false);
          return;
        }
        if (isTocOpen) {
          setIsTocOpen(false);
          return;
        }
        if (liftedPhotoId) {
          putBackPhoto();
        }
        return;
      }

      if (
        isInputFocused ||
        editorState.isOpen ||
        isShareOpen ||
        isSettingsOpen ||
        isInstallGuideOpen ||
        isTocOpen
      ) {
        return;
      }

      if (liftedEntry) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          stepLiftedPhoto(-1, isSpreadMode);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          stepLiftedPhoto(1, isSpreadMode);
        }
        return;
      }

      if (mode === 'book') {
        const step = isSpreadMode ? 2 : 1;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          handleSelectPage(effectivePageIndex - step);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          handleSelectPage(effectivePageIndex + step);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    editorState.isOpen,
    isShareOpen,
    isSettingsOpen,
    isInstallGuideOpen,
    isTocOpen,
    liftedPhotoId,
    liftedEntry,
    mode,
    isSpreadMode,
    effectivePageIndex,
    putBackPhoto,
    stepLiftedPhoto,
  ]);

  const handleSaveNewPhoto = async (
    partial: Partial<PhotoItem> & { imageUrl: string },
  ) => {
    await insertPhoto(partial, editorState.targetPageIndex);
    if (mode !== 'book') {
      setMode('book');
    }
  };

  return (
    <div className="app-shell">
      <TopBar
        headerTitle={album.cover.headerTitle}
        mode={mode}
        pageIndicatorText={pageIndicatorText}
        isSharePreview={isSharePreview}
        hasPresetUpdate={pendingPresetUpdate !== null}
        onGoCover={() => {
          putBackPhoto();
          setMode('cover');
        }}
        onOpenToc={() => setIsTocOpen(true)}
        onQuickAdd={() => handleOpenCreateEditor(effectivePageIndex)}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onAcceptSharePreview={acceptSharePreview}
        onExitSharePreview={exitSharePreview}
        onMergePresetUpdate={mergePresetUpdate}
        onReplacePresetUpdate={replaceWithPresetUpdate}
        onDismissPresetUpdate={dismissPresetUpdate}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button
            type="button"
            aria-label="关闭提示"
            onClick={dismissToast}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              padding: '2px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      <main className="desk-stage">
        {isLoading ? (
          <div
            style={{
              padding: '32px 20px',
              color: 'var(--ink-muted)',
              fontSize: '14px',
            }}
          >
            正在打开手账纪念册…
          </div>
        ) : mode === 'cover' ? (
          <AlbumCover
            cover={album.cover}
            showInstallButton={!isStandalone}
            onOpenBook={() => setMode('book')}
            onOpenInstallGuide={() => setIsInstallGuideOpen(true)}
          />
        ) : (
          <BookStage
            pages={album.pages}
            currentPageIndex={effectivePageIndex}
            isSpreadMode={isSpreadMode}
            liftedPhotoId={liftedPhotoId}
            onChangePage={handleSelectPage}
            onLiftPhoto={liftPhoto}
            onQuickAdd={handleOpenCreateEditor}
          />
        )}
      </main>

      {liftedEntry && (
        <LiftedPhotoModal
          photo={liftedEntry.photo}
          canPrev={liftedIndex > 0}
          canNext={liftedIndex < flatPhotos.length - 1}
          isFlipped={isFlipped}
          onToggleFlip={toggleFlip}
          onPrev={() => stepLiftedPhoto(-1, isSpreadMode)}
          onNext={() => stepLiftedPhoto(1, isSpreadMode)}
          onPutBack={putBackPhoto}
          onOpenEditor={() =>
            setEditorState({
              isOpen: true,
              mode: 'edit',
              photoId: liftedEntry.photo.id,
            })
          }
        />
      )}

      <PhotoEditorModal
        isOpen={editorState.isOpen}
        mode={editorState.mode}
        photo={editingEntry?.photo}
        canMovePrev={editingIndex > 0}
        canMoveNext={editingIndex >= 0 && editingIndex < flatPhotos.length - 1}
        onClose={() => setEditorState((prev) => ({ ...prev, isOpen: false }))}
        onSaveNew={handleSaveNewPhoto}
        onUpdatePhoto={updatePhoto}
        onReplaceImage={replacePhoto}
        onDeletePhoto={deletePhoto}
        onMovePhoto={(photoId, direction) =>
          movePhoto(photoId, direction, isSpreadMode)
        }
        onError={showToast}
      />

      <TocDrawer
        isOpen={isTocOpen}
        pages={album.pages}
        currentPageIndex={effectivePageIndex}
        isSpreadMode={isSpreadMode}
        onClose={() => setIsTocOpen(false)}
        onSelectPage={handleSelectPage}
      />

      <ShareModal
        isOpen={isShareOpen}
        album={album}
        onClose={() => setIsShareOpen(false)}
        onImportAlbum={importAlbum}
        onNotify={showToast}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        cover={album.cover}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateCover={updateCover}
        onImportAlbum={importAlbum}
        onResetToSample={resetToSample}
        onOpenInstallGuide={() => setIsInstallGuideOpen(true)}
        onNotify={showToast}
      />

      <InstallGuideModal
        isOpen={isInstallGuideOpen}
        isIOS={isIOS}
        canPromptInstall={canPromptInstall}
        onTriggerInstall={triggerInstall}
        onClose={() => setIsInstallGuideOpen(false)}
        onNotify={showToast}
      />
    </div>
  );
}

export default App;
