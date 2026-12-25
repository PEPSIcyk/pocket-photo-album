import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CORNER_ACCENT_OPTIONS,
  DOODLE_OPTIONS,
  MOUNT_COLOR_OPTIONS,
  STAMP_OPTIONS,
  WEATHER_OPTIONS,
} from '../constants/decorations';
import {
  DEFAULT_HANDWRITING_FONT_ID,
  getFontFamily,
  HANDWRITING_FONTS,
} from '../constants/fonts';
import { formatTodayDateLabel } from '../services/albumOps';
import type {
  DoodleKind,
  HandwritingFontId,
  PhotoCornerAccent,
  PhotoItem,
  StampKind,
  WeatherKind,
} from '../types/album';
import { compressImageFile, ImageProcessError } from '../utils/image';

export interface PhotoEditorModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  photo?: PhotoItem;
  canMovePrev: boolean;
  canMoveNext: boolean;
  onClose: () => void;
  onSaveNew: (
    partial: Partial<PhotoItem> & { imageUrl: string },
  ) => Promise<void> | void;
  onUpdatePhoto: (
    photoId: string,
    patch: Partial<PhotoItem>,
  ) => Promise<void> | void;
  onReplaceImage: (photoId: string, imageUrl: string) => Promise<void> | void;
  onDeletePhoto: (photoId: string) => Promise<void> | void;
  onMovePhoto: (
    photoId: string,
    direction: 'prev' | 'next',
  ) => Promise<void> | void;
  onError: (message: string) => void;
}

interface EditorDraft {
  imageUrl: string;
  caption: string;
  dateLabel: string;
  weather: WeatherKind;
  diaryText: string;
  fontId: HandwritingFontId;
  cornerAccent: PhotoCornerAccent;
  stampKind: StampKind;
  doodleKind: DoodleKind;
  mountColor: 'blush' | 'sage';
  tiltDeg: number;
}

const AUTO_ACCENTS: PhotoCornerAccent[] = ['pink-bow', 'gingham-tape', 'heart-sticker'];
const AUTO_STAMPS: StampKind[] = ['strawberry', 'coffee', 'blossom', 'star', 'camera'];
const AUTO_DOODLES: DoodleKind[] = ['cake', 'heart', 'coffee', 'sparkles', 'flower'];
const AUTO_TILTS = [-1.8, 1.5, -1.2, 2.0, -0.9, 1.2];

function createInitialDraft(
  mode: 'create' | 'edit',
  photo?: PhotoItem,
): EditorDraft {
  if (mode === 'edit' && photo) {
    return {
      imageUrl: photo.imageUrl,
      caption: photo.caption,
      dateLabel: photo.dateLabel,
      weather: photo.weather,
      diaryText: photo.diaryText,
      fontId: photo.fontId,
      cornerAccent: photo.cornerAccent,
      stampKind: photo.stampKind,
      doodleKind: photo.doodleKind,
      mountColor: photo.mountColor,
      tiltDeg: photo.tiltDeg,
    };
  }
  const seed = Math.floor(Date.now() / 1000);
  return {
    imageUrl: '',
    caption: '',
    dateLabel: formatTodayDateLabel(),
    weather: 'sunny',
    diaryText: '',
    fontId: DEFAULT_HANDWRITING_FONT_ID,
    cornerAccent: AUTO_ACCENTS[seed % AUTO_ACCENTS.length] ?? 'pink-bow',
    stampKind: AUTO_STAMPS[seed % AUTO_STAMPS.length] ?? 'strawberry',
    doodleKind: AUTO_DOODLES[seed % AUTO_DOODLES.length] ?? 'cake',
    mountColor: seed % 2 === 0 ? 'blush' : 'sage',
    tiltDeg: AUTO_TILTS[seed % AUTO_TILTS.length] ?? -1.4,
  };
}

export function PhotoEditorModal({
  isOpen,
  mode,
  photo,
  canMovePrev,
  canMoveNext,
  onClose,
  onSaveNew,
  onUpdatePhoto,
  onReplaceImage,
  onDeletePhoto,
  onMovePhoto,
  onError,
}: PhotoEditorModalProps) {
  const [draft, setDraft] = useState<EditorDraft>(() =>
    createInitialDraft(mode, photo),
  );
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(createInitialDraft(mode, photo));
    setLocalError(null);
    setConfirmingDelete(false);
    setIsProcessingImage(false);
    setIsSaving(false);
    setShowMore(false);
  }, [isOpen, mode, photo?.id]);

  // Keep draft imageUrl synced if external photo imageUrl updates
  useEffect(() => {
    if (isOpen && mode === 'edit' && photo) {
      setDraft((prev) => ({
        ...prev,
        imageUrl: photo.imageUrl,
      }));
    }
  }, [isOpen, mode, photo?.imageUrl]);

  if (!isOpen) {
    return null;
  }

  const activeFontFamily = getFontFamily(draft.fontId);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setLocalError(null);
    setIsProcessingImage(true);
    try {
      const compressedUrl = await compressImageFile(file);
      setDraft((prev) => ({ ...prev, imageUrl: compressedUrl }));
      if (mode === 'edit' && photo) {
        await onReplaceImage(photo.id, compressedUrl);
      }
    } catch (err) {
      const msg =
        err instanceof ImageProcessError
          ? err.message
          : '这张照片没能读出来，换一张试试';
      setLocalError(msg);
      onError(msg);
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSelectFont = async (fontId: HandwritingFontId) => {
    setDraft((prev) => ({ ...prev, fontId }));
    if (mode === 'edit' && photo) {
      try {
        await onUpdatePhoto(photo.id, { fontId });
      } catch {
        onError('字体没存上，再点一次试试');
      }
    }
  };

  const handleSave = async () => {
    setLocalError(null);

    if (mode === 'create') {
      if (!draft.imageUrl) {
        const msg = '先点上面选一张照片吧';
        setLocalError(msg);
        onError(msg);
        return;
      }
      setIsSaving(true);
      try {
        await onSaveNew({
          imageUrl: draft.imageUrl,
          caption: draft.caption.trim() || '这一刻的小美好',
          dateLabel: draft.dateLabel.trim() || formatTodayDateLabel(),
          weather: draft.weather,
          diaryText:
            draft.diaryText.trim() ||
            '把今天收集到的小碎片贴进相册里，以后翻看也会觉得很温暖。',
          fontId: draft.fontId,
          cornerAccent: draft.cornerAccent,
          stampKind: draft.stampKind,
          doodleKind: draft.doodleKind,
          mountColor: draft.mountColor,
          tiltDeg: draft.tiltDeg,
        });
        onClose();
      } catch {
        onError('保存失败，再点一次试试');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    if (mode === 'edit' && photo) {
      setIsSaving(true);
      try {
        await onUpdatePhoto(photo.id, {
          caption: draft.caption.trim() || '未命名碎片',
          dateLabel: draft.dateLabel.trim() || formatTodayDateLabel(),
          weather: draft.weather,
          diaryText: draft.diaryText,
          fontId: draft.fontId,
          cornerAccent: draft.cornerAccent,
          stampKind: draft.stampKind,
          doodleKind: draft.doodleKind,
          mountColor: draft.mountColor,
          tiltDeg: draft.tiltDeg,
        });
        onClose();
      } catch {
        onError('保存失败，再点一次试试');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleMove = async (direction: 'prev' | 'next') => {
    if (mode !== 'edit' || !photo) return;
    setIsSaving(true);
    try {
      await onMovePhoto(photo.id, direction);
    } catch {
      onError('调整顺序失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (mode !== 'edit' || !photo) return;
    setIsSaving(true);
    try {
      await onDeletePhoto(photo.id);
      onClose();
    } catch {
      onError('删除失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? '贴一张新照片' : '修改这张照片'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        data-testid="editor-modal"
        style={{ maxWidth: 'min(94vw, 500px)' }}
      >
        <div className="modal-panel__header">
          <span>{mode === 'create' ? '贴一张新照片' : '修改这张照片'}</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭编辑弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body" style={{ gap: '12px' }}>
          {localError && (
            <div
              role="alert"
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                background: '#FDF0F0',
                border: '1px solid #E8B5B8',
                color: '#7E2E35',
                fontSize: '13px',
              }}
            >
              {localError}
            </div>
          )}

          {/* 1. Big clickable photo card */}
          <input
            ref={fileInputRef}
            data-testid="editor-file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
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
            disabled={isProcessingImage}
            onClick={() => fileInputRef.current?.click()}
            style={{
              position: 'relative',
              width: '100%',
              height: '138px',
              padding: 0,
              borderRadius: '14px',
              border: draft.imageUrl ? '1px solid #E5D9CA' : '1.5px dashed #D7C2BC',
              background: draft.imageUrl ? '#EFE7DB' : '#FDF8F3',
              overflow: 'hidden',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: 'var(--ink-muted)',
              flexShrink: 0,
            }}
          >
            {draft.imageUrl ? (
              <>
                <img
                  src={draft.imageUrl}
                  alt={draft.caption || '已选照片'}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    right: '10px',
                    bottom: '10px',
                    padding: '5px 11px',
                    borderRadius: '999px',
                    background: 'rgba(46, 36, 32, 0.62)',
                    color: '#FFFDF9',
                    fontSize: '12px',
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  {isProcessingImage ? '处理中…' : '换一张'}
                </span>
              </>
            ) : (
              <>
                <ImagePlus size={26} color="#C0858C" />
                <span style={{ fontSize: '14px', fontWeight: 500, color: '#6E4C50' }}>
                  {isProcessingImage ? '正在处理照片…' : '点这里选一张照片'}
                </span>
              </>
            )}
          </button>

          {/* 2. Front short caption */}
          <div className="field-group" style={{ gap: '4px' }}>
            <label className="field-label" htmlFor="editor-caption-input">
              正面写一句话（选填）
            </label>
            <input
              id="editor-caption-input"
              data-testid="editor-caption-input"
              type="text"
              className="field-input"
              placeholder="比如：一起吃草莓蛋糕 · 05.18"
              value={draft.caption}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, caption: e.target.value }))
              }
            />
          </div>

          {/* 3. Back diary with direct font picker */}
          <div className="field-group" style={{ gap: '6px' }}>
            <label className="field-label" htmlFor="editor-diary-input">
              背面写点记录
            </label>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
              }}
            >
              {HANDWRITING_FONTS.map((font) => {
                const isActive = draft.fontId === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    data-testid={`font-option-${font.id}`}
                    aria-pressed={isActive}
                    onClick={() => handleSelectFont(font.id)}
                    className={`choice-chip ${isActive ? 'choice-chip--active' : ''}`}
                    style={{
                      minHeight: '34px',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontFamily: font.fontFamily,
                      fontSize: '15px',
                      lineHeight: 1.2,
                    }}
                  >
                    <span>{font.name}</span>
                  </button>
                );
              })}
            </div>

            <textarea
              id="editor-diary-input"
              data-testid="editor-diary-input"
              rows={3}
              className="field-textarea dotgrid-surface"
              placeholder="写下今天的心情、日期或想对TA说的话…"
              value={draft.diaryText}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, diaryText: e.target.value }))
              }
              style={{
                fontFamily: activeFontFamily,
                fontSize: '17px',
                lineHeight: 1.6,
              }}
            />
          </div>

          {/* Collapsed optional decorations & reorder */}
          <div
            style={{
              borderTop: '1px dashed #E6DACA',
              paddingTop: '8px',
            }}
          >
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              aria-expanded={showMore}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 0',
                background: 'none',
                border: 'none',
                color: 'var(--ink-muted)',
                fontSize: '12.5px',
                cursor: 'pointer',
              }}
            >
              {showMore ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              <span>更多装饰与排序（可选）</span>
            </button>

            {showMore && (
              <div
                style={{
                  marginTop: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div className="field-group" style={{ gap: '4px' }}>
                  <label className="field-label" htmlFor="editor-date-input">
                    日期
                  </label>
                  <input
                    id="editor-date-input"
                    data-testid="editor-date-input"
                    type="text"
                    className="field-input"
                    placeholder="2024. 05. 18 (周六)"
                    value={draft.dateLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, dateLabel: e.target.value }))
                    }
                  />
                </div>

                <div className="field-group" style={{ gap: '6px' }}>
                  <span className="field-label">天气</span>
                  <div className="chip-grid">
                    {WEATHER_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`choice-chip ${
                          draft.weather === opt.id ? 'choice-chip--active' : ''
                        }`}
                        style={{ minHeight: '36px', padding: '5px 10px' }}
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, weather: opt.id }))
                        }
                      >
                        <span>{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group" style={{ gap: '6px' }}>
                  <span className="field-label">角饰与角贴</span>
                  <div className="chip-grid">
                    {CORNER_ACCENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`choice-chip ${
                          draft.cornerAccent === opt.id ? 'choice-chip--active' : ''
                        }`}
                        style={{ minHeight: '36px', padding: '5px 10px' }}
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, cornerAccent: opt.id }))
                        }
                      >
                        <span>{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                    {MOUNT_COLOR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`choice-chip ${
                          draft.mountColor === opt.id ? 'choice-chip--active' : ''
                        }`}
                        style={{ minHeight: '36px', padding: '5px 10px' }}
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, mountColor: opt.id }))
                        }
                      >
                        <span>{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group" style={{ gap: '6px' }}>
                  <span className="field-label">背面邮票与涂鸦</span>
                  <div className="chip-grid">
                    {STAMP_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`choice-chip ${
                          draft.stampKind === opt.id ? 'choice-chip--active' : ''
                        }`}
                        style={{ minHeight: '36px', padding: '5px 10px' }}
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, stampKind: opt.id }))
                        }
                      >
                        <span>{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="chip-grid" style={{ marginTop: '2px' }}>
                    {DOODLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`choice-chip ${
                          draft.doodleKind === opt.id ? 'choice-chip--active' : ''
                        }`}
                        style={{ minHeight: '36px', padding: '5px 10px' }}
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, doodleKind: opt.id }))
                        }
                      >
                        <span>{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group" style={{ gap: '4px' }}>
                  <label className="field-label" htmlFor="editor-tilt-range">
                    歪一点的角度（{draft.tiltDeg > 0 ? `+${draft.tiltDeg}` : draft.tiltDeg}°）
                  </label>
                  <input
                    id="editor-tilt-range"
                    type="range"
                    min={-3.5}
                    max={3.5}
                    step={0.1}
                    value={draft.tiltDeg}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        tiltDeg: Number(e.target.value),
                      }))
                    }
                    style={{ width: '100%', accentColor: 'var(--accent-rose-deep)' }}
                  />
                </div>

                {mode === 'edit' && photo && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      data-testid="move-photo-prev-btn"
                      className="choice-chip"
                      style={{ minHeight: '36px', padding: '5px 12px' }}
                      disabled={!canMovePrev || isSaving}
                      onClick={() => handleMove('prev')}
                    >
                      <ArrowLeft size={14} />
                      <span>往前挪</span>
                    </button>
                    <button
                      type="button"
                      data-testid="move-photo-next-btn"
                      className="choice-chip"
                      style={{ minHeight: '36px', padding: '5px 12px' }}
                      disabled={!canMoveNext || isSaving}
                      onClick={() => handleMove('next')}
                    >
                      <span>往后挪</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div
          className="modal-panel__footer"
          style={{
            justifyContent: mode === 'edit' && photo ? 'space-between' : 'flex-end',
          }}
        >
          {mode === 'edit' && photo && (
            <div>
              {!confirmingDelete ? (
                <button
                  type="button"
                  data-testid="delete-photo-btn"
                  className="pill-btn"
                  disabled={isSaving}
                  onClick={() => setConfirmingDelete(true)}
                  style={{
                    minHeight: '38px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    color: '#A13A44',
                    borderColor: '#E7BFC3',
                    background: '#FFF7F7',
                  }}
                >
                  <Trash2 size={14} />
                  <span>删除</span>
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    data-testid="confirm-delete-photo-btn"
                    className="pill-btn"
                    disabled={isSaving}
                    onClick={handleConfirmDelete}
                    style={{
                      minHeight: '38px',
                      padding: '6px 12px',
                      fontSize: '13px',
                      background: '#C95460',
                      borderColor: '#B5434F',
                      color: '#FFFFFF',
                    }}
                  >
                    <span>确认删除</span>
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    disabled={isSaving}
                    onClick={() => setConfirmingDelete(false)}
                    style={{ minHeight: '38px', padding: '6px 10px', fontSize: '13px' }}
                  >
                    <span>取消</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="pill-btn"
              disabled={isSaving}
              onClick={onClose}
              style={{ minHeight: '40px', padding: '7px 14px' }}
            >
              取消
            </button>
            <button
              type="button"
              data-testid="editor-save-btn"
              className="pill-btn pill-btn--primary"
              disabled={isSaving || isProcessingImage}
              onClick={handleSave}
              style={{ minHeight: '40px', padding: '7px 18px' }}
            >
              <Check size={16} />
              <span>{isSaving ? '保存中…' : '保存'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
