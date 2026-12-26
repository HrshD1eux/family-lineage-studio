import React, { useState } from 'react';
import { Lock, Unlock, X } from 'lucide-react';

interface CryptoModalProps {
  mode: 'encrypt' | 'decrypt';
  errorMsg?: string;
  onSubmit: (password: string) => void;
  onClose: () => void;
}

export const CryptoModal: React.FC<CryptoModalProps> = ({
  mode,
  errorMsg,
  onSubmit,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState('');

  const minLen = mode === 'encrypt' ? 8 : 4;

  const strengthInfo = (() => {
    if (mode !== 'encrypt' || password.length === 0) return null;
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
    if (password.length < 8) return { label: 'Too short (min 8 chars)', color: '#b91c1c' };
    if (score <= 2) return { label: 'Fair — add numbers/symbols or more words', color: '#b45309' };
    return { label: 'Strong passphrase', color: '#0f766e' };
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < minLen) {
      setLocalError(
        mode === 'encrypt'
          ? 'Use a passphrase of at least 8 characters (a multi-word phrase is strongest).'
          : 'Enter the passphrase (at least 4 characters).'
      );
      return;
    }
    if (mode === 'encrypt' && password !== confirm) {
      setLocalError('Passphrases do not match.');
      return;
    }
    setLocalError('');
    onSubmit(password);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: 20,
      }}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(430px, 95vw)',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: 12,
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {mode === 'encrypt' ? <Lock size={16} color="#0f766e" /> : <Unlock size={16} color="#0284c7" />}
            <h3 style={{ margin: 0, fontSize: 15, color: '#0f172a' }}>
              {mode === 'encrypt' ? 'Save AES-256 Encrypted (.ftree)' : 'Unlock Encrypted (.ftree)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              color: '#334155',
              width: 28,
              height: 28,
              borderRadius: 7,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={14} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12, color: '#475569', lineHeight: 1.45 }}>
          {mode === 'encrypt'
            ? 'Encrypted locally in your browser using PBKDF2-SHA256 + AES-256-GCM. No password is ever stored or transmitted.'
            : 'Enter the passphrase used to encrypt this .ftree archive.'}
        </p>

        <div>
          <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 4, fontWeight: 600 }}>
            Passphrase
          </label>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'encrypt' ? 'At least 8 characters' : 'Enter passphrase'}
            style={inputStyle}
          />
          {strengthInfo && (
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 600, color: strengthInfo.color }}>
              {strengthInfo.label}
            </div>
          )}
        </div>

        {mode === 'encrypt' && (
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 4, fontWeight: 600 }}>
              Confirm Passphrase
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter passphrase"
              style={inputStyle}
            />
          </div>
        )}

        {(localError || errorMsg) && (
          <div style={{ fontSize: 12, color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', padding: '7px 10px', borderRadius: 7 }}>
            {localError || errorMsg}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f8fafc',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              background: '#0f766e',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {mode === 'encrypt' ? 'Encrypt & Download' : 'Decrypt & Open'}
          </button>
        </div>
      </form>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: 7,
  padding: '8px 10px',
  color: '#0f172a',
  fontSize: 13,
  outline: 'none',
};
