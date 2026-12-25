import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';

export interface InstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  canPromptInstall: boolean;
  onTriggerInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function InstallGuideModal({
  isOpen,
  isIOS,
  canPromptInstall,
  onTriggerInstall,
  onClose,
  onNotify,
}: InstallGuideModalProps) {
  if (!isOpen) {
    return null;
  }

  const handleInstallClick = async () => {
    const result = await onTriggerInstall();
    if (result === 'accepted') {
      onNotify('已开始添加到桌面，稍后可在桌面直接打开！');
      onClose();
    } else if (result === 'unavailable') {
      onNotify('请按下方步骤使用浏览器「添加到主屏幕」');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="添加到手机桌面指引"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" data-testid="install-guide-modal">
        <div className="modal-panel__header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Smartphone size={17} />
            <span>添加到手机桌面（App 体验）</span>
          </span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭安装指引"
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
              lineHeight: 1.6,
              color: 'var(--ink-muted)',
            }}
          >
            添加到主屏幕后，桌面会生成一个专属手账图标，点开即为全屏无地址栏的独立纪念册，支持离线翻阅和随时添加照片。
          </p>

          {canPromptInstall && (
            <button
              type="button"
              className="pill-btn pill-btn--primary"
              data-testid="confirm-pwa-install-btn"
              onClick={handleInstallClick}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Download size={16} />
              <span>立即安装到桌面</span>
            </button>
          )}

          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: isIOS ? '#FDF5F5' : '#FFFFFF',
              border: isIOS ? '1px solid #E5BFC3' : '1px solid #E8DFD3',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              iPhone（使用 Safari 浏览器）
            </div>
            <div style={{ fontSize: '13px', lineHeight: 1.65, color: 'var(--ink-primary)' }}>
              1. 点击屏幕底部中间的
              <Share
                size={14}
                style={{ verticalAlign: '-2px', margin: '0 4px', color: '#8F5B60' }}
              />
              <strong>分享</strong> 按钮；
              <br />
              2. 向下滑找到并点击
              <PlusSquare
                size={14}
                style={{ verticalAlign: '-2px', margin: '0 4px', color: '#8F5B60' }}
              />
              <strong>添加到主屏幕</strong> → 右上角「添加」。
            </div>
          </div>

          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: !isIOS ? '#FDF5F5' : '#FFFFFF',
              border: !isIOS ? '1px solid #E5BFC3' : '1px solid #E8DFD3',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              安卓手机（Chrome / Edge / 系统浏览器）
            </div>
            <div style={{ fontSize: '13px', lineHeight: 1.65, color: 'var(--ink-primary)' }}>
              1. 点击浏览器右上角或底部的
              <MoreVertical
                size={14}
                style={{ verticalAlign: '-2px', margin: '0 2px', color: '#8F5B60' }}
              />
              <strong>菜单</strong> 按钮；
              <br />
              2. 选择 <strong>安装应用</strong> 或 <strong>添加到主屏幕</strong> 即可生成桌面图标。
            </div>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '12px',
              lineHeight: 1.5,
              color: 'var(--ink-soft)',
            }}
          >
            提示：如果在微信内打开，请先点右上角「···」→「在默认浏览器中打开」，再添加到主屏幕。
          </p>
        </div>

        <div className="modal-panel__footer">
          <button type="button" className="pill-btn" onClick={onClose}>
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
}
