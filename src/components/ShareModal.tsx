import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileUp,
  Globe,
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

const DEFAULT_PUBLIC_URL = 'https://pepsicyk.github.io/pocket-photo-album/';

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-');
  return cleaned.length > 0 ? cleaned : 'pocket-photo-album';
}

function isLocalDevHost(): boolean {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return false;
  }
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

async function tryCopyText(text: string, fallbackInput?: HTMLInputElement | null): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    if (fallbackInput) {
      fallbackInput.focus();
      fallbackInput.select();
      return document.execCommand('copy');
    }
  } catch {
    // ignore
  }
  return false;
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
  const [exceedsWarning, setExceedsWarning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const [canLocalPublish, setCanLocalPublish] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  const linkInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShareUrl('');
    setExceedsWarning(false);
    setErrorMessage(null);
    setIsGenerating(false);
    setIsImporting(false);
    setIsPublishing(false);
    setPublishedUrl(null);
  }, [isOpen, album.updatedAt]);

  useEffect(() => {
    if (!isOpen || !isLocalDevHost()) {
      setCanLocalPublish(false);
      return;
    }
    let cancelled = false;
    fetch('/__local_api/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean } | null) => {
        if (!cancelled) {
          setCanLocalPublish(Boolean(data?.ok));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCanLocalPublish(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleOneClickPublish = async () => {
    setErrorMessage(null);
    setIsPublishing(true);
    try {
      const response = await fetch('/__local_api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serializeAlbumFile(album),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        publicUrl?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        const msg = data?.error || '发布没成功，请检查网络后再点一次';
        setErrorMessage(msg);
        onNotify(msg);
        return;
      }

      const finalUrl = data.publicUrl || DEFAULT_PUBLIC_URL;
      setPublishedUrl(finalUrl);
      const copied = await tryCopyText(finalUrl);
      onNotify(
        copied
          ? '发布成功！网址已复制，直接发给伴侣就行'
          : '发布成功！点击按钮复制网址发给伴侣',
      );
    } catch {
      const msg = '发布没成功，请检查网络后再点一次';
      setErrorMessage(msg);
      onNotify(msg);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyPublishedUrl = async () => {
    const target = publishedUrl || DEFAULT_PUBLIC_URL;
    const copied = await tryCopyText(target);
    onNotify(copied ? '网址已复制，直接粘贴发给伴侣就行！' : `请复制这个网址：${target}`);
  };

  const handleGenerateAndCopyLink = async () => {
    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const baseUrl = `${window.location.origin}${window.location.pathname}`;
      const result = await encodeShareUrl(album, baseUrl);
      setShareUrl(result.url);
      setExceedsWarning(result.exceedsChatLinkWarning);

      const copied = await tryCopyText(result.url, linkInputRef.current);
      if (result.exceedsChatLinkWarning) {
        onNotify('照片较多，建议点下面「发文件给伴侣」发微信更稳妥');
      } else if (copied) {
        onNotify('链接已复制，直接粘贴发给伴侣就行！');
      } else {
        onNotify('链接已生成，点一下输入框复制即可');
      }
    } catch (err) {
      const msg =
        err instanceof ShareTooLargeError
          ? '照片较多，建议点下面「发文件给伴侣」发微信更稳妥'
          : '生成链接失败，试试点下面「发文件给伴侣」';
      setErrorMessage(msg);
      onNotify(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLinkAgain = async () => {
    if (!shareUrl) return;
    const copied = await tryCopyText(shareUrl, linkInputRef.current);
    onNotify(copied ? '链接已复制，直接粘贴发给伴侣就行！' : '请长按输入框里的链接复制');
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
      onNotify('文件已保存，直接发给伴侣就行');
    } catch {
      const msg = '保存文件失败，请再试一次';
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
        onNotify('打开成功，已经换成这本相册啦！');
      }
      onClose();
    } catch {
      const msg = '这个文件打不开，请确认选的是伴侣发来的相册文件';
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
      aria-label="分享给伴侣"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" data-testid="share-modal">
        <div className="modal-panel__header">
          <span>分享给伴侣</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭分享弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body" style={{ gap: '12px' }}>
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

          {/* Local desktop editor: one-click publish to public site */}
          {canLocalPublish && (
            <div
              style={{
                padding: '14px',
                borderRadius: '14px',
                background: '#FDF5F5',
                border: '1px solid #E7C6C9',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <button
                type="button"
                data-testid="one-click-publish-btn"
                className="pill-btn pill-btn--primary"
                disabled={isPublishing}
                onClick={handleOneClickPublish}
                style={{ width: '100%', justifyContent: 'center', minHeight: 48, fontSize: 15 }}
              >
                <Globe size={18} />
                <span>{isPublishing ? '正在发布中…' : '一键发布给伴侣'}</span>
              </button>

              {isPublishing && (
                <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', textAlign: 'center' }}>
                  正在发布到网上，大约需要 20~40 秒，请稍候…
                </div>
              )}

              {publishedUrl && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    paddingTop: '4px',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      fontSize: '13px',
                      color: '#3F6B4E',
                      fontWeight: 500,
                    }}
                  >
                    <Check size={15} />
                    <span>发布成功！</span>
                  </div>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={handleCopyPublishedUrl}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Copy size={15} />
                    <span>一键复制公网网址发给伴侣</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* One-tap link copy (primary on phone/public) */}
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
            <button
              type="button"
              data-testid="generate-link-btn"
              className={`pill-btn ${canLocalPublish ? '' : 'pill-btn--primary'}`}
              disabled={isGenerating}
              onClick={handleGenerateAndCopyLink}
              style={{ width: '100%', justifyContent: 'center', minHeight: 48, fontSize: 15 }}
            >
              <Link2 size={17} />
              <span>{isGenerating ? '正在打包…' : '一键复制链接发给伴侣'}</span>
            </button>

            {shareUrl && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  ref={linkInputRef}
                  data-testid="share-link-input"
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="field-input"
                  onFocus={(e) => e.currentTarget.select()}
                  style={{
                    flex: 1,
                    fontSize: '12px',
                    background: '#FAF6F0',
                    padding: '8px 10px',
                  }}
                />
                <button
                  type="button"
                  data-testid="copy-link-btn"
                  className="pill-btn"
                  onClick={handleCopyLinkAgain}
                  style={{ flexShrink: 0, padding: '8px 12px', fontSize: 12.5 }}
                >
                  <Copy size={14} />
                  <span>再复制一次</span>
                </button>
              </div>
            )}

            {exceedsWarning && (
              <div style={{ fontSize: '12.5px', color: '#7A5920', lineHeight: 1.45 }}>
                照片较多，建议点下面「发文件给伴侣」发微信更稳妥。
              </div>
            )}
          </div>

          {/* Simple two-button file transfer row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
            }}
          >
            <button
              type="button"
              data-testid="export-file-btn"
              className="pill-btn"
              onClick={handleExportFile}
              style={{ justifyContent: 'center', padding: '10px 8px', fontSize: 13 }}
            >
              <Download size={15} />
              <span>发文件给伴侣</span>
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
              style={{ justifyContent: 'center', padding: '10px 8px', fontSize: 13 }}
            >
              <FileUp size={15} />
              <span>{isImporting ? '打开中…' : '打开伴侣发来的文件'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
