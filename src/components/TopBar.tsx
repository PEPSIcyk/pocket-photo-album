import { useEffect, useState } from 'react';
import { LayoutGrid, Plus, Settings, Share2, X } from 'lucide-react';

export interface TopBarProps {
  headerTitle: string;
  mode: 'cover' | 'book';
  pageIndicatorText: string;
  isSharePreview: boolean;
  hasPresetUpdate: boolean;
  onGoCover: () => void;
  onOpenToc: () => void;
  onQuickAdd: () => void;
  onOpenShare: () => void;
  onOpenSettings: () => void;
  onAcceptSharePreview: () => void;
  onExitSharePreview: () => void;
  onMergePresetUpdate: () => void;
  onReplacePresetUpdate: () => void;
  onDismissPresetUpdate: () => void;
}

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}

export function TopBar({
  headerTitle,
  mode,
  pageIndicatorText,
  isSharePreview,
  hasPresetUpdate,
  onGoCover,
  onOpenToc,
  onQuickAdd,
  onOpenShare,
  onOpenSettings,
  onAcceptSharePreview,
  onExitSharePreview,
  onMergePresetUpdate,
  onReplacePresetUpdate,
  onDismissPresetUpdate,
}: TopBarProps) {
  const isDesktop = useIsDesktopViewport();
  const shortMobileTitle = headerTitle.split('·')[0]?.trim() || headerTitle;

  return (
    <>
      <style>{`
        @media (max-width: 479px) {
          .top-bar--compact {
            padding: calc(6px + env(safe-area-inset-top, 0px)) 10px 6px;
            gap: 4px;
          }
          .top-bar--compact .top-bar__btn {
            padding: 6px 7px;
            gap: 3px;
            font-size: 12.5px;
          }
        }
      `}</style>
      <header className="top-bar top-bar--compact">
        <button
          type="button"
          className="top-bar__brand"
          onClick={onGoCover}
          aria-label="返回相册封面"
          title={headerTitle}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.3 12 6.5C12.6 5.3 13.8 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15.2 12 20.5 12 20.5Z"
              fill="url(#topbarHeartGrad)"
              stroke="#D2828B"
              strokeWidth="1.1"
            />
            <defs>
              <linearGradient id="topbarHeartGrad" x1="4" y1="4" x2="20" y2="20">
                <stop offset="0%" stopColor="#F4C2C7" />
                <stop offset="100%" stopColor="#E39CA3" />
              </linearGradient>
            </defs>
          </svg>
          <span className="top-bar__title-text">
            {isDesktop ? headerTitle : shortMobileTitle}
          </span>
        </button>

        {mode === 'book' && (
          <div
            className="top-bar__center"
            data-testid={isDesktop ? 'page-indicator' : undefined}
          >
            <span aria-hidden="true">•</span>
            <span>{pageIndicatorText}</span>
            <span aria-hidden="true">•</span>
          </div>
        )}

        <nav className="top-bar__actions" aria-label="相册操作">
          {mode === 'cover' ? (
            <>
              <button
                type="button"
                className="top-bar__btn"
                onClick={onOpenToc}
                data-testid="toc-btn"
              >
                <LayoutGrid size={15} />
                <span>目录</span>
              </button>
              <button
                type="button"
                className="top-bar__btn"
                onClick={onOpenShare}
                data-testid="share-btn"
              >
                <Share2 size={15} />
                <span>分享</span>
              </button>
              <button
                type="button"
                className="top-bar__btn"
                onClick={onOpenSettings}
                data-testid="settings-btn"
              >
                <Settings size={15} />
                <span>设置</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="top-bar__btn"
                onClick={onOpenToc}
                data-testid="toc-btn"
              >
                <LayoutGrid size={15} />
                <span>目录</span>
              </button>
              {isDesktop && (
                <button
                  type="button"
                  className="top-bar__btn top-bar__btn--accent"
                  onClick={onQuickAdd}
                  data-testid="quick-add-btn"
                >
                  <Plus size={15} />
                  <span>添加</span>
                </button>
              )}
              <button
                type="button"
                className="top-bar__btn"
                onClick={onOpenShare}
                data-testid="share-btn"
              >
                <Share2 size={15} />
                <span>分享</span>
              </button>
              <button
                type="button"
                className="top-bar__btn"
                onClick={onGoCover}
                data-testid="close-book-btn"
              >
                <X size={15} />
                <span>封面</span>
              </button>
            </>
          )}
        </nav>
      </header>

      {isSharePreview && (
        <div className="share-preview-banner" role="status">
          <span>正在预览好友分享的相册（本地相册尚未被覆盖）</span>
          <div className="share-preview-banner__actions">
            <button
              type="button"
              className="pill-btn pill-btn--primary"
              style={{ minHeight: 44, padding: '6px 14px', fontSize: 13 }}
              onClick={onAcceptSharePreview}
              data-testid="accept-share-btn"
            >
              导入并覆盖本地相册
            </button>
            <button
              type="button"
              className="pill-btn"
              style={{ minHeight: 44, padding: '6px 14px', fontSize: 13 }}
              onClick={onExitSharePreview}
              data-testid="exit-share-btn"
            >
              退出预览
            </button>
          </div>
        </div>
      )}

      {!isSharePreview && hasPresetUpdate && (
        <div className="share-preview-banner" role="status" data-testid="preset-update-banner">
          <span>有新照片更新啦</span>
          <div className="share-preview-banner__actions">
            <button
              type="button"
              className="pill-btn pill-btn--primary"
              style={{ minHeight: 40, padding: '6px 14px', fontSize: 13 }}
              onClick={onMergePresetUpdate}
              data-testid="merge-preset-btn"
            >
              合并新照片
            </button>
            <button
              type="button"
              className="pill-btn"
              style={{ minHeight: 40, padding: '6px 12px', fontSize: 13 }}
              onClick={onReplacePresetUpdate}
              data-testid="replace-preset-btn"
            >
              全部换新
            </button>
            <button
              type="button"
              className="pill-btn"
              style={{ minHeight: 40, padding: '6px 12px', fontSize: 13 }}
              onClick={onDismissPresetUpdate}
              data-testid="dismiss-preset-btn"
            >
              暂不
            </button>
          </div>
        </div>
      )}
    </>
  );
}
