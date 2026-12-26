import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Clock,
  GitBranchPlus,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  User,
  UserPlus,
  UserX,
} from 'lucide-react';
import { toKrutiDev } from '../hindiTranslit';
import { getBirthOrderBadge, resolveAutoBirthOrder, resolveFontStack } from '../layoutEngine';
import type { BirthOrder, ChildGender, HindiStyle, LanguageMode, PersonInfo, TreeNode } from '../types';

interface InspectorPanelProps {
  node: TreeNode | null;
  isRoot: boolean;
  rootVillage: string;
  lang: LanguageMode;
  hindiStyle: HindiStyle;
  hiFont?: string;
  siblingPos: { index: number; total: number } | null;
  stats: { nodes: number; people: number; unknown: number; generations: number };
  isMobile?: boolean;
  onCloseMobile?: () => void;
  onUpdatePerson: (which: 'primary' | 'spouse', patch: Partial<PersonInfo>) => void;
  onAddSpouse: () => void;
  onRemoveSpouse: () => void;
  onAddChild: (gender?: ChildGender) => void;
  onAddSibling: (gender: ChildGender) => void;
  onAddParentAbove: () => void;
  onInsertParentForChildren: () => void;
  onMoveSibling: (dir: -1 | 1) => void;
  onDeleteBranch: () => void;
}

const PersonForm: React.FC<{
  heading: string;
  badgeColor: string;
  person: PersonInfo;
  isRootPrimary: boolean;
  siblingPos?: { index: number; total: number } | null;
  rootVillage: string;
  lang: LanguageMode;
  hindiStyle: HindiStyle;
  hiFont?: string;
  onChange: (patch: Partial<PersonInfo>) => void;
  extraAction?: React.ReactNode;
}> = ({ heading, badgeColor, person, isRootPrimary, siblingPos, rootVillage, lang, hindiStyle, hiFont, onChange, extraAction }) => {
  const autoKrutiName = toKrutiDev(person.name, undefined, hindiStyle);
  const effectiveKrutiName = toKrutiDev(person.name, person.nameKruti, hindiStyle);
  const effectiveKrutiVillage = toKrutiDev(person.origin, person.originKruti, hindiStyle);
  const hiFontStack = resolveFontStack(hiFont, 'hi');
  const autoOrder = siblingPos ? resolveAutoBirthOrder(siblingPos.index, siblingPos.total) : '';
  const autoBadgeEn = autoOrder ? getBirthOrderBadge(autoOrder, 'en', hindiStyle, undefined, person) : null;
  const autoBadgeHi = autoOrder ? getBirthOrderBadge(autoOrder, 'hi', hindiStyle, undefined, person) : null;
  const customKrutiPreview = toKrutiDev(person.birthOrderCustom || '', person.birthOrderCustomKruti || '', hindiStyle);
  const isDaughter = person.gender === 'daughter';

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: 12,
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        style={{
          padding: '9px 12px',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: badgeColor, textTransform: 'uppercase' }}>
          <User size={13} /> {heading}
        </span>
        {extraAction}
      </div>

      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <label style={labelStyle}>Full Name (English)</label>
          <input
            value={person.name}
            onChange={(e) => {
              const val = e.target.value;
              onChange({
                name: val,
                isUnknown: val.trim() === '' || /unknown/i.test(val) || val.trim() === '?',
              });
            }}
            placeholder="e.g., Grandmother Name or [Unknown]"
            style={inputStyle}
          />
        </div>

        {/* Editable Hindi Kruti Dev field */}
        <div
          style={{
            background: '#fcfaf5',
            border: '1px solid #e7decb',
            borderRadius: 9,
            padding: 9,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ ...labelStyle, marginBottom: 0, color: '#7c542d' }}>
              Hindi (Kruti Dev 010/011)
            </label>
            {person.nameKruti && (
              <button
                type="button"
                onClick={() => onChange({ nameKruti: '' })}
                title="Reset to auto-converted Kruti Dev"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#0f766e',
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <RotateCcw size={10} /> Auto
              </button>
            )}
          </div>
          <input
            value={person.nameKruti || autoKrutiName}
            onChange={(e) => onChange({ nameKruti: e.target.value })}
            placeholder="Type Unicode Hindi OR raw Kruti Dev"
            style={{
              ...inputStyle,
              fontFamily: 'Consolas, monospace',
              fontSize: 11.5,
              borderColor: '#ddd2be',
            }}
          />
          <div
            style={{
              padding: '5px 9px',
              borderRadius: 7,
              background: '#ffffff',
              border: '1px dashed #d6c8b0',
              fontFamily: hiFontStack,
              fontSize: '15pt',
              color: '#1f1812',
              minHeight: 30,
              lineHeight: 1.25,
            }}
            title={`Live Hindi 15pt preview (${hindiStyle === 'casual' ? 'Casual' : 'Shudh'})`}
          >
            {effectiveKrutiName}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '2px 0' }}>
          <label style={checkLabelStyle}>
            <input
              type="checkbox"
              checked={person.isUnknown}
              onChange={(e) => onChange({ isUnknown: e.target.checked })}
            />
            Unknown (dashed)
          </label>
          <label style={checkLabelStyle}>
            <input
              type="checkbox"
              checked={person.living}
              onChange={(e) => onChange({ living: e.target.checked })}
            />
            Living
          </label>
          {!person.living && (
            <span
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                fontWeight: 700,
                color: '#7c2d12',
                background: '#ffedd5',
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              Expired
            </span>
          )}
        </div>

        {!isRootPrimary && siblingPos !== undefined && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={labelStyle}>Child Role (Card Color &amp; Hindi Label)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => onChange({ gender: 'son' })}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 7,
                    border: `1.5px solid ${!isDaughter ? '#0f766e' : '#cbd5e1'}`,
                    background: !isDaughter ? '#f0fdf4' : '#f8fafc',
                    color: !isDaughter ? '#0f766e' : '#475569',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Son {lang === 'hi' ? (hindiStyle === 'shudh' ? '(पुत्र)' : '(बेटा)') : ''}
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ gender: 'daughter' })}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 7,
                    border: `1.5px solid ${isDaughter ? '#9d174d' : '#cbd5e1'}`,
                    background: isDaughter ? '#fdf2f8' : '#f8fafc',
                    color: isDaughter ? '#9d174d' : '#475569',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Daughter {lang === 'hi' ? (hindiStyle === 'shudh' ? '(पुत्री)' : '(बेटी)') : ''}
                </button>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 6 }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Sibling Position</label>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: isDaughter ? '#9d174d' : '#9a3412',
                    background: isDaughter ? '#fce7f3' : '#ffedd5',
                    padding: '2px 7px',
                    borderRadius: 999,
                  }}
                  title="Left child automatically gets Elder (2 kids) or Eldest (3+ kids) unless overridden"
                >
                  {hindiStyle === 'casual' ? 'Casual' : 'Shudh'} · Left=Elder/Eldest
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {(
                  [
                    ['', 'Auto'],
                    ['none', 'Hide'],
                    ['elder', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'ज्येष्ठा' : 'ज्येष्ठ') : (isDaughter ? 'बड़ी' : 'बड़ा')) : 'Elder'],
                    ['eldest', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'ज्येष्ठा' : 'ज्येष्ठ') : (isDaughter ? 'सबसे बड़ी' : 'सबसे बड़ा')) : 'Eldest'],
                    ['middle', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'मध्यमा' : 'मध्यम') : (isDaughter ? '[बड़ी] से छोटी' : '[बड़े] से छोटा')) : 'Middle'],
                    ['younger', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'अनुजा' : 'अनुज') : (isDaughter ? 'छोटी' : 'छोटा')) : 'Younger'],
                    ['youngest', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'कनिष्ठा' : 'कनिष्ठ') : (isDaughter ? 'सबसे छोटी' : 'सबसे छोटा')) : 'Youngest'],
                    ['2nd', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'द्वितीया' : 'द्वितीय') : (isDaughter ? 'दूसरी' : 'दूसरा')) : '2nd'],
                    ['3rd', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'तृतीया' : 'तृतीय') : (isDaughter ? 'तीसरी' : 'तीसरा')) : '3rd'],
                    ['4th', lang === 'hi' ? (hindiStyle === 'shudh' ? (isDaughter ? 'चतुर्थी' : 'चतुर्थ') : (isDaughter ? 'चौथी' : 'चौथा')) : '4th'],
                    ['custom', 'Custom'],
                  ] as Array<[BirthOrder, string]>
                ).map(([val, lbl]) => {
                const active = person.birthOrder === val;
                return (
                  <button
                    key={val || 'auto'}
                    type="button"
                    onClick={() => {
                      if (val === 'custom' && !person.birthOrderCustom && !person.birthOrderCustomKruti) {
                        onChange({
                          birthOrder: 'custom',
                          birthOrderCustom: autoBadgeEn?.label || '',
                          birthOrderCustomKruti: autoBadgeHi?.label || '',
                        });
                      } else {
                        onChange({ birthOrder: val });
                      }
                    }}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: `1px solid ${active ? '#0f766e' : '#cbd5e1'}`,
                      background: active ? '#0f766e' : '#f8fafc',
                      color: active ? '#ffffff' : '#334155',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>

            {person.birthOrder === '' && siblingPos && siblingPos.total >= 2 && (
              <div
                style={{
                  marginTop: 6,
                  padding: '5px 8px',
                  borderRadius: 7,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                  fontSize: 11,
                  color: '#334155',
                }}
              >
                <span>
                  Auto #{siblingPos.index + 1}/{siblingPos.total}:{' '}
                  <strong style={{ color: '#0f172a' }}>
                    {lang === 'en' ? autoBadgeEn?.label || '—' : null}
                  </strong>
                  {lang === 'hi' && autoBadgeHi?.label && (
                    <span style={{ fontFamily: hiFontStack, fontSize: '12.5pt', color: '#0f172a' }}>
                      {autoBadgeHi.label}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      birthOrder: 'custom',
                      birthOrderCustom: autoBadgeEn?.label || '',
                      birthOrderCustomKruti: autoBadgeHi?.label || '',
                    })
                  }
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    padding: '2px 7px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: '#0f766e',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  Edit Manually
                </button>
              </div>
            )}

            {person.birthOrder === 'custom' && (
              <div
                style={{
                  marginTop: 6,
                  padding: 8,
                  borderRadius: 8,
                  background: '#fcfaf5',
                  border: '1px solid #e7decb',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div>
                  <label style={labelStyle}>Custom Position Label (English)</label>
                  <input
                    value={person.birthOrderCustom || ''}
                    onChange={(e) => onChange({ birthOrderCustom: e.target.value })}
                    placeholder="e.g., Elder, Eldest Son, 2nd Twin"
                    style={inputStyle}
                  />
                </div>
                {(lang === 'hi' || Boolean(person.birthOrderCustomKruti)) && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={labelStyle}>Custom Position (Hindi / Kruti Dev)</label>
                      {person.birthOrderCustomKruti && (
                        <button
                          type="button"
                          onClick={() => onChange({ birthOrderCustomKruti: '' })}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#0f766e',
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: 'pointer',
                            marginBottom: 4,
                          }}
                        >
                          Reset Auto
                        </button>
                      )}
                    </div>
                    <input
                      value={person.birthOrderCustomKruti || toKrutiDev(person.birthOrderCustom || '', undefined, hindiStyle)}
                      onChange={(e) => onChange({ birthOrderCustomKruti: e.target.value })}
                      placeholder="Type Unicode Hindi or Kruti Dev"
                      style={{ ...inputStyle, fontFamily: 'Consolas, monospace', fontSize: 11.5 }}
                    />
                    {customKrutiPreview && (
                      <div
                        style={{
                          marginTop: 4,
                          padding: '4px 8px',
                          background: '#ffffff',
                          border: '1px dashed #cbd5e1',
                          borderRadius: 6,
                          fontFamily: hiFontStack,
                          fontSize: '13pt',
                          color: '#0f172a',
                        }}
                      >
                        {customKrutiPreview}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <label style={iconLabelStyle}>
              <Calendar size={11} /> DOB (optional)
            </label>
            <input
              value={person.dob}
              onChange={(e) => onChange({ dob: e.target.value })}
              placeholder="DD-MM-YYYY"
              style={inputStyle}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <label style={iconLabelStyle}>
              <Clock size={11} /> Birth Time
            </label>
            <input
              value={person.birthTime}
              onChange={(e) => onChange({ birthTime: e.target.value })}
              placeholder="06:30 AM"
              style={inputStyle}
            />
          </div>
        </div>

        {!person.living && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <label style={iconLabelStyle}>
                <Calendar size={11} /> Expired Date (DOD)
              </label>
              <input
                value={person.dod || ''}
                onChange={(e) => onChange({ dod: e.target.value })}
                placeholder="DD-MM-YYYY or Year"
                style={inputStyle}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Approx Era / Circa</label>
              <input
                value={person.circa}
                onChange={(e) => onChange({ circa: e.target.value })}
                placeholder="~1945"
                style={inputStyle}
              />
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: person.living ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)', gap: 8 }}>
          {person.living && (
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Approx Era / Circa</label>
              <input
                value={person.circa}
                onChange={(e) => onChange({ circa: e.target.value })}
                placeholder="~1945"
                style={inputStyle}
              />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={iconLabelStyle}>
                <MapPin size={11} /> {isRootPrimary ? 'Root Village' : 'Village'}
              </label>
              {!isRootPrimary && rootVillage && person.origin !== rootVillage && (
                <button
                  type="button"
                  onClick={() => onChange({ origin: rootVillage, originKruti: '' })}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#0f766e',
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginBottom: 4,
                  }}
                >
                  Use Root
                </button>
              )}
            </div>
            <input
              value={person.origin}
              onChange={(e) => onChange({ origin: e.target.value })}
              placeholder={isRootPrimary ? 'Auto-fills children' : rootVillage || 'Village name'}
              style={inputStyle}
            />
          </div>
        </div>

        {(lang === 'hi' || person.originKruti) && (person.origin || person.originKruti) && (
          <div>
            <label style={labelStyle}>
              Village Hindi ({' '}
              <span style={{ fontFamily: hiFontStack, fontSize: '12pt', color: '#0f172a' }}>
                {effectiveKrutiVillage}
              </span>
              )
            </label>
            <input
              value={person.originKruti || toKrutiDev(person.origin, undefined, hindiStyle)}
              onChange={(e) => onChange({ originKruti: e.target.value })}
              placeholder="Unicode Hindi or Kruti Dev for village"
              style={{ ...inputStyle, fontFamily: 'Consolas, monospace', fontSize: 11.5 }}
            />
          </div>
        )}

        <div>
          <label style={labelStyle}>Private Notes</label>
          <textarea
            rows={2}
            value={person.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Optional family notes"
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>
      </div>
    </div>
  );
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  node,
  isRoot,
  rootVillage,
  lang,
  hindiStyle,
  hiFont,
  siblingPos,
  stats,
  isMobile = false,
  onCloseMobile,
  onUpdatePerson,
  onAddSpouse,
  onRemoveSpouse,
  onAddChild,
  onAddSibling,
  onAddParentAbove,
  onInsertParentForChildren,
  onMoveSibling,
  onDeleteBranch,
}) => {
  return (
    <aside
      style={{
        width: isMobile ? '100%' : 356,
        minWidth: 0,
        height: '100%',
        minHeight: 0,
        background: '#f1f5f9',
        borderLeft: isMobile ? 'none' : '1px solid #cbd5e1',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {isMobile && onCloseMobile && (
        <div
          style={{
            padding: '8px 14px',
            background: '#ffffff',
            borderBottom: '1px solid #cbd5e1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
            Edit Member Details
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              background: '#f0fdfa',
              border: '1px solid #99f6e4',
              color: '#0f766e',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ArrowLeft size={13} /> Back to Tree
          </button>
        </div>
      )}
      {/* Stats bar */}
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid #cbd5e1',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          background: '#ffffff',
          flexShrink: 0,
        }}
      >
        <div style={statBox}>
          <span style={statVal}>{stats.generations}</span>
          <span style={statLbl}>Generations</span>
        </div>
        <div style={statBox}>
          <span style={statVal}>{stats.people}</span>
          <span style={statLbl}>People</span>
        </div>
        <div style={statBox}>
          <span style={{ ...statVal, color: stats.unknown > 0 ? '#b45309' : '#0f766e' }}>
            {stats.unknown}
          </span>
          <span style={statLbl}>Unknown</span>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', padding: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 12 }}>
        {!node ? (
          <div style={{ color: '#475569', fontSize: 13, lineHeight: 1.5, padding: 12, background: '#ffffff', borderRadius: 10, border: '1px solid #cbd5e1' }}>
            Click any card on the canvas to edit names, Kruti Dev Hindi text, birth time, village, or add descendants.
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button onClick={() => onAddChild('son')} style={actionBtn('#0f766e', '#ffffff')}>
                  <Plus size={14} /> Add Son
                </button>
                <button onClick={() => onAddChild('daughter')} style={actionBtn('#9d174d', '#ffffff')}>
                  <Plus size={14} /> Add Daughter
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button onClick={() => onAddSibling('son')} style={actionBtn('#f0fdfa', '#0f766e', '#99f6e4')}>
                  <Plus size={14} /> Add Brother
                </button>
                <button onClick={() => onAddSibling('daughter')} style={actionBtn('#fdf2f8', '#9d174d', '#fbcfe8')}>
                  <Plus size={14} /> Add Sister
                </button>
              </div>
              <button onClick={onAddParentAbove} style={actionBtn('#ffffff', '#0369a1', '#bae6fd')}>
                <ArrowUp size={14} /> Add Parent Above
              </button>
              {node.children.length > 0 && (
                <button
                  onClick={onInsertParentForChildren}
                  title="Insert a missing father/mother between this card and its existing children"
                  style={actionBtn('#f0f9ff', '#0369a1', '#7dd3fc')}
                >
                  <GitBranchPlus size={14} /> Insert Parent for Children ({node.children.length})
                </button>
              )}
            </div>

            {siblingPos && siblingPos.total > 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  onClick={() => onMoveSibling(-1)}
                  disabled={siblingPos.index === 0}
                  style={actionBtn('#ffffff', siblingPos.index === 0 ? '#94a3b8' : '#334155', '#cbd5e1')}
                >
                  <ArrowLeft size={13} /> Move Left
                </button>
                <button
                  onClick={() => onMoveSibling(1)}
                  disabled={siblingPos.index === siblingPos.total - 1}
                  style={actionBtn('#ffffff', siblingPos.index === siblingPos.total - 1 ? '#94a3b8' : '#334155', '#cbd5e1')}
                >
                  Move Right <ArrowRight size={13} />
                </button>
              </div>
            )}

            <PersonForm
              heading={
                isRoot
                  ? 'GGGG-Grandparent (Root)'
                  : node.primary.gender === 'daughter'
                  ? 'Lineage Member (Daughter)'
                  : 'Lineage Member (Son)'
              }
              badgeColor={node.primary.gender === 'daughter' && !isRoot ? '#9d174d' : '#9a3412'}
              person={node.primary}
              isRootPrimary={isRoot}
              siblingPos={siblingPos}
              rootVillage={rootVillage}
              lang={lang}
              hindiStyle={hindiStyle}
              hiFont={hiFont}
              onChange={(patch) => onUpdatePerson('primary', patch)}
            />

            {node.spouse ? (
              <PersonForm
                heading="Spouse / Partner"
                badgeColor="#0f766e"
                person={node.spouse}
                isRootPrimary={false}
                rootVillage={rootVillage}
                lang={lang}
                hindiStyle={hindiStyle}
                hiFont={hiFont}
                onChange={(patch) => onUpdatePerson('spouse', patch)}
                extraAction={
                  <button
                    onClick={onRemoveSpouse}
                    title="Remove spouse"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#dc2626',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    <UserX size={13} /> Remove
                  </button>
                }
              />
            ) : (
              <button
                onClick={onAddSpouse}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#ffffff',
                  border: '1px dashed #94a3b8',
                  color: '#334155',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <UserPlus size={14} /> Add Spouse / Partner
              </button>
            )}

            {!isRoot && (
              <button
                onClick={onDeleteBranch}
                style={{
                  marginTop: 4,
                  padding: '9px 12px',
                  borderRadius: 9,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Trash2 size={14} /> Delete Node & Sub-branch
              </button>
            )}
          </>
        )}
        </div>
      </div>
    </aside>
  );
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  color: '#475569',
  marginBottom: 4,
  fontWeight: 600,
};

const iconLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  fontSize: 11,
  color: '#475569',
  marginBottom: 4,
  fontWeight: 600,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  minWidth: 0,
  boxSizing: 'border-box',
  background: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: 7,
  padding: '6px 9px',
  color: '#0f172a',
  fontSize: 12.5,
  outline: 'none',
};

const checkLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  fontSize: 11.5,
  color: '#334155',
  fontWeight: 600,
  cursor: 'pointer',
};

const statBox: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '5px 6px',
  borderRadius: 8,
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
};

const statVal: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 700,
  color: '#0f172a',
};

const statLbl: React.CSSProperties = {
  fontSize: 10,
  color: '#64748b',
  fontWeight: 600,
};

function actionBtn(bg: string, fg: string, border = bg): React.CSSProperties {
  return {
    padding: '9px 10px',
    borderRadius: 9,
    border: `1px solid ${border}`,
    background: bg,
    color: fg,
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
  };
}
