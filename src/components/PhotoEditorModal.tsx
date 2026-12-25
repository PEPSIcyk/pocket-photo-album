import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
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
  return {
    imageUrl: '',
    caption: '',
    dateLabel: formatTodayDateLabel(),
    weather: 'sunny',
    diaryText: '',
    fontId: DEFAULT_HANDWRITING_FONT_ID,
    cornerAccent: 'pink-bow',
    stampKind: 'strawberry',
    doodleKind: 'cake',
    mountColor: 'blush',
    tiltDeg: -1.4,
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(createInitialDraft(mode, photo));
    setLocalError(null);
    setConfirmingDelete(false);
    setIsProcessingImage(false);
    setIsSaving(false);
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
  const activeWeatherSymbol =
    WEATHER_OPTIONS.find((w) => w.id === draft.weather)?.symbol ?? '☀️';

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
          : '图片读取或压缩失败，请换一张图片重试';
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
        onError('字体切换保存失败，请重试');
      }
    }
  };

  const handleSave = async () => {
    setLocalError(null);

    if (mode === 'create') {
      if (!draft.imageUrl) {
        const msg = '请先上传一张照片再保存';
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
        onError('保存新照片失败，请重试');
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
        onError('更新照片信息失败，请重试');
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
      onError('调整照片顺序失败，请重试');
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
      onError('删除照片失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? '添加新照片' : '编辑照片与手写日记'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        data-testid="editor-modal"
        style={{ maxWidth: 'min(94vw, 560px)' }}
      >
        <div className="modal-panel__header">
          <span>{mode === 'create' ? '＋ 贴入新照片' : '✎ 编辑照片与背面记录'}</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭编辑弹窗"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body">
          {localError && (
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
              {localError}
            </div>
          )}

          {/* Photo upload / replace area */}
          <div className="field-group">
            <span className="field-label">
              {mode === 'create' ? '选择照片（自动本地压缩）' : '照片预览与替换'}
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: '124px',
                  height: '92px',
                  borderRadius: '8px',
                  border: '1px dashed #D7C8B7',
                  background: '#F4EDE2',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {draft.imageUrl ? (
                  <img
                    src={draft.imageUrl}
                    alt={draft.caption || '预览照片'}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>
                    暂无照片
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1 1 180px' }}>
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
                  className="pill-btn"
                  disabled={isProcessingImage}
                  onClick={() => fileInputRef.current?.click()}
                  style={{ width: 'fit-content' }}
                >
                  <ImagePlus size={16} />
                  <span>
                    {isProcessingImage
                      ? '正在压缩照片…'
                      : draft.imageUrl
                        ? '更换照片'
                        : '上传照片'}
                  </span>
                </button>
                <span style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>
                  支持 JPG / PNG / WebP，完全本地处理，不经过任何服务器。
                </span>
              </div>
            </div>
          </div>

          {/* Front caption */}
          <div className="field-group">
            <label className="field-label" htmlFor="editor-caption-input">
              正面标题（显示在拍立得/花边卡片下方）
            </label>
            <input
              id="editor-caption-input"
              data-testid="editor-caption-input"
              type="text"
              className="field-input"
              placeholder="例如：草莓蛋糕与你 · 05.18"
              value={draft.caption}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, caption: e.target.value }))
              }
            />
          </div>

          {/* Date & Weather */}
          <div className="field-group">
            <label className="field-label" htmlFor="editor-date-input">
              背面日期标注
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

          <div className="field-group">
            <span className="field-label">当日天气</span>
            <div className="chip-grid">
              {WEATHER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${
                    draft.weather === opt.id ? 'choice-chip--active' : ''
                  }`}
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

          {/* Back diary text */}
          <div className="field-group">
            <label className="field-label" htmlFor="editor-diary-input">
              背面手写日记（支持多行记录，长文可在卡片背面上下滑动阅读）
            </label>
            <textarea
              id="editor-diary-input"
              data-testid="editor-diary-input"
              rows={4}
              className="field-textarea"
              placeholder="写下这一刻的心情、对话或小细节..."
              value={draft.diaryText}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, diaryText: e.target.value }))
              }
            />
          </div>

          {/* Handwriting Font Selector (5 bundled fonts + live preview) */}
          <div className="field-group">
            <span className="field-label">
              手写字体（同时应用于照片正面标题与背面日记）
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                gap: '8px',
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
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      padding: '8px 11px',
                      minHeight: '58px',
                      gap: '2px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        fontSize: '12px',
                        color: isActive ? '#6B363C' : 'var(--ink-muted)',
                      }}
                    >
                      <span>{font.name}</span>
                      {isActive && <Check size={14} />}
                    </div>
                    <span
                      style={{
                        fontFamily: font.fontFamily,
                        fontSize: '16px',
                        lineHeight: 1.3,
                        color: 'var(--ink-primary)',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {font.samplePreview}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Handwriting Preview Card */}
            <div
              className="dotgrid-surface"
              style={{
                marginTop: '4px',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #E5D9CA',
              }}
            >
              <div
                style={{
                  fontSize: '11.5px',
                  color: 'var(--ink-soft)',
                  marginBottom: '4px',
                }}
              >
                实时效果预览 · {draft.dateLabel || formatTodayDateLabel()} {activeWeatherSymbol}
              </div>
              <div
                style={{
                  fontFamily: activeFontFamily,
                  fontSize: '18px',
                  color: 'var(--ink-primary)',
                  marginBottom: '4px',
                }}
              >
                {draft.caption.trim() || '草莓蛋糕与你 · 05.18'}
              </div>
              <div
                style={{
                  fontFamily: activeFontFamily,
                  fontSize: '15px',
                  lineHeight: 1.5,
                  color: 'var(--ink-muted)',
                  whiteSpace: 'pre-wrap',
                  maxHeight: '68px',
                  overflow: 'hidden',
                }}
              >
                {draft.diaryText.trim() ||
                  '每次翻到这张照片，都好像又能感受到那天的微风。'}
              </div>
            </div>
          </div>

          {/* Scrapbook Decorations */}
          <div className="field-group">
            <span className="field-label">正面角饰与卡纸角贴</span>
            <div className="chip-grid">
              {CORNER_ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${
                    draft.cornerAccent === opt.id ? 'choice-chip--active' : ''
                  }`}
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

          <div className="field-group">
            <span className="field-label">背面邮票与手绘涂鸦</span>
            <div className="chip-grid">
              {STAMP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${
                    draft.stampKind === opt.id ? 'choice-chip--active' : ''
                  }`}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, stampKind: opt.id }))
                  }
                >
                  <span>{opt.symbol}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <div className="chip-grid" style={{ marginTop: '4px' }}>
              {DOODLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${
                    draft.doodleKind === opt.id ? 'choice-chip--active' : ''
                  }`}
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

          <div className="field-group">
            <label className="field-label" htmlFor="editor-tilt-range">
              内页倾斜角度（{draft.tiltDeg > 0 ? `+${draft.tiltDeg}` : draft.tiltDeg}°）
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

          {/* Reorder & Delete in Edit mode */}
          {mode === 'edit' && photo && (
            <div
              style={{
                paddingTop: '10px',
                borderTop: '1px dashed #E4D9C9',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    data-testid="move-photo-prev-btn"
                    className="choice-chip"
                    disabled={!canMovePrev || isSaving}
                    onClick={() => handleMove('prev')}
                  >
                    <ArrowLeft size={15} />
                    <span>前移</span>
                  </button>
                  <button
                    type="button"
                    data-testid="move-photo-next-btn"
                    className="choice-chip"
                    disabled={!canMoveNext || isSaving}
                    onClick={() => handleMove('next')}
                  >
                    <span>后移</span>
                    <ArrowRight size={15} />
                  </button>
                </div>

                {!confirmingDelete ? (
                  <button
                    type="button"
                    data-testid="delete-photo-btn"
                    className="choice-chip"
                    disabled={isSaving}
                    onClick={() => setConfirmingDelete(true)}
                    style={{
                      color: '#A13A44',
                      borderColor: '#E7BFC3',
                      background: '#FFF7F7',
                    }}
                  >
                    <Trash2 size={15} />
                    <span>删除照片</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      data-testid="confirm-delete-photo-btn"
                      className="choice-chip"
                      disabled={isSaving}
                      onClick={handleConfirmDelete}
                      style={{
                        background: '#C95460',
                        borderColor: '#B5434F',
                        color: '#FFFFFF',
                      }}
                    >
                      <span>确认删除</span>
                    </button>
                    <button
                      type="button"
                      className="choice-chip"
                      disabled={isSaving}
                      onClick={() => setConfirmingDelete(false)}
                    >
                      <span>取消</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="modal-panel__footer">
          <button
            type="button"
            className="pill-btn"
            disabled={isSaving}
            onClick={onClose}
          >
            取消
          </button>
          <button
            type="button"
            data-testid="editor-save-btn"
            className="pill-btn pill-btn--primary"
            disabled={isSaving || isProcessingImage}
            onClick={handleSave}
          >
            <Check size={16} />
            <span>{isSaving ? '正在保存…' : '保存'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
