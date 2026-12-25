import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  FileUp,
  Link2,
  X,
} from 'lucide-react';
import {
  encodeShareUrl,
  parseAlbumFile,
  serializeAlbumFile,
  ShareTooLargeError,
} from '../services/share';
import type { AlbumData } from '../types/album';

export interface ShareModalProps {
  isOpen: boolean;
  album: AlbumData;
  onClose: () => void;
  onImportAlbum: (album: AlbumData) => Promise<boolean | void>;
  onNotify: (message: string) => void;
}

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-');
  return cleaned.length > 0 ? cleaned : 'pocket-photo-album';
}

export function ShareModal({
  isOpen,
  album,
  onClose,
  onImportAlbum,
  onNotify,
}: ShareModalProps) {
  const [shareUrl, setShareUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [usedCompactImages, setUsedCompactImages] = useState(false);
  const [exceedsWarning, setExceedsWarning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const linkInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShareUrl('');
    setUsedCompactImages(false);
    setExceedsWarning(false);
    setErrorMessage(null);
    setIsGenerating(false);
    setIsImporting(false);
  }, [isOpen, album.updatedAt]);

  if (!isOpen) {
    return null;
  }

  const handleGenerateLink = async () => {
    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const baseUrl = `${window.location.origin}${window.location.pathname}`;
      const result = await encodeShareUrl(album, baseUrl);
      setShareUrl(result.url);
      setUsedCompactImages(result.usedCompactImages);
      setExceedsWarning(result.exceedsChatLinkWarning);
      onNotify('分享链接已生成，可点击复制发送给好友');
    } catch (err) {
      const msg =
        err instanceof ShareTooLargeError
          ? err.message
          : '生成分享链接失败，请尝试导出 .pocketalbum.json 文件分享';
      setErrorMessage(msg);
      onNotify(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      onNotify('分享链接已复制到剪贴板');
    } catch {
      try {
        if (linkInputRef.current) {
          linkInputRef.current.focus();
          linkInputRef.current.select();
          const copied = document.execCommand('copy');
          if (copied) {
            onNotify('分享链接已复制到剪贴板');
            return;
          }
        }
      } catch {
        // Fallback notice below
      }
      onNotify('请长按或选中上方链接手动复制');
    }
  };

  const handleExportFile = () => {
    try {
      const jsonText = serializeAlbumFile(album);
      const blob = new Blob([jsonText], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${sanitizeFileName(album.cover.title)}.pocketalbum.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify('已导出 .pocketalbum.json 便携相册文件');
    } catch {
      const msg = '导出相册文件失败，请重试';
      setErrorMessage(msg);
      onNotify(msg);
    }
  };

  const handleExportPresetFile = () => {
    try {
      const jsonText = serializeAlbumFile(album);
      const blob = new Blob([jsonText], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'default-album.json';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify('已导出 default-album.json，双击桌面「一键发布到公网」即可上线！');
    } catch {
      const msg = '导出公网发布包失败，请重试';
      setErrorMessage(msg);
      onNotify(msg);
    }
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setIsImporting(true);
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
      setErrorMessage(msg);
      onNotify(msg);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="分享与导入相册"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" data-testid="share-modal">
        <div className="modal-panel__header">
          <span>分享这份纪念册</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭分享弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body">
          <p
            style={{
              margin: 0,
              fontSize: '13.5px',
              lineHeight: 1.55,
              color: 'var(--ink-muted)',
            }}
          >
            完整打包当前封面、所有照片、手写日记与字体设置，无需登录或上传服务器，打开链接或导入文件即可在任意设备还原全部互动体验。
          </p>

          {errorMessage && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: '#FDF0F0',
                border: '1px solid #E8B5B8',
                color: '#7E2E35',
                fontSize: '13px',
                lineHeight: 1.45,
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Share Link Card */}
          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: '#FFFFFF',
              border: '1px solid #E8DFD3',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              方式一：生成零后端分享链接
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
              适合直接发送网址，对方在浏览器打开即可查看并保存这份相册。
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                data-testid="generate-link-btn"
                className="pill-btn pill-btn--primary"
                disabled={isGenerating}
                onClick={handleGenerateLink}
              >
                <Link2 size={16} />
                <span>{isGenerating ? '正在打包链接…' : '生成分享链接'}</span>
              </button>

              {shareUrl && (
                <button
                  type="button"
                  data-testid="copy-link-btn"
                  className="pill-btn"
                  onClick={handleCopyLink}
                >
                  <Copy size={16} />
                  <span>复制链接</span>
                </button>
              )}
            </div>

            <input
              ref={linkInputRef}
              data-testid="share-link-input"
              type="text"
              readOnly
              value={shareUrl}
              placeholder="点击上方「生成分享链接」获取完整分享网址"
              className="field-input"
              onFocus={(e) => e.currentTarget.select()}
              style={{
                fontSize: '12.5px',
                background: '#FAF6F0',
                color: shareUrl ? 'var(--ink-primary)' : 'var(--ink-soft)',
              }}
            />

            {usedCompactImages && (
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                ✨ 已自动优化图片分享体积（本地原图保持高清不变）。
              </div>
            )}

            {exceedsWarning && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#FEF7E8',
                  border: '1px solid #EBD4A5',
                  color: '#73531D',
                  fontSize: '12.5px',
                  lineHeight: 1.5,
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  当前分享链接超过 64KB，部分聊天软件（如微信）可能会截断超长网址。建议使用下方「导出相册文件 (.pocketalbum.json)」进行无损传输。
                </span>
              </div>
            )}
          </div>

          {/* Portable File Export / Import Card */}
          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: '#FFFFFF',
              border: '1px solid #E8DFD3',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              方式二：导出 / 导入便携相册文件（无损离线）
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
              支持任意数量照片与高清原图，适合微信/隔空投送文件分享或本地备份。
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                data-testid="export-file-btn"
                className="pill-btn"
                onClick={handleExportFile}
              >
                <Download size={16} />
                <span>导出相册文件 (.pocketalbum.json)</span>
              </button>

              <input
                ref={importInputRef}
                data-testid="import-file-input"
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
                disabled={isImporting}
                onClick={() => importInputRef.current?.click()}
              >
                <FileUp size={16} />
                <span>{isImporting ? '正在导入…' : '导入分享相册'}</span>
              </button>
            </div>
          </div>

          {/* Public Preset Publish Card */}
          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: '#FDF7F6',
              border: '1px solid #E9CFD0',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              方式三：发布给伴侣的公网高清版
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', lineHeight: 1.55 }}>
              1. 在电脑编辑好照片和日记后，点击下方按钮下载 <code>default-album.json</code>；
              <br />
              2. 双击桌面「一键发布到公网」图标，伴侣打开网址即可看到你的最新成品（同时保留她自己拍的照片）。
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                data-testid="export-publish-preset-btn"
                className="pill-btn pill-btn--primary"
                onClick={handleExportPresetFile}
              >
                <Download size={16} />
                <span>导出公网发布包 default-album.json</span>
              </button>
            </div>
          </div>
        </div>

        <div className="modal-panel__footer">
          <button type="button" className="pill-btn" onClick={onClose}>
            完成
          </button>
        </div>
      </div>
    </div>
  );
}
