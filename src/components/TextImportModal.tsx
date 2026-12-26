import React, { useState } from 'react';
import { X } from 'lucide-react';
import { parseIndentedText, serializeToIndentedText } from '../treeUtils';
import type { LineageKey, TreeNode } from '../types';

interface TextImportModalProps {
  lineage: LineageKey;
  root: TreeNode;
  onApply: (nextRoot: TreeNode) => void;
  onClose: () => void;
}

export const TextImportModal: React.FC<TextImportModalProps> = ({
  lineage,
  root,
  onApply,
  onClose,
}) => {
  const [text, setText] = useState(() => serializeToIndentedText(root));

  return (
    <div style={backdropStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>
              Indented Outline Editor — {lineage === 'paternal' ? 'Paternal Lineage' : 'Maternal Lineage'}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#475569' }}>
              Start at the top with your oldest ancestor. Indent with <b>2 spaces or Tab</b> for each child generation. Use <code>+</code> for a spouse and <code>[Unknown]</code> for missing names.
            </p>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            marginBottom: 10,
            padding: '7px 10px',
            borderRadius: 8,
            background: '#fffbeb',
            border: '1px solid #fde68a',
            fontSize: 11.5,
            lineHeight: 1.45,
            color: '#92400e',
          }}
        >
          <strong>Note:</strong> Fields not shown in the outline (custom Hindi Kruti text, Daughter role, DOD, birth time, birth order, living status, and notes) are preserved automatically for lines whose names match existing cards. Renaming or deleting a line resets or removes that card’s extra metadata.
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          style={{
            width: '100%',
            height: 'min(360px, 44vh)',
            background: '#f8fafc',
            color: '#0f172a',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            padding: 12,
            fontFamily: 'Consolas, monospace',
            fontSize: 12.5,
            lineHeight: 1.5,
            outline: 'none',
            resize: 'vertical',
          }}
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginTop: 12,
          }}
        >
          <span style={{ fontSize: 11.5, color: '#475569' }}>
            Example: <code>[Unknown Great-Grandfather] + Great-Grandmother (~1938, Hisar)</code>
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={secondaryBtnStyle}>
              Cancel
            </button>
            <button
              onClick={() => {
                const parsed = parseIndentedText(text, root.primary.origin, root);
                onApply(parsed);
                onClose();
              }}
              style={primaryBtnStyle}
            >
              Update Tree
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 50,
  padding: 20,
};

const modalStyle: React.CSSProperties = {
  width: 'min(760px, 96vw)',
  background: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: 12,
  padding: 18,
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.2)',
};

const closeBtnStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  color: '#334155',
  width: 30,
  height: 30,
  borderRadius: 7,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#0f766e',
  color: '#ffffff',
  border: 'none',
  borderRadius: 8,
  padding: '8px 14px',
  fontSize: 12.5,
  fontWeight: 700,
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#f8fafc',
  color: '#0f172a',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  padding: '8px 14px',
  fontSize: 12.5,
  fontWeight: 600,
  cursor: 'pointer',
};
