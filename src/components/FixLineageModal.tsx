import React, { useState } from 'react';
import { Check, CheckCircle2, Wrench, X } from 'lucide-react';
import type { FixLineageOptions, FixLineageSummary } from '../treeUtils';

interface FixLineageModalProps {
  detectedIssues: string[];
  onApply: (options: FixLineageOptions) => FixLineageSummary;
  onClose: () => void;
}

/**
 * Interactive modal for upgrading/repairing older saved .json / .ftree lineage files
 * and reviewing an exact changelog of everything that changed.
 */
export const FixLineageModal: React.FC<FixLineageModalProps> = ({
  detectedIssues,
  onApply,
  onClose,
}) => {
  const [rebuildHindi, setRebuildHindi] = useState(true);
  const [resetSiblingOrderToAuto, setResetSiblingOrderToAuto] = useState(true);
  const [inheritRootVillage, setInheritRootVillage] = useState(true);
  const [report, setReport] = useState<FixLineageSummary | null>(null);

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
          width: 'min(520px, 95vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: 14,
          padding: 20,
          boxShadow: '0 22px 54px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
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
              {report ? <CheckCircle2 size={17} /> : <Wrench size={16} />}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                {report ? 'Lineage Repaired — What Changed' : 'Fix & Upgrade Older Lineage'}
              </h3>
              <p style={{ margin: 0, fontSize: 11.5, color: '#475569' }}>
                {report
                  ? `${report.changes.length} update(s) applied cleanly to this project`
                  : 'Safely repairs old saved files to work with the latest features'}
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

        {report ? (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 6,
                marginBottom: 12,
              }}
            >
              <MetricBox label="Schema" value={report.nodesRepaired} />
              <MetricBox label="Hindi" value={report.hindiCleared} />
              <MetricBox label="Orders" value={report.ordersReset} />
              <MetricBox label="Villages" value={report.villagesFilled} />
            </div>

            {report.changes.length > 0 ? (
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 9,
                  padding: '10px 12px',
                  maxHeight: '42vh',
                  overflowY: 'auto',
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                  Detailed Changes:
                </div>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 18,
                    display: 'grid',
                    gap: 5,
                    fontSize: 12,
                    color: '#334155',
                    lineHeight: 1.45,
                  }}
                >
                  {report.changes.map((chg, idx) => (
                    <li key={idx}>{chg}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div
                style={{
                  background: '#f0fdfa',
                  border: '1px solid #99f6e4',
                  borderRadius: 9,
                  padding: '12px 14px',
                  marginBottom: 16,
                  fontSize: 12.5,
                  color: '#0f766e',
                  fontWeight: 600,
                }}
              >
                Everything is already up to date — zero changes were needed.
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                style={{
                  background: '#0f766e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 8,
                  padding: '7px 18px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Check size={14} /> Done
              </button>
            </div>
          </>
        ) : (
          <>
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
                  const summary = onApply({ rebuildHindi, resetSiblingOrderToAuto, inheritRootVillage });
                  setReport(summary);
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
          </>
        )}
      </div>
    </div>
  );
};

const MetricBox: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div
    style={{
      background: value > 0 ? '#f0fdfa' : '#f8fafc',
      border: `1px solid ${value > 0 ? '#99f6e4' : '#e2e8f0'}`,
      borderRadius: 8,
      padding: '6px 8px',
      textAlign: 'center',
    }}
  >
    <div style={{ fontSize: 15, fontWeight: 800, color: value > 0 ? '#0f766e' : '#64748b' }}>{value}</div>
    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#475569' }}>{label}</div>
  </div>
);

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
