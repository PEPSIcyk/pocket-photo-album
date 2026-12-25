import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { AlbumPage } from '../types/album';
import { ScrapbookPage } from './ScrapbookPage';

export interface BookStageProps {
  pages: AlbumPage[];
  currentPageIndex: number;
  isSpreadMode: boolean;
  liftedPhotoId: string | null;
  onChangePage: (index: number) => void;
  onLiftPhoto: (photoId: string) => void;
  onQuickAdd: () => void;
}

export function BookStage({
  pages,
  currentPageIndex,
  isSpreadMode,
  liftedPhotoId,
  onChangePage,
  onLiftPhoto,
  onQuickAdd,
}: BookStageProps) {
  const totalPages = Math.max(1, pages.length);
  const safeIndex = Math.max(0, Math.min(totalPages - 1, currentPageIndex));

  const leftIndex = isSpreadMode ? Math.floor(safeIndex / 2) * 2 : safeIndex;
  const rightIndex =
    isSpreadMode && leftIndex + 1 < totalPages ? leftIndex + 1 : null;

  const canPrev = isSpreadMode ? leftIndex > 0 : safeIndex > 0;
  const canNext = isSpreadMode
    ? leftIndex + 2 < totalPages
    : safeIndex < totalPages - 1;

  const activeTurnKey = isSpreadMode ? leftIndex : safeIndex;
  const prevTurnKeyRef = useRef<number>(activeTurnKey);
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);

  useEffect(() => {
    const prev = prevTurnKeyRef.current;
    if (activeTurnKey !== prev) {
      setTurnDir(activeTurnKey > prev ? 'next' : 'prev');
      prevTurnKeyRef.current = activeTurnKey;
      const timer = window.setTimeout(() => setTurnDir(null), 320);
      return () => window.clearTimeout(timer);
    }
  }, [activeTurnKey]);

  const goPrev = () => {
    if (!canPrev) {
      return;
    }
    const next = isSpreadMode ? Math.max(0, leftIndex - 2) : safeIndex - 1;
    onChangePage(next);
  };

  const goNext = () => {
    if (!canNext) {
      return;
    }
    const next = isSpreadMode
      ? Math.min(totalPages - 1, leftIndex + 2)
      : safeIndex + 1;
    onChangePage(next);
  };

  // Horizontal touch/pointer swipe support
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeAtRef = useRef<number>(0);

  const handleSwipeStart = (x: number, y: number) => {
    swipeStartRef.current = { x, y };
  };

  const handleSwipeEnd = (x: number, y: number) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) {
      return;
    }
    const now = Date.now();
    if (now - lastSwipeAtRef.current < 120) {
      return;
    }
    const dx = x - start.x;
    const dy = y - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      lastSwipeAtRef.current = now;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const leftPage = pages[leftIndex];
  const rightPage = rightIndex !== null ? pages[rightIndex] : null;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <style>{`
        @keyframes bookTurnNext {
          0% {
            opacity: 0.86;
            transform: perspective(1200px) rotateY(-4deg) translateX(10px);
          }
          100% {
            opacity: 1;
            transform: perspective(1200px) rotateY(0deg) translateX(0);
          }
        }
        @keyframes bookTurnPrev {
          0% {
            opacity: 0.86;
            transform: perspective(1200px) rotateY(4deg) translateX(-10px);
          }
          100% {
            opacity: 1;
            transform: perspective(1200px) rotateY(0deg) translateX(0);
          }
        }
        .book-turn--next {
          animation: bookTurnNext 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .book-turn--prev {
          animation: bookTurnPrev 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      <div className="book-stage-wrap">
        {isSpreadMode && (
          <button
            type="button"
            className="book-nav-arrow"
            onClick={goPrev}
            disabled={!canPrev}
            data-testid="prev-page-btn"
            aria-label="上一页"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div
          className={`book-board linen-surface ${
            isSpreadMode ? 'book-board--spread' : 'book-board--mobile'
          }`}
          onPointerDown={(e) => {
            if (e.button === 0 || e.pointerType === 'touch') {
              handleSwipeStart(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            handleSwipeEnd(e.clientX, e.clientY);
          }}
          onPointerCancel={() => {
            swipeStartRef.current = null;
          }}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) {
              handleSwipeStart(touch.clientX, touch.clientY);
            }
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (touch) {
              handleSwipeEnd(touch.clientX, touch.clientY);
            }
          }}
        >
          <div
            key={activeTurnKey}
            className={`book-spread-grid${
              turnDir === 'next'
                ? ' book-turn--next'
                : turnDir === 'prev'
                  ? ' book-turn--prev'
                  : ''
            }`}
          >
            {leftPage && (
              <ScrapbookPage
                page={leftPage}
                pageNumber={leftIndex + 1}
                liftedPhotoId={liftedPhotoId}
                onLiftPhoto={onLiftPhoto}
                onQuickAddOnPage={onQuickAdd}
              />
            )}

            {isSpreadMode &&
              (rightPage ? (
                <ScrapbookPage
                  page={rightPage}
                  pageNumber={(rightIndex ?? leftIndex) + 1}
                  liftedPhotoId={liftedPhotoId}
                  onLiftPhoto={onLiftPhoto}
                  onQuickAddOnPage={onQuickAdd}
                />
              ) : (
                <aside
                  className="scrapbook-page"
                  aria-label="相册留白尾页"
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 12,
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: 15,
                      color: 'var(--ink-soft)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    这一页留给下一段回忆 ♡
                  </p>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={onQuickAdd}
                  >
                    <Plus size={15} />
                    <span>添加新照片</span>
                  </button>
                </aside>
              ))}
          </div>
        </div>

        {isSpreadMode && (
          <button
            type="button"
            className="book-nav-arrow"
            onClick={goNext}
            disabled={!canNext}
            data-testid="next-page-btn"
            aria-label="下一页"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {!isSpreadMode && (
        <div className="mobile-bottom-dock">
          <button
            type="button"
            className="top-bar__btn"
            onClick={goPrev}
            disabled={!canPrev}
            data-testid="prev-page-btn"
            aria-label="上一页"
            style={{ opacity: canPrev ? 1 : 0.35 }}
          >
            <ChevronLeft size={18} />
          </button>

          <span
            data-testid="page-indicator"
            style={{
              fontSize: 12.5,
              color: 'var(--ink-muted)',
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap',
            }}
          >
            第 {safeIndex + 1} / {totalPages} 页
          </span>

          <button
            type="button"
            className="top-bar__btn top-bar__btn--accent"
            onClick={onQuickAdd}
            data-testid="quick-add-btn"
            style={{ fontSize: 13, padding: '6px 14px' }}
          >
            <Plus size={14} />
            <span>贴照片</span>
          </button>

          <button
            type="button"
            className="top-bar__btn"
            onClick={goNext}
            disabled={!canNext}
            data-testid="next-page-btn"
            aria-label="下一页"
            style={{ opacity: canNext ? 1 : 0.35 }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
