import { Plus } from 'lucide-react';
import { getPageDecorPreset } from '../constants/decorations';
import { getFontFamily } from '../constants/fonts';
import type { AlbumPage } from '../types/album';

export interface ScrapbookPageProps {
  page: AlbumPage;
  pageNumber: number;
  liftedPhotoId: string | null;
  onLiftPhoto: (photoId: string) => void;
  onQuickAddOnPage?: () => void;
}

function getTapePositionStyle(
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
  rotateDeg: number,
): React.CSSProperties {
  const base: React.CSSProperties = {
    transform: `rotate(${rotateDeg}deg)`,
  };
  if (position === 'top-left') {
    return { ...base, top: 10, left: 10 };
  }
  if (position === 'top-right') {
    return { ...base, top: 12, right: 14 };
  }
  if (position === 'bottom-left') {
    return { ...base, bottom: 14, left: 14 };
  }
  return { ...base, bottom: 16, right: 16 };
}

function getMemoPositionStyle(
  corner: 'bottom-left' | 'top-right' | 'bottom-right',
): React.CSSProperties {
  if (corner === 'top-right') {
    return { top: 38, right: 12, transform: 'rotate(5deg)' };
  }
  if (corner === 'bottom-right') {
    return { bottom: 20, right: 14, transform: 'rotate(-4deg)' };
  }
  return { bottom: 20, left: 12, transform: 'rotate(-6deg)' };
}

export function ScrapbookPage({
  page,
  pageNumber,
  liftedPhotoId,
  onLiftPhoto,
  onQuickAddOnPage,
}: ScrapbookPageProps) {
  const decor = getPageDecorPreset(page.decorSeed);

  return (
    <article
      className="scrapbook-page"
      aria-label={`相册第 ${pageNumber} 页`}
    >
      {/* Background page decorations */}
      {decor.tapes.map((tape, idx) => (
        <span
          key={`tape-${idx}`}
          className={`washi-tape washi-tape--${tape.variant}`}
          style={getTapePositionStyle(tape.position, tape.rotateDeg)}
          aria-hidden="true"
        />
      ))}

      {decor.hearts.map((heart, idx) => (
        <svg
          key={`heart-${idx}`}
          width={heart.size}
          height={heart.size}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: `${heart.topPct}%`,
            left: `${heart.leftPct}%`,
            transform: `rotate(${heart.rotateDeg}deg)`,
            pointerEvents: 'none',
            zIndex: 1,
            opacity: 0.72,
          }}
        >
          <path
            d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.3 12 6.5C12.6 5.3 13.8 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15.2 12 20.5 12 20.5Z"
            fill={heart.color === 'rose' ? '#E8A8AE' : '#D9CBB9'}
          />
        </svg>
      ))}

      <div
        className="memo-slip"
        style={getMemoPositionStyle(decor.memoCorner)}
        aria-hidden="true"
      >
        <span
          className="washi-tape washi-tape--kraft"
          style={{
            top: -8,
            left: '50%',
            width: 30,
            height: 11,
            transform: 'translateX(-50%) rotate(-3deg)',
          }}
        />
      </div>

      <header className="scrapbook-page__header">
        <span className="scrapbook-page__chapter">
          {page.title || `第 ${pageNumber} 页记忆`}
        </span>
        <span className="scrapbook-page__num">P.{pageNumber}</span>
      </header>

      {page.photos.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            padding: '24px 16px',
            borderRadius: 12,
            border: '1.5px dashed #D8CBBB',
            background: 'rgba(255, 253, 248, 0.72)',
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 15,
              color: 'var(--ink-muted)',
              lineHeight: 1.5,
            }}
          >
            这一页还是空的，点击添加第一张照片吧
          </p>
          <button
            type="button"
            className="pill-btn pill-btn--primary"
            onClick={onQuickAddOnPage}
            data-testid="empty-album-add-btn"
          >
            <Plus size={16} />
            <span>添加照片</span>
          </button>
        </div>
      ) : (
        <div
          className={`scrapbook-photos-grid scrapbook-photos-grid--count-${page.photos.length}`}
        >
          {page.photos.map((photo) => {
            const isEmpty = liftedPhotoId === photo.id;
            return (
              <button
                key={photo.id}
                type="button"
                className="photo-slot"
                data-testid={`photo-slot-${photo.id}`}
                data-empty-slot={isEmpty ? 'true' : 'false'}
                style={{ transform: `rotate(${photo.tiltDeg}deg)` }}
                onClick={() => onLiftPhoto(photo.id)}
                aria-label={`拿起照片：${photo.caption}`}
              >
                <div
                  className={`photo-slot__frame${
                    isEmpty ? ' photo-slot__frame--empty' : ''
                  }`}
                >
                  <span
                    className={`corner-mount corner-mount--${photo.mountColor} corner-mount--tl`}
                    aria-hidden="true"
                  />
                  <span
                    className={`corner-mount corner-mount--${photo.mountColor} corner-mount--tr`}
                    aria-hidden="true"
                  />
                  <span
                    className={`corner-mount corner-mount--${photo.mountColor} corner-mount--bl`}
                    aria-hidden="true"
                  />
                  <span
                    className={`corner-mount corner-mount--${photo.mountColor} corner-mount--br`}
                    aria-hidden="true"
                  />

                  <div
                    className="photo-slot__media"
                    style={
                      isEmpty
                        ? { background: 'var(--slot-empty)' }
                        : undefined
                    }
                  >
                    {!isEmpty && (
                      <img
                        className="photo-slot__img"
                        src={photo.imageUrl}
                        alt={photo.caption}
                        loading="lazy"
                        draggable={false}
                      />
                    )}
                  </div>

                  <p
                    className={`photo-slot__caption${
                      isEmpty ? ' photo-slot__caption--empty' : ''
                    }`}
                    data-testid={`slot-caption-${photo.id}`}
                    style={{ fontFamily: getFontFamily(photo.fontId) }}
                  >
                    {photo.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
