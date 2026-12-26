import React, { useState } from 'react';
import { GitBranchPlus, X } from 'lucide-react';
import type { InsertIntermediateParentOptions } from '../treeUtils';
import type { ChildGender, TreeNode } from '../types';

interface InsertParentModalProps {
  parentName: string;
  candidates: TreeNode[];
  initialSelectedIds: string[];
  focusChildId?: string;
  onConfirm: (childIds: string[], opts: InsertIntermediateParentOptions) => void;
  onClose: () => void;
}

/**
 * Modal for inserting a missing intermediate parent (e.g., forgotten father/mother)
 * between an ancestor and one or more existing children.
 */
export const InsertParentModal: React.FC<InsertParentModalProps> = ({
  parentName,
  candidates,
  initialSelectedIds,
  focusChildId,
  onConfirm,
  onClose,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<ChildGender>('son');
  const [living, setLiving] = useState(true);
  const [includeSpouse, setIncludeSpouse] = useState(true);

  const selectedSet = new Set(selectedIds);
  const focusChild = focusChildId ? candidates.find((c) => c.id === focusChildId) : undefined;

  const toggleChild = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    onConfirm(selectedIds, {
      name: name.trim() || '[Unknown Ancestor]',
      gender,
      living,
      includeSpouse,
    });
  };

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
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          width: 'min(470px, 95vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: 14,
          padding: 20,
          boxShadow: '0 22px 54px rgba(15, 23, 42, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: '#f0f9ff',
                border: '1px solid #bae6fd',
                color: '#0369a1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <GitBranchPlus size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                Insert Missing Parent Above
              </h3>
              <p style={{ margin: 0, fontSize: 11.5, color: '#475569' }}>
                Places a new parent directly under <strong>{parentName}</strong>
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

        <div>
          <label style={labelStyle}>New Parent Name (optional)</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Leave blank for [Unknown Ancestor]"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>New Parent Role under {parentName}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => setGender('son')}
              style={{
                padding: '7px 10px',
                borderRadius: 7,
                border: `1.5px solid ${gender === 'son' ? '#0f766e' : '#cbd5e1'}`,
                background: gender === 'son' ? '#f0fdf4' : '#f8fafc',
                color: gender === 'son' ? '#0f766e' : '#475569',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Son (Father Line)
            </button>
            <button
              type="button"
              onClick={() => setGender('daughter')}
              style={{
                padding: '7px 10px',
                borderRadius: 7,
                border: `1.5px solid ${gender === 'daughter' ? '#9d174d' : '#cbd5e1'}`,
                background: gender === 'daughter' ? '#fdf2f8' : '#f8fafc',
                color: gender === 'daughter' ? '#9d174d' : '#475569',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Daughter (Mother Line)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <label style={checkLabelStyle}>
            <input
              type="checkbox"
              checked={includeSpouse}
              onChange={(e) => setIncludeSpouse(e.target.checked)}
            />
            Include Spouse card
          </label>
          <label style={checkLabelStyle}>
            <input
              type="checkbox"
              checked={living}
              onChange={(e) => setLiving(e.target.checked)}
            />
            Living
          </label>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>
              Move These Children Under New Parent ({selectedIds.length}/{candidates.length})
            </label>
            <div style={{ display: 'inline-flex', gap: 6 }}>
              {focusChild && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([focusChild.id])}
                  style={miniLinkBtn}
                >
                  Only {focusChild.primary.name.slice(0, 14)}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedIds(candidates.map((c) => c.id))}
                style={miniLinkBtn}
              >
                Select All
              </button>
            </div>
          </div>

          <div
            style={{
              maxHeight: 190,
              overflowY: 'auto',
              border: '1px solid #cbd5e1',
              borderRadius: 9,
              background: '#f8fafc',
              padding: 6,
              display: 'grid',
              gap: 4,
            }}
          >
            {candidates.map((child) => {
              const checked = selectedSet.has(child.id);
              const isDaughter = child.primary.gender === 'daughter';
              return (
                <label
                  key={child.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '6px 8px',
                    borderRadius: 7,
                    background: checked ? '#ffffff' : 'transparent',
                    border: `1px solid ${checked ? '#99f6e4' : 'transparent'}`,
                    cursor: 'pointer',
                    fontSize: 12.5,
                    color: '#0f172a',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChild(child.id)}
                    />
                    <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {child.primary.name}
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: isDaughter ? '#fce7f3' : '#ecfdf5',
                      color: isDaughter ? '#9d174d' : '#0f766e',
                      flexShrink: 0,
                    }}
                  >
                    {isDaughter ? 'Daughter' : 'Son'}
                    {child.children.length > 0 ? ` · ${child.children.length} child` : ''}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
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
          <button
            type="submit"
            disabled={selectedIds.length === 0}
            style={{
              background: selectedIds.length === 0 ? '#94a3b8' : '#0369a1',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '7px 16px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: selectedIds.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Insert Parent
          </button>
        </div>
      </form>
    </div>
  );
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  color: '#475569',
  marginBottom: 4,
  fontWeight: 600,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: 7,
  padding: '8px 10px',
  color: '#0f172a',
  fontSize: 12.5,
  outline: 'none',
};

const checkLabelStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 12,
  color: '#334155',
  fontWeight: 600,
  cursor: 'pointer',
};

const miniLinkBtn: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#0369a1',
  fontSize: 11,
  fontWeight: 700,
  cursor: 'pointer',
  padding: '0 2px',
};
