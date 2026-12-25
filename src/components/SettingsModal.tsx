import { useEffect, useRef, useState } from 'react';
import { FileUp, RotateCcw, Smartphone, X } from 'lucide-react';
import { parseAlbumFile } from '../services/share';
import type { AlbumCover, AlbumData } from '../types/album';

export interface SettingsModalProps {
  isOpen: boolean;
  cover: AlbumCover;
  onClose: () => void;
  onUpdateCover: (patch: Partial<AlbumCover>) => Promise<void> | void;
  onImportAlbum: (album: AlbumData) => Promise<boolean | void>;
  onResetToSample: () => Promise<void> | void;
  onOpenInstallGuide?: () => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  isOpen,
  cover,
  onClose,
  onUpdateCover,
  onImportAlbum,
  onResetToSample,
  onOpenInstallGuide,
  onNotify,
}: SettingsModalProps) {
  const [title, setTitle] = useState(cover.title);
  const [subtitle, setSubtitle] = useState(cover.subtitle);
  const [headerTitle, setHeaderTitle] = useState(cover.headerTitle);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(cover.title);
    setSubtitle(cover.subtitle);
    setHeaderTitle(cover.headerTitle);
    setConfirmingReset(false);
    setIsBusy(false);
  }, [isOpen, cover.title, cover.subtitle, cover.headerTitle]);

  if (!isOpen) {
    return null;
  }

  const handleFieldChange = (field: keyof AlbumCover, value: string) => {
    if (field === 'title') setTitle(value);
    if (field === 'subtitle') setSubtitle(value);
    if (field === 'headerTitle') setHeaderTitle(value);
    void onUpdateCover({ [field]: value });
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsBusy(true);
    try {
      const text = await file.text();
      const imported = parseAlbumFile(text);
      const ok = await onImportAlbum(imported);
      if (ok !== false) {
        onNotify('已成功导入分享相册！');
      }
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : '无法解析相册文件，请确认选择的是有效的 .pocketalbum.json 文件';
      onNotify(msg);
    } finally {
      setIsBusy(false);
    }
  };

  const handleReset = async () => {
    setIsBusy(true);
    try {
      await onResetToSample();
      onNotify('已恢复预置示例相册');
      onClose();
    } catch {
      onNotify('恢复示例相册失败，请重试');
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
          <span>相册封面与管理设置</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭设置弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body">
          <div className="field-group">
            <label className="field-label" htmlFor="settings-cover-title">
              封面主标题
            </label>
            <input
              id="settings-cover-title"
              type="text"
              className="field-input"
              value={title}
              placeholder="我们的日常纪念册"
              onChange={(e) => handleFieldChange('title', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="settings-cover-subtitle">
              封面手写副标题
            </label>
            <input
              id="settings-cover-subtitle"
              type="text"
              className="field-input"
              value={subtitle}
              placeholder="2024 · pieces of us"
              onChange={(e) => handleFieldChange('subtitle', e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="settings-header-title">
              顶部导航标题
            </label>
            <input
              id="settings-header-title"
              type="text"
              className="field-input"
              value={headerTitle}
              placeholder="我们的碎片 · pieces of us"
              onChange={(e) => handleFieldChange('headerTitle', e.target.value)}
            />
          </div>

          <div
            style={{
              paddingTop: '12px',
              borderTop: '1px dashed #E4D9C9',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <span className="field-label">数据管理</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,.pocketalbum.json,application/json"
                onChange={handleImportFile}
                style={{
                  position: 'absolute',
                  width: '1px',
                  height: '1px',
                  opacity: 0,
                  pointerEvents: 'none',
                }}
              />
              <button
                type="button"
                className="pill-btn"
                disabled={isBusy}
                onClick={() => importInputRef.current?.click()}
              >
                <FileUp size={16} />
                <span>导入 .pocketalbum.json</span>
              </button>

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
                  <Smartphone size={16} />
                  <span>添加到手机桌面指引</span>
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
                  <RotateCcw size={16} />
                  <span>恢复预置示例相册</span>
                </button>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="pill-btn pill-btn--primary"
                    disabled={isBusy}
                    onClick={handleReset}
                  >
                    <span>确认恢复示例</span>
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
            {confirmingReset && (
              <span style={{ fontSize: '12px', color: '#9D3B44' }}>
                确认后将恢复为预置的 4 页 10 张示例照片，如需保留当前相册请先导出备份。
              </span>
            )}
          </div>
        </div>

        <div className="modal-panel__footer">
          <button
            type="button"
            className="pill-btn pill-btn--primary"
            onClick={onClose}
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
}
