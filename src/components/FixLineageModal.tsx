import React, { useState } from 'react';
import { CheckCircle2, Wrench, X } from 'lucide-react';
import type { FixLineageOptions } from '../treeUtils';

interface FixLineageModalProps {
  detectedIssues: string[];
  onApply: (options: FixLineageOptions) => void;
  onClose: () => void;
}

/**
 * Interactive modal for upgrading and repairing older saved .json / .ftree lineage files.
 */
export const FixLineageModal: React.FC<FixLineageModalProps> = ({
  detectedIssues,
  onApply,
  onClose,
}) => {
  const [rebuildHindi, setRebuildHindi] = useState(true);
  const [resetSiblingOrderToAuto, setResetSiblingOrderToAuto] = useState(true);
  const [inheritRootVillage, setInheritRootVillage] = useState(true);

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
          width: 'min(480px, 95vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: 14,
          padding: 20,
          boxShadow: '0 22px 54px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                color: '#0f766e',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Wrench size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                Fix &amp; Upgrade Older Lineage
              </h3>
              <p style={{ margin: 0, fontSize: 11.5, color: '#475569' }}>
                Safely repairs old saved files to work with the latest features
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 2 }}
          >
            <X size={18} />
          </button>
        </div>

        {detectedIssues.length > 0 && (
          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: 9,
              padding: '9px 12px',
              marginBottom: 12,
              fontSize: 12,
              color: '#92400e',
            }}
          >
            <strong style={{ display: 'block', marginBottom: 4 }}>Detected from opened file:</strong>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 3 }}>
              {detectedIssues.map((iss, idx) => (
                <li key={idx}>{iss}</li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
          <div
            style={{
              padding: '9px 11px',
              borderRadius: 9,
              background: '#f0fdfa',
              border: '1px solid #99f6e4',
              fontSize: 12,
              color: '#0f766e',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>
              <strong>Schema, IDs &amp; Embedded Fonts</strong> (always applied): fixes missing IDs, DOD fields, Unknown
              flags, Paternal/Maternal structure, and upgrades legacy fonts to embedded <code>RAJ 07</code>.
            </span>
          </div>

          <label style={optionCardStyle}>
            <input
              type="checkbox"
              checked={rebuildHindi}
              onChange={(e) => setRebuildHindi(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <div>
              <div style={optTitleStyle}>Rebuild Hindi (Kruti Dev) from English names &amp; villages</div>
              <div style={optDescStyle}>
                Clears old inaccurate Hindi overrides so the upgraded converter regenerates crisp Hindi automatically.
              </div>
            </div>
          </label>

          <label style={optionCardStyle}>
            <input
              type="checkbox"
              checked={resetSiblingOrderToAuto}
              onChange={(e) => setResetSiblingOrderToAuto(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <div>
              <div style={optTitleStyle}>Reset sibling order to Smart Auto (Left = Elder / Eldest)</div>
              <div style={optDescStyle}>
                Applies automatic Elder/Younger (2 children) and Eldest/Middle/Youngest (3+ children) while keeping Custom badges.
              </div>
            </div>
          </label>

          <label style={optionCardStyle}>
            <input
              type="checkbox"
              checked={inheritRootVillage}
              onChange={(e) => setInheritRootVillage(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <div>
              <div style={optTitleStyle}>Fill empty descendant villages from GGGG-Grandparent</div>
              <div style={optDescStyle}>
                Copies the root ancestor’s village to any member whose village field was left blank.
              </div>
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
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
            Skip
          </button>
          <button
            type="button"
            onClick={() => {
              onApply({ rebuildHindi, resetSiblingOrderToAuto, inheritRootVillage });
              onClose();
            }}
            style={{
              background: '#0f766e',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '7px 16px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Wrench size={14} /> Apply Repairs
          </button>
        </div>
      </div>
    </div>
  );
};

const optionCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 9,
  padding: '9px 11px',
  borderRadius: 9,
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  cursor: 'pointer',
};

const optTitleStyle: React.CSSProperties = {
  fontSize: 12.5,
  fontWeight: 700,
  color: '#0f172a',
};

const optDescStyle: React.CSSProperties = {
  fontSize: 11.5,
  color: '#475569',
  lineHeight: 1.4,
  marginTop: 2,
};
