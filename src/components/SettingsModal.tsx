import { useEffect, useState } from 'react';
import { RotateCcw, Smartphone, X } from 'lucide-react';
import type { AlbumCover } from '../types/album';

export interface SettingsModalProps {
  isOpen: boolean;
  cover: AlbumCover;
  onClose: () => void;
  onUpdateCover: (patch: Partial<AlbumCover>) => Promise<void> | void;
  onImportAlbum?: (album: never) => Promise<boolean | void>;
  onResetToSample: () => Promise<void> | void;
  onOpenInstallGuide?: () => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  isOpen,
  cover,
  onClose,
  onUpdateCover,
  onResetToSample,
  onOpenInstallGuide,
  onNotify,
}: SettingsModalProps) {
  const [title, setTitle] = useState(cover.title);
  const [subtitle, setSubtitle] = useState(cover.subtitle);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(cover.title);
    setSubtitle(cover.subtitle);
    setConfirmingReset(false);
    setIsBusy(false);
  }, [isOpen, cover.title, cover.subtitle]);

  if (!isOpen) {
    return null;
  }

  const handleTitleChange = (value: string) => {
    setTitle(value);
    void onUpdateCover({
      title: value,
      headerTitle: value.trim() || '我们的碎片',
    });
  };

  const handleSubtitleChange = (value: string) => {
    setSubtitle(value);
    void onUpdateCover({ subtitle: value });
  };

  const handleReset = async () => {
    setIsBusy(true);
    try {
      await onResetToSample();
      onNotify('已恢复默认示例相册');
      onClose();
    } catch {
      onNotify('恢复失败，请重试');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="相册设置"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" data-testid="settings-modal">
        <div className="modal-panel__header">
          <span>设置</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭设置弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body" style={{ gap: '12px' }}>
          <div className="field-group" style={{ gap: '4px' }}>
            <label className="field-label" htmlFor="settings-cover-title">
              相册名字
            </label>
            <input
              id="settings-cover-title"
              type="text"
              className="field-input"
              value={title}
              placeholder="我们的日常纪念册"
              onChange={(e) => handleTitleChange(e.target.value)}
            />
          </div>

          <div className="field-group" style={{ gap: '4px' }}>
            <label className="field-label" htmlFor="settings-cover-subtitle">
              副标题
            </label>
            <input
              id="settings-cover-subtitle"
              type="text"
              className="field-input"
              value={subtitle}
              placeholder="2024 · pieces of us"
              onChange={(e) => handleSubtitleChange(e.target.value)}
            />
          </div>

          <div
            style={{
              paddingTop: '12px',
              borderTop: '1px dashed #E4D9C9',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            {onOpenInstallGuide && (
              <button
                type="button"
                className="pill-btn"
                disabled={isBusy}
                onClick={() => {
                  onClose();
                  onOpenInstallGuide();
                }}
              >
                <Smartphone size={15} />
                <span>放到手机桌面</span>
              </button>
            )}

            {!confirmingReset ? (
              <button
                type="button"
                className="pill-btn"
                disabled={isBusy}
                onClick={() => setConfirmingReset(true)}
                style={{ color: '#9D3B44' }}
              >
                <RotateCcw size={15} />
                <span>恢复默认示例</span>
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="pill-btn pill-btn--primary"
                  disabled={isBusy}
                  onClick={handleReset}
                >
                  <span>确认恢复</span>
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  disabled={isBusy}
                  onClick={() => setConfirmingReset(false)}
                >
                  <span>取消</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="modal-panel__footer">
          <button
            type="button"
            className="pill-btn pill-btn--primary"
            onClick={onClose}
          >
            好了
          </button>
        </div>
      </div>
    </div>
  );
}
