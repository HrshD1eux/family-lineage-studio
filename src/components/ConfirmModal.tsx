import React from 'react';
import { AlertTriangle, Info, X } from 'lucide-react';

export interface DialogState {
  kind: 'confirm' | 'alert';
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm?: () => void;
}

interface ConfirmModalProps {
  dialog: DialogState;
  onClose: () => void;
}

/**
 * Custom studio-themed modal replacing native browser window.confirm() and window.alert().
 */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({ dialog, onClose }) => {
  const isDanger = Boolean(dialog.danger);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          width: 'min(410px, 95vw)',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: 14,
          padding: 20,
          boxShadow: '0 22px 54px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: isDanger ? '#fef2f2' : '#f0fdfa',
                border: `1px solid ${isDanger ? '#fecaca' : '#99f6e4'}`,
                color: isDanger ? '#dc2626' : '#0f766e',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isDanger ? <AlertTriangle size={16} /> : <Info size={16} />}
            </div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{dialog.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 2 }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: '0 0 18px', fontSize: 13, lineHeight: 1.55, color: '#334155' }}>
          {dialog.message}
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          {dialog.kind === 'confirm' && (
            <button
              type="button"
              onClick={onClose}
              style={{
                background: '#f8fafc',
                color: '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: 8,
                padding: '7px 14px',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => {
              const cb = dialog.onConfirm;
              onClose();
              cb?.();
            }}
            style={{
              background: isDanger ? '#dc2626' : '#0f766e',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '7px 16px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {dialog.confirmLabel || (dialog.kind === 'confirm' ? 'Confirm' : 'OK')}
          </button>
        </div>
      </div>
    </div>
  );
};
