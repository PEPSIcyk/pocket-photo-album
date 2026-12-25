import { BookOpen, X } from 'lucide-react';
import { getFontFamily } from '../constants/fonts';
import type { AlbumPage } from '../types/album';

export interface TocDrawerProps {
  isOpen: boolean;
  pages: AlbumPage[];
  currentPageIndex: number;
  isSpreadMode: boolean;
  onClose: () => void;
  onSelectPage: (pageIndex: number) => void;
}

export function TocDrawer({
  isOpen,
  pages,
  currentPageIndex,
  isSpreadMode,
  onClose,
  onSelectPage,
}: TocDrawerProps) {
  if (!isOpen) {
    return null;
  }

  const activeSpreadStart = isSpreadMode
    ? Math.floor(currentPageIndex / 2) * 2
    : currentPageIndex;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="相册目录"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        justifyContent: 'flex-end',
        padding: 0,
      }}
    >
      <aside
        data-testid="toc-drawer"
        style={{
          width: 'min(100vw, 400px)',
          maxWidth: '100vw',
          height: '100dvh',
          background: '#FCF9F3',
          borderLeft: '1px solid #E8DFD3',
          boxShadow: '-14px 0 38px rgba(58, 42, 36, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div className="modal-panel__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={18} color="var(--accent-rose-deep)" />
            <span>相册目录 · 共 {pages.length} 页</span>
          </div>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭目录"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '14px 16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {pages.map((page, index) => {
            const pageSpreadStart = isSpreadMode
              ? Math.floor(index / 2) * 2
              : index;
            const isActive = pageSpreadStart === activeSpreadStart;

            return (
              <button
                key={page.id}
                type="button"
                data-testid={`toc-page-${index}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectPage(pageSpreadStart);
                  onClose();
                }}
                style={{
                  width: '100%',
                  minHeight: '64px',
                  padding: '12px',
                  borderRadius: '14px',
                  border: isActive
                    ? '1.5px solid var(--accent-rose-deep)'
                    : '1px solid #E7DDD0',
                  background: isActive ? '#FDF3F4' : '#FFFFFF',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  boxShadow: isActive
                    ? '0 6px 16px rgba(204, 122, 131, 0.14)'
                    : '0 2px 8px rgba(74, 53, 45, 0.05)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    width: '100%',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '28px',
                        height: '24px',
                        padding: '0 8px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 600,
                        background: isActive ? 'var(--accent-rose)' : '#F2EAE0',
                        color: isActive ? '#FFFFFF' : 'var(--ink-primary)',
                        flexShrink: 0,
                      }}
                    >
                      P.{index + 1}
                    </span>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: 'var(--ink-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {page.title || `第 ${index + 1} 页碎片`}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '12px',
                      color: 'var(--ink-soft)',
                      flexShrink: 0,
                    }}
                  >
                    {page.photos.length} 张
                  </span>
                </div>

                {page.photos.length > 0 ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '8px',
                      width: '100%',
                    }}
                  >
                    {page.photos.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: '100%',
                            aspectRatio: '4 / 3',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            background: '#EFE7DB',
                            border: '1px solid #EAE0D2',
                          }}
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.caption}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontFamily: getFontFamily(item.fontId),
                            fontSize: '12px',
                            color: 'var(--ink-muted)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.caption}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: '12.5px',
                      color: 'var(--ink-soft)',
                      padding: '4px 0',
                    }}
                  >
                    这一页还没有照片，点击跳转添加
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
