import { Download, MoreVertical, PlusSquare, Share, X } from 'lucide-react';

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
      onNotify('已放到手机桌面！');
      onClose();
    } else if (result === 'unavailable') {
      onNotify('按下面两步点一下就能放到桌面');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="放到手机桌面"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" data-testid="install-guide-modal" style={{ maxWidth: 'min(92vw, 420px)' }}>
        <div className="modal-panel__header">
          <span>放到手机桌面</span>
          <button
            type="button"
            className="top-bar__btn"
            aria-label="关闭安装指引"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-panel__body" style={{ gap: '12px' }}>
          {canPromptInstall && (
            <button
              type="button"
              className="pill-btn pill-btn--primary"
              data-testid="confirm-pwa-install-btn"
              onClick={handleInstallClick}
              style={{ width: '100%', justifyContent: 'center', minHeight: 48, fontSize: 15 }}
            >
              <Download size={17} />
              <span>立刻放到桌面</span>
            </button>
          )}

          {isIOS ? (
            <>
              <div
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: '#FDF5F5',
                  border: '1px solid #E5BFC3',
                  fontSize: '14px',
                  lineHeight: 1.75,
                  color: 'var(--ink-primary)',
                }}
              >
                <strong>iPhone（Safari）两步搞定：</strong>
                <br />
                1. 点底部中间的
                <Share size={15} style={{ verticalAlign: '-2px', margin: '0 4px', color: '#8F5B60' }} />
                <strong>分享</strong>
                <br />
                2. 点
                <PlusSquare size={15} style={{ verticalAlign: '-2px', margin: '0 4px', color: '#8F5B60' }} />
                <strong>添加到主屏幕</strong> → 右上角「添加」
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                安卓手机：点浏览器菜单 →「添加到主屏幕」或「安装应用」。微信内打开请先右上角「···」→「在默认浏览器打开」。
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: '#FDF5F5',
                  border: '1px solid #E5BFC3',
                  fontSize: '14px',
                  lineHeight: 1.75,
                  color: 'var(--ink-primary)',
                }}
              >
                <strong>安卓手机两步搞定：</strong>
                <br />
                1. 点浏览器右上角或底部的
                <MoreVertical size={15} style={{ verticalAlign: '-2px', margin: '0 2px', color: '#8F5B60' }} />
                <strong>菜单</strong>
                <br />
                2. 点 <strong>安装应用</strong> 或 <strong>添加到主屏幕</strong>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                iPhone（Safari）：点底部「分享」→「添加到主屏幕」。微信内打开请先右上角「···」→「在默认浏览器打开」。
              </div>
            </>
          )}
        </div>

        <div className="modal-panel__footer">
          <button type="button" className="pill-btn" onClick={onClose}>
            知道了
          </button>
        </div>
      </div>
    </div>
  );
}
