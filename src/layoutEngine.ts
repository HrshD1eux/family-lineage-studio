import { toKrutiDev, unicodeToKrutiDev } from './hindiTranslit';
import type { BirthOrder, HindiStyle, LanguageMode, PersonInfo, ThemeKey, TreeNode } from './types';

export interface ThemePalette {
  key: ThemeKey;
  label: string;
  bg: string;
  bgTint: string;
  bandEven: string;
  bandOdd: string;
  frameOuter: string;
  frameInner: string;
  cardBg: string;
  cardShadow: string;
  cardBorder: string;
  cardInnerLine: string;
  unknownBg: string;
  unknownBorder: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentGold: string;
  accentSoft: string;
  connector: string;
  connectorHalo: string;
  livingDot: string;
  livingBg: string;
  spouseBg: string;
  spouseBgEnd: string;
  spouseBorder: string;
  spouseInnerLine: string;
  spouseAccent: string;
  spouseUnknownBg: string;
  daughterBg: string;
  daughterBgEnd: string;
  daughterBorder: string;
  daughterInnerLine: string;
  daughterAccent: string;
  daughterUnknownBg: string;
  couplePlateFill: string;
  couplePlateStroke: string;
}

export const THEMES: Record<ThemeKey, ThemePalette> = {
  forest: {
    key: 'forest',
    label: 'Botanical Sage',
    bg: '#EAEFE6',
    bgTint: '#D8E3D2',
    bandEven: '#E4ECE0',
    bandOdd: '#EAEFE6',
    frameOuter: '#1A422E',
    frameInner: '#7FA185',
    cardBg: '#FFFFFF',
    cardShadow: '#C3D4BE',
    cardBorder: '#356244',
    cardInnerLine: '#BFD5C3',
    unknownBg: '#F4F8F2',
    unknownBorder: '#6F9279',
    textPrimary: '#08180F',
    textMuted: '#2B4635',
    accent: '#14532D',
    accentGold: '#9A7D32',
    accentSoft: '#DCEFE0',
    connector: '#234B35',
    connectorHalo: '#DFE9DC',
    livingDot: '#16A34A',
    livingBg: '#DCFCE7',
    spouseBg: '#FBF0D1',
    spouseBgEnd: '#EED595',
    spouseBorder: '#9A6B12',
    spouseInnerLine: '#D1AA52',
    spouseAccent: '#7C4D07',
    spouseUnknownBg: '#F6EBC9',
    daughterBg: '#FCEBF2',
    daughterBgEnd: '#F3C8DB',
    daughterBorder: '#9D174D',
    daughterInnerLine: '#E29AB8',
    daughterAccent: '#831843',
    daughterUnknownBg: '#F9E4EE',
    couplePlateFill: '#CFDFC7',
    couplePlateStroke: '#2D5A3E',
  },
  editorial: {
    key: 'editorial',
    label: 'Archival Gold',
    bg: '#F3EAD7',
    bgTint: '#E4D6BA',
    bandEven: '#EFE3CA',
    bandOdd: '#F3EAD7',
    frameOuter: '#6B4423',
    frameInner: '#B8955A',
    cardBg: '#FFFFFF',
    cardShadow: '#D4C3A3',
    cardBorder: '#8F6A3B',
    cardInnerLine: '#DECBA7',
    unknownBg: '#FAF5EB',
    unknownBorder: '#A3865B',
    textPrimary: '#1A0E05',
    textMuted: '#4A3623',
    accent: '#7C280E',
    accentGold: '#B8860B',
    accentSoft: '#FDE8D7',
    connector: '#634326',
    connectorHalo: '#E9DEC8',
    livingDot: '#15803D',
    livingBg: '#DCFCE7',
    spouseBg: '#FCE7E2',
    spouseBgEnd: '#F2C6BC',
    spouseBorder: '#9F2B1A',
    spouseInnerLine: '#D99488',
    spouseAccent: '#8B1E10',
    spouseUnknownBg: '#F9DED8',
    daughterBg: '#F3EBF9',
    daughterBgEnd: '#DFC9EE',
    daughterBorder: '#6B21A8',
    daughterInnerLine: '#C09AD8',
    daughterAccent: '#581C87',
    daughterUnknownBg: '#EFE4F6',
    couplePlateFill: '#E2D0AF',
    couplePlateStroke: '#7C542A',
  },
  royal: {
    key: 'royal',
    label: 'Royal Maroon',
    bg: '#F5EAE3',
    bgTint: '#E7D1C5',
    bandEven: '#F1E1D8',
    bandOdd: '#F5EAE3',
    frameOuter: '#6E1414',
    frameInner: '#C59B5F',
    cardBg: '#FFFFFF',
    cardShadow: '#D8BFB5',
    cardBorder: '#8D3D35',
    cardInnerLine: '#E4C6BC',
    unknownBg: '#FBF5F2',
    unknownBorder: '#AD766D',
    textPrimary: '#1F0606',
    textMuted: '#4F2D28',
    accent: '#7F1111',
    accentGold: '#B4833E',
    accentSoft: '#FCE3DF',
    connector: '#6E201C',
    connectorHalo: '#ECD7D0',
    livingDot: '#15803D',
    livingBg: '#DCFCE7',
    spouseBg: '#FBF0CE',
    spouseBgEnd: '#EED286',
    spouseBorder: '#A16207',
    spouseInnerLine: '#D6AB4E',
    spouseAccent: '#854D0E',
    spouseUnknownBg: '#F7E9C0',
    daughterBg: '#F8EAF4',
    daughterBgEnd: '#E8C5DF',
    daughterBorder: '#86198F',
    daughterInnerLine: '#CE92C0',
    daughterAccent: '#701A75',
    daughterUnknownBg: '#F4E3EF',
    couplePlateFill: '#E3CCC4',
    couplePlateStroke: '#7F2323',
  },
  slate: {
    key: 'slate',
    label: 'Classic Pewter',
    bg: '#ECF1F7',
    bgTint: '#D8E1EC',
    bandEven: '#E6EDF5',
    bandOdd: '#ECF1F7',
    frameOuter: '#1E293B',
    frameInner: '#7C8FA6',
    cardBg: '#FFFFFF',
    cardShadow: '#CBD6E4',
    cardBorder: '#475569',
    cardInnerLine: '#CBD5E1',
    unknownBg: '#F8FAFC',
    unknownBorder: '#7D8FA5',
    textPrimary: '#0A1222',
    textMuted: '#334155',
    accent: '#0F5257',
    accentGold: '#9A7B3E',
    accentSoft: '#CCFBF1',
    connector: '#28364A',
    connectorHalo: '#DCE4EE',
    livingDot: '#0D9488',
    livingBg: '#CCFBF1',
    spouseBg: '#DDF6F2',
    spouseBgEnd: '#B5E4DC',
    spouseBorder: '#0F766E',
    spouseInnerLine: '#5EB6AA',
    spouseAccent: '#0F5257',
    spouseUnknownBg: '#D3F1EC',
    daughterBg: '#EEF0FB',
    daughterBgEnd: '#CFD6F4',
    daughterBorder: '#4338CA',
    daughterInnerLine: '#99A5E2',
    daughterAccent: '#3730A3',
    daughterUnknownBg: '#E7EAFA',
    couplePlateFill: '#CBD8E6',
    couplePlateStroke: '#334155',
  },
};

export const KRUTI_FONT_STACK = "'Kruti Dev 011', 'Kruti Dev 010', 'Kruti Dev 014', sans-serif";
export const EN_FONT_STACK = "'Georgia', 'Times New Roman', serif";
export const EN_SANS_STACK = "'Segoe UI', Arial, sans-serif";

export interface FontOption {
  key: string;
  label: string;
  stack: string;
}

export const EN_FONTS: FontOption[] = [
  { key: 'georgia', label: 'Georgia (Classic Serif)', stack: "'Georgia', 'Georgia Pro', 'Times New Roman', serif" },
  { key: 'playfair', label: 'Playfair Display', stack: "'Playfair Display', 'Georgia', serif" },
  { key: 'lora', label: 'Lora (Editorial Serif)', stack: "'Lora', 'Georgia', serif" },
  { key: 'garamond', label: 'Garamond (Archival)', stack: "'Garamond', 'AGaramondPro-Regular', 'Times New Roman', serif" },
  { key: 'baskerville', label: 'Baskerville Old Face', stack: "'Baskerville Old Face', 'Baskerville', 'Georgia', serif" },
  { key: 'palatino', label: 'Palatino Linotype', stack: "'Palatino Linotype', 'Book Antiqua', 'Georgia', serif" },
  { key: 'bodoni', label: 'Bodoni MT (Formal)', stack: "'Bodoni MT', 'Bodoni', 'Times New Roman', serif" },
  { key: 'century', label: 'Century Schoolbook', stack: "'Century Schoolbook', 'Century', 'Georgia', serif" },
  { key: 'bookman', label: 'Bookman Old Style', stack: "'Bookman Old Style', 'Georgia', serif" },
  { key: 'cambria', label: 'Cambria (Clean Print)', stack: "'Cambria', 'Georgia', serif" },
  { key: 'futura', label: 'Futura Book (Modern Sans)', stack: "'Futura Bk BT', 'Segoe UI', Arial, sans-serif" },
];

export const HI_FONTS: FontOption[] = [
  { key: 'raj07', label: 'RAJ 07 (Classic Press)', stack: "'RAJ 07', 'Kruti Dev 011', sans-serif" },
  { key: 'kruti011', label: 'Kruti Dev 011 (Standard)', stack: "'Kruti Dev 011', 'Kruti Dev 010', sans-serif" },
  { key: 'raj04', label: 'RAJ 04 (Bold Press)', stack: "'RAJ 04', 'RAJ 07', 'Kruti Dev 011', sans-serif" },
  { key: 'raj11', label: 'RAJ 11 (Calligraphic)', stack: "'RAJ 11', 'RAJ 07', 'Kruti Dev 011', sans-serif" },
  { key: 'raj14', label: 'RAJ 14 (Tall Formal)', stack: "'RAJ 14', 'RAJ 07', 'Kruti Dev 011', sans-serif" },
  { key: 'kruti010', label: 'Kruti Dev 010 (Fine Print)', stack: "'Kruti Dev 010', 'Kruti Dev 011', sans-serif" },
  { key: 'kruti050', label: 'Kruti Dev 050 (Compact)', stack: "'Kruti Dev 050', 'Kruti Dev 011', sans-serif" },
  { key: 'kruti100', label: 'Kruti Dev 100 (Display)', stack: "'Kruti Dev 100', 'Kruti Dev 011', sans-serif" },
];

export const DEFAULT_EN_FONT = 'georgia';
export const DEFAULT_HI_FONT = 'raj07';

export function resolveFontStack(fontKeyOrCustom: string | undefined, lang: LanguageMode): string {
  const list = lang === 'hi' ? HI_FONTS : EN_FONTS;
  const fallback = lang === 'hi' ? KRUTI_FONT_STACK : EN_FONT_STACK;
  const val = (fontKeyOrCustom || '').trim();
  if (!val) {
    const defKey = lang === 'hi' ? DEFAULT_HI_FONT : DEFAULT_EN_FONT;
    return list.find((f) => f.key === defKey)?.stack ?? fallback;
  }
  const preset = list.find((f) => f.key === val);
  if (preset) return preset.stack;
  const safeCustom = val.replace(/["'<>]/g, '');
  return safeCustom ? `'${safeCustom}', ${fallback}` : fallback;
}

export function resolveSvgFontFamily(fontKeyOrCustom: string | undefined, lang: LanguageMode): string {
  const stack = resolveFontStack(fontKeyOrCustom, lang);
  const raw = stack.split(',')[0]?.trim() || (lang === 'hi' ? 'Kruti Dev 011' : 'Georgia');
  const clean = raw.replace(/^['"]|['"]$/g, '');
  // Quote single font name when it contains spaces/digits/underscores so SVG/CSS parsers accept 'RAJ 07' without breaking single-word fonts
  return /[^A-Za-z-]/.test(clean) ? `'${clean}'` : clean;
}

// Font sizes in pt (for reference) and exact 96dpi unitless SVG user units (pt * 4 / 3)
// Exact 1.25x Hindi-to-English ratio preserved in both live UI and SVG/CorelDRAW/Illustrator exports
export const EN_NAME_PT = 12;
export const HI_NAME_PT = 15;
export const EN_META_PT = 9.6;
export const HI_META_PT = 12;
export const EN_TITLE_PT = 26;
export const HI_TITLE_PT = 32.5;

export const EN_NAME_PX = 16;
export const HI_NAME_PX = 20;
export const EN_META_PX = 12.8;
export const HI_META_PX = 16;
export const EN_TITLE_PX = 34.5;
export const HI_TITLE_PX = 43.2;
export const EN_PILL_PX = 10;
export const HI_PILL_PX = 12.6;

export const CARD_W = 248;
export const CARD_H = 112;
export const COUPLE_GAP = 42;
export const SIBLING_GAP = 38;
export const GEN_GAP = 88;
export const PAD_X = 96;
export const PAD_TOP = 182;
export const PAD_BOTTOM = 96;

export interface PositionedNode {
  node: TreeNode;
  depth: number;
  x: number;
  y: number;
  unitWidth: number;
  primaryX: number;
  spouseX?: number;
  parentAnchorX: number;
  childAnchorX: number;
  olderSibling?: PersonInfo;
  resolvedBirthOrder: BirthOrder;
}

export interface ConnectorGroup {
  id: string;
  stemPath: string;
  busPath: string;
  dropPaths: string[];
  junctionX: number;
  junctionY: number;
  childCount: number;
  sonCount: number;
  daughterCount: number;
  drops: Array<{ x: number; y: number }>;
  startX: number;
  startY: number;
}

export interface LayoutResult {
  nodes: PositionedNode[];
  connectorGroups: ConnectorGroup[];
  width: number;
  height: number;
  maxDepth: number;
}

function unitWidthOf(node: TreeNode): number {
  return node.spouse ? CARD_W * 2 + COUPLE_GAP : CARD_W;
}

interface MeasureNode {
  node: TreeNode;
  depth: number;
  unitWidth: number;
  subtreeWidth: number;
  children: MeasureNode[];
}

function measure(node: TreeNode, depth: number): MeasureNode {
  const uw = unitWidthOf(node);
  const children = node.children.map((c) => measure(c, depth + 1));
  if (children.length === 0) {
    return { node, depth, unitWidth: uw, subtreeWidth: uw, children };
  }
  const childrenTotal =
    children.reduce((acc, c) => acc + c.subtreeWidth, 0) +
    SIBLING_GAP * (children.length - 1);
  return {
    node,
    depth,
    unitWidth: uw,
    subtreeWidth: Math.max(uw, childrenTotal),
    children,
  };
}

export function computeTreeLayout(root: TreeNode): LayoutResult {
  const measured = measure(root, 0);
  const width = Math.max(980, measured.subtreeWidth + PAD_X * 2);
  const startX = (width - measured.subtreeWidth) / 2;

  const positioned: PositionedNode[] = [];
  const connectorGroups: ConnectorGroup[] = [];
  let maxDepth = 0;

  function place(
    m: MeasureNode,
    leftX: number,
    olderSibling?: PersonInfo,
    resolvedBirthOrder: BirthOrder = m.node.primary.birthOrder
  ): PositionedNode {
    maxDepth = Math.max(maxDepth, m.depth);
    const x = leftX + (m.subtreeWidth - m.unitWidth) / 2;
    const y = PAD_TOP + m.depth * (CARD_H + GEN_GAP);
    const primaryX = x;
    const spouseX = m.node.spouse ? x + CARD_W + COUPLE_GAP : undefined;
    const parentAnchorX = m.node.spouse
      ? x + CARD_W + COUPLE_GAP / 2
      : x + CARD_W / 2;
    const childAnchorX = primaryX + CARD_W / 2;

    const pNode: PositionedNode = {
      node: m.node,
      depth: m.depth,
      x,
      y,
      unitWidth: m.unitWidth,
      primaryX,
      spouseX,
      parentAnchorX,
      childAnchorX,
      olderSibling,
      resolvedBirthOrder,
    };
    positioned.push(pNode);

    if (m.children.length > 0) {
      const childrenTotal =
        m.children.reduce((acc, c) => acc + c.subtreeWidth, 0) +
        SIBLING_GAP * (m.children.length - 1);
      let cursorX = leftX + (m.subtreeWidth - childrenTotal) / 2;
      const eldestPrimary =
        m.children.find((c, i) => (c.node.primary.birthOrder === 'eldest' || (i === 0 && c.node.primary.birthOrder === '')) && !c.node.primary.isUnknown)?.node.primary ??
        (!m.children[0].node.primary.isUnknown ? m.children[0].node.primary : undefined);

      const placedChildren: PositionedNode[] = [];
      const totalSibs = m.children.length;
      m.children.forEach((cm, idx) => {
        const rawOrder = cm.node.primary.birthOrder;
        const autoOrder = resolveAutoBirthOrder(idx, totalSibs);
        const effectiveOrder: BirthOrder = rawOrder === 'none' ? 'none' : rawOrder || autoOrder;

        let refOlder: PersonInfo | undefined;
        if (idx > 0) {
          const prevNamed = (() => {
            for (let j = idx - 1; j >= 0; j--) {
              if (!m.children[j].node.primary.isUnknown) return m.children[j].node.primary;
            }
            return undefined;
          })();
          if (effectiveOrder === '3rd' || effectiveOrder === '4th') {
            refOlder = prevNamed;
          } else {
            refOlder = eldestPrimary && eldestPrimary !== cm.node.primary ? eldestPrimary : prevNamed;
          }
        }
        placedChildren.push(place(cm, cursorX, refOlder, effectiveOrder));
        cursorX += cm.subtreeWidth + SIBLING_GAP;
      });

      const startY = y + CARD_H;
      const px = parentAnchorX;
      const busY = startY + 34;
      const sonCount = placedChildren.filter((c) => c.node.primary.gender !== 'daughter').length;
      const daughterCount = placedChildren.length - sonCount;

      if (placedChildren.length === 1) {
        const ch = placedChildren[0];
        const cx = ch.childAnchorX;
        const cy = ch.y;
        if (Math.abs(px - cx) < 1) {
          connectorGroups.push({
            id: `${m.node.id}-grp`,
            stemPath: `M ${px} ${startY} L ${cx} ${cy}`,
            busPath: '',
            dropPaths: [],
            junctionX: px,
            junctionY: busY,
            childCount: placedChildren.length,
            sonCount,
            daughterCount,
            drops: [{ x: cx, y: cy }],
            startX: px,
            startY,
          });
        } else {
          const r = Math.min(10, Math.abs(cx - px) / 2);
          const dir = cx > px ? 1 : -1;
          connectorGroups.push({
            id: `${m.node.id}-grp`,
            stemPath: `M ${px} ${startY} L ${px} ${busY - r} Q ${px} ${busY} ${px + dir * r} ${busY} L ${cx - dir * r} ${busY} Q ${cx} ${busY} ${cx} ${busY + r} L ${cx} ${cy}`,
            busPath: '',
            dropPaths: [],
            junctionX: px,
            junctionY: busY,
            childCount: placedChildren.length,
            sonCount,
            daughterCount,
            drops: [{ x: cx, y: cy }],
            startX: px,
            startY,
          });
        }
      } else {
        const childXs = placedChildren.map((c) => c.childAnchorX);
        const minCx = Math.min(...childXs, px);
        const maxCx = Math.max(...childXs, px);
        const r = 10;

        const dropPaths = placedChildren.map((ch) => {
          const cx = ch.childAnchorX;
          const cy = ch.y;
          if (Math.abs(cx - minCx) < 0.5) {
            return `M ${cx + r} ${busY} Q ${cx} ${busY} ${cx} ${busY + r} L ${cx} ${cy}`;
          }
          if (Math.abs(cx - maxCx) < 0.5) {
            return `M ${cx - r} ${busY} Q ${cx} ${busY} ${cx} ${busY + r} L ${cx} ${cy}`;
          }
          return `M ${cx} ${busY} L ${cx} ${cy}`;
        });

        const busStartX = minCx + (placedChildren.some((c) => Math.abs(c.childAnchorX - minCx) < 0.5) ? r : 0);
        const busEndX = maxCx - (placedChildren.some((c) => Math.abs(c.childAnchorX - maxCx) < 0.5) ? r : 0);

        connectorGroups.push({
          id: `${m.node.id}-grp`,
          stemPath: `M ${px} ${startY} L ${px} ${busY}`,
          busPath: `M ${busStartX} ${busY} L ${busEndX} ${busY}`,
          dropPaths,
          junctionX: px,
          junctionY: busY,
          childCount: placedChildren.length,
          sonCount,
          daughterCount,
          drops: placedChildren.map((ch) => ({ x: ch.childAnchorX, y: ch.y })),
          startX: px,
          startY,
        });
      }
    }

    return pNode;
  }

  place(measured, startX);

  const height =
    PAD_TOP + (maxDepth + 1) * CARD_H + maxDepth * GEN_GAP + PAD_BOTTOM;

  return { nodes: positioned, connectorGroups, width, height, maxDepth };
}

/**
 * Concave/ogee heritage plaque path
 */
export function plaquePath(x: number, y: number, w: number, h: number, cut = 10): string {
  return [
    `M ${x + cut} ${y}`,
    `L ${x + w - cut} ${y}`,
    `Q ${x + w - cut} ${y + cut} ${x + w} ${y + cut}`,
    `L ${x + w} ${y + h - cut}`,
    `Q ${x + w - cut} ${y + h - cut} ${x + w - cut} ${y + h}`,
    `L ${x + cut} ${y + h}`,
    `Q ${x + cut} ${y + h - cut} ${x} ${y + h - cut}`,
    `L ${x} ${y + cut}`,
    `Q ${x + cut} ${y + cut} ${x + cut} ${y}`,
    'Z',
  ].join(' ');
}

/**
 * 3D layered botanical flower + two-tone shaded leaves + tendrils for each corner
 */
export function cornerFlowerData(bx: number, by: number, sx: 1 | -1, sy: 1 | -1) {
  const fx = bx + sx * 30;
  const fy = by + sy * 30;

  const makePetalRing = (
    count: number,
    len: number,
    wid: number,
    angleOffset: number,
    ox = 0,
    oy = 0
  ) => {
    const cx = fx + ox;
    const cy = fy + oy;
    const items: Array<{ path: string; vein: string }> = [];
    for (let k = 0; k < count; k++) {
      const ang = angleOffset + (k * 2 * Math.PI) / count;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const px = -sin;
      const py = cos;
      const tipX = cx + cos * len;
      const tipY = cy + sin * len;
      const b1x = cx + cos * (len * 0.25) + px * (wid * 0.65);
      const b1y = cy + sin * (len * 0.25) + py * (wid * 0.65);
      const s1x = cx + cos * (len * 0.72) + px * wid;
      const s1y = cy + sin * (len * 0.72) + py * wid;
      const s2x = cx + cos * (len * 0.72) - px * wid;
      const s2y = cy + sin * (len * 0.72) - py * wid;
      const b2x = cx + cos * (len * 0.25) - px * (wid * 0.65);
      const b2y = cy + sin * (len * 0.25) - py * (wid * 0.65);
      const path = `M ${cx.toFixed(1)} ${cy.toFixed(1)} C ${b1x.toFixed(1)} ${b1y.toFixed(1)}, ${s1x.toFixed(1)} ${s1y.toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${s2x.toFixed(1)} ${s2y.toFixed(1)}, ${b2x.toFixed(1)} ${b2y.toFixed(1)}, ${cx.toFixed(1)} ${cy.toFixed(1)} Z`;
      const vEndX = cx + cos * (len * 0.72);
      const vEndY = cy + sin * (len * 0.72);
      const vein = `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${vEndX.toFixed(1)} ${vEndY.toFixed(1)}`;
      items.push({ path, vein });
    }
    return items;
  };

  const shadowPetals = makePetalRing(8, 20.5, 6.2, 0, 2.2, 3.0).map((p) => p.path);
  const outerPetals = makePetalRing(8, 20.0, 6.0, 0);
  const midPetals = makePetalRing(8, 14.5, 4.6, Math.PI / 8);
  const innerPetals = makePetalRing(6, 9.2, 3.2, Math.PI / 6);

  const stamens: Array<{ x: number; y: number }> = [];
  for (let k = 0; k < 10; k++) {
    const a = (k * 2 * Math.PI) / 10;
    stamens.push({
      x: Number((fx + Math.cos(a) * 6.0).toFixed(1)),
      y: Number((fy + Math.sin(a) * 6.0).toFixed(1)),
    });
  }

  // Sweeping botanical vine tendrils + 3D two-tone shaded leaves along both frame edges
  const vineH = `M ${(fx + sx * 15).toFixed(1)} ${(fy - sy * 2).toFixed(1)} Q ${(bx + sx * 58).toFixed(1)} ${(by + sy * 12).toFixed(1)} ${(bx + sx * 92).toFixed(1)} ${(by + sy * 5).toFixed(1)}`;
  const vineV = `M ${(fx - sx * 2).toFixed(1)} ${(fy + sy * 15).toFixed(1)} Q ${(bx + sx * 12).toFixed(1)} ${(by + sy * 58).toFixed(1)} ${(bx + sx * 5).toFixed(1)} ${(by + sy * 92).toFixed(1)}`;

  const makeLeaf3D = (x0: number, y0: number, ang: number, len: number, wid: number) => {
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const px = -sin;
    const py = cos;
    const tx = x0 + cos * len;
    const ty = y0 + sin * len;
    const c1x = x0 + cos * (len * 0.45) + px * wid;
    const c1y = y0 + sin * (len * 0.45) + py * wid;
    const c2x = x0 + cos * (len * 0.45) - px * wid;
    const c2y = y0 + sin * (len * 0.45) - py * wid;
    return {
      litHalf: `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} L ${x0.toFixed(1)} ${y0.toFixed(1)} Z`,
      shadeHalf: `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} L ${x0.toFixed(1)} ${y0.toFixed(1)} Z`,
      outline: `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x0.toFixed(1)} ${y0.toFixed(1)} Z`,
      vein: `M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${(x0 + cos * len * 0.82).toFixed(1)} ${(y0 + sin * len * 0.82).toFixed(1)}`,
    };
  };

  const hAngleBase = sx > 0 ? 0.35 * sy : Math.PI - 0.35 * sy;
  const vAngleBase = sy > 0 ? Math.PI / 2 - 0.35 * sx : -Math.PI / 2 + 0.35 * sx;

  const leaves = [
    makeLeaf3D(bx + sx * 51, by + sy * 13, hAngleBase, 18, 6.2),
    makeLeaf3D(bx + sx * 70, by + sy * 9, hAngleBase - sy * 0.42, 13.5, 4.8),
    makeLeaf3D(bx + sx * 13, by + sy * 51, vAngleBase, 18, 6.2),
    makeLeaf3D(bx + sx * 9, by + sy * 70, vAngleBase + sx * 0.42, 13.5, 4.8),
  ];

  const buds = [
    { x: Number((bx + sx * 92).toFixed(1)), y: Number((by + sy * 5).toFixed(1)) },
    { x: Number((bx + sx * 5).toFixed(1)), y: Number((by + sy * 92).toFixed(1)) },
  ];

  return {
    fx,
    fy,
    shadowPetals,
    outerPetals,
    midPetals,
    innerPetals,
    stamens,
    vineH,
    vineV,
    leaves,
    buds,
  };
}

/**
 * Custom CorelDRAW Family Lineage Studio vector crest (viewBox 0 0 10083 10264)
 */
export const BRAND_LOGO_W = 10083;
export const BRAND_LOGO_H = 10264;
export const BRAND_LOGO_PATH =
  'M1870 7824c-25,48 -111,124 -159,157l-25 16c-181,119 -506,127 -686,27 -83,-46 -173,-106 -211,-188 -61,-65 -122,-217 -132,-335 -53,-679 856,-1041 1260,-385 135,219 94,585 -47,708zm4485 -826c-334,75 -206,562 116,493 120,-26 227,-154 191,-308 -28,-117 -149,-221 -307,-185zm2345 -2c-124,26 -227,145 -199,296 21,117 150,231 308,198 319,-66 231,-566 -109,-494zm-5093 7c-325,112 -160,584 163,479 112,-36 211,-169 161,-322 -39,-115 -164,-211 -324,-157zm-2530 270c38,321 544,278 518,-52 -27,-330 -558,-290 -518,52zm2199 541l1 49c133,63 186,126 387,129 251,4 326,-105 414,-124l26 -10c12,-386 -534,-381 -698,-264 -54,39 -134,126 -130,220zm2748 -89c-12,44 -27,87 -24,138 80,69 243,123 356,129 33,2 51,2 83,1l69 10c2,1 6,2 8,5l1 0c0,-30 26,-23 63,-32 26,-7 48,-15 72,-25 36,-15 98,-53 135,-56 55,-28 66,-50 40,-132 -96,-308 -679,-325 -803,-38zm-5099 26l-24 111 91 54c219,105 338,111 581,38 34,-10 75,-25 102,-43 65,-43 131,-51 54,-204 -15,-30 -17,-30 -40,-53l-50 -49c-98,-79 -279,-95 -426,-72 -77,13 -130,38 -184,75 -39,27 -94,82 -104,143zm7399 27l-11 93c48,10 96,50 194,88 154,60 322,48 477,-5 36,-12 62,-24 96,-39 79,-37 46,-35 91,-54 46,-54 -15,-320 -372,-336 -187,-8 -445,43 -475,253zm-5772 -4241c-435,120 -238,712 167,605 150,-40 281,-182 228,-385 -39,-150 -205,-273 -395,-220zm4795 2c-100,32 -134,50 -187,128 -154,226 44,560 368,473 411,-111 215,-727 -181,-601zm-4252 -1049c0,162 4,227 91,365 43,68 125,151 189,194 112,-75 258,-325 258,-528 0,-195 -154,-440 -269,-517 -116,77 -269,338 -269,486zm3344 21c0,203 78,351 199,494 18,20 29,31 49,44 41,-21 118,-90 148,-131 17,-24 29,-36 46,-58 158,-200 103,-514 -37,-703 -36,-48 -101,-133 -147,-164 -73,111 -143,126 -227,352 -18,48 -31,101 -31,166zm-5539 3478c56,-5 93,-90 362,-93 189,-3 273,3 405,-62 143,-71 248,-185 334,-318 25,-40 68,-146 69,-200 -351,82 -588,-29 -832,89 -90,45 -185,139 -234,222 -56,98 -104,241 -104,362zm8272 0c0,-206 -98,-394 -248,-519l-23 -18c-270,-195 -569,-57 -909,-136 3,164 218,427 403,518 128,63 256,62 404,62 58,-1 159,9 205,22 27,8 56,19 84,31 45,19 38,36 84,40zm-2205 -1338c33,16 53,38 100,58 236,99 446,103 690,20 44,-15 81,-28 116,-48l72 -53c9,-6 18,-9 30,-15 28,-23 21,-52 9,-97 -8,-33 -20,-63 -35,-89 -37,-61 -66,-92 -118,-131 -103,-77 -216,-103 -378,-106 -280,-5 -566,120 -563,418l77 43zm-2022 -3949c-143,36 -168,64 -242,156 -65,81 -95,194 -66,318 121,510 902,335 788,-177 -42,-192 -238,-357 -480,-297zm-2868 3901c271,132 276,245 690,173 98,-17 207,-42 282,-97 43,-32 47,-25 89,-49l41 -26c4,-153 -89,-266 -169,-321 -101,-69 -227,-95 -381,-94 -267,1 -538,104 -552,414zm2530 858l20 0c4,-49 32,-106 46,-161 143,-569 -238,-829 -754,-971 -111,932 619,837 688,1132zm755 -424c0,193 81,355 83,424l21 0c6,-23 18,-39 35,-58 56,-65 220,-149 300,-196 224,-132 379,-369 379,-626l0 -165c0,-52 -9,-47 -10,-94 -114,3 -462,169 -577,272 -128,115 -231,237 -231,443zm-5310 -1149c8,105 220,367 323,463 24,23 68,47 99,67 137,86 206,80 354,80 175,0 303,-80 453,-49 53,11 83,46 127,49 -5,-55 -123,-350 -158,-411l-8 -13c-2,-2 -18,-23 -23,-29 -46,-64 -49,-80 -125,-144 -164,-139 -325,-158 -525,-158 -136,0 -391,84 -517,145zm8612 610c98,-22 13,-51 239,-51 191,0 617,255 1002,-344 32,-50 111,-162 116,-215 -105,-55 -308,-118 -430,-140 -179,-32 -346,-1 -475,64 -216,108 -297,262 -379,469 -14,34 -70,186 -73,217zm-1780 -2598l20 0c12,-49 31,-70 66,-100l46 -37c20,-16 35,-26 54,-39 215,-141 394,-390 394,-662 0,-178 -17,-430 -93,-590 -44,11 -298,189 -351,229 -189,141 -323,294 -345,535 -5,55 3,199 21,262 49,173 166,308 188,402zm-4286 -942c0,347 111,578 381,758 66,44 159,100 178,184l21 0c28,-121 145,-250 184,-395 78,-286 11,-458 -151,-663 -50,-62 -462,-355 -520,-370 -45,95 -93,342 -93,486zm4545 1729c59,-22 18,-63 166,-113 203,-68 302,-5 610,-239 250,-189 352,-555 352,-859 -192,0 -333,34 -511,78 -114,28 -201,84 -292,144 -146,96 -254,269 -292,453 -32,160 -12,352 -20,394 -10,58 -13,75 -13,142zm-2804 -621c336,318 1003,334 1382,0 7,-705 -1378,-719 -1382,0zm-1410 621c0,-101 -21,-235 -20,-415 1,-81 -8,-69 -20,-125 -18,-88 -33,-150 -75,-214l-130 -170c-76,-84 -264,-169 -382,-209 -115,-38 -364,-78 -511,-78 0,104 33,273 60,375l34 110c50,158 180,333 317,419 98,61 179,110 303,142 149,37 286,23 380,126 6,7 15,17 20,22 16,14 1,8 24,17zm-1511 1035c8,-16 8,-13 10,-38l-7 -17c-18,-83 -6,40 -2,-25l57 -215c79,-301 -4,-545 -216,-745 -46,-61 -265,-162 -346,-187 -241,-75 -336,-67 -431,-93 -13,96 -12,185 -7,285 36,758 399,637 942,1035zm7132 -559c0,127 4,198 40,312 17,50 52,180 54,237l31 0c17,-64 66,-96 130,-118 176,-61 356,-71 530,-247 109,-111 147,-168 203,-314 23,-60 51,-133 57,-202 14,-148 33,-198 15,-354 -7,-58 14,-87 -38,-89 -123,-3 -480,106 -597,164 -221,110 -425,350 -425,611zm624 4775c-3,18 -22,30 -34,39 -349,241 -758,110 -970,-189 -272,-382 19,-1031 578,-1016 428,11 753,439 630,861 -33,114 -135,264 -204,305zm-5046 -34c-13,21 -2,6 -16,22l-36 28c-135,93 -306,142 -473,125l-144 -30c-54,-15 -75,-31 -120,-57 -106,-59 -47,-30 -101,-75 -54,-45 -49,-11 -79,-89 -153,-245 -189,-461 -38,-737 90,-165 335,-352 635,-315 425,52 650,486 549,837 -17,58 -47,118 -76,163 -66,103 -81,97 -101,128zm2700 30c-16,57 2,14 -72,61 -219,143 -542,129 -768,-53 -48,-39 -50,-21 -79,-79 -70,-113 -127,-181 -147,-347 -49,-425 300,-797 723,-737 427,59 674,510 543,877 -66,184 -139,211 -200,278zm1194 -3248c-17,27 -76,58 -124,92 -95,66 -336,130 -466,127 -149,-4 -413,-65 -523,-172l-52 -49c-269,-211 -353,-662 -211,-971 356,-775 1321,-611 1581,11 71,170 88,366 36,560 -56,210 -122,273 -241,402zm-4815 0l-53 47c-48,39 -181,104 -239,122 -249,80 -510,56 -741,-66 -77,-41 -203,-150 -234,-218 -27,-21 -96,-146 -116,-200 -251,-688 341,-1245 906,-1174 206,26 309,105 435,196 349,253 434,816 116,1219 -26,33 -56,49 -74,74zm1713 -4399c228,-31 476,37 666,148 111,64 73,49 159,109 198,139 346,458 373,705 64,588 -365,1112 -984,1177 -573,59 -1136,-359 -1196,-961 -19,-188 7,-323 64,-481 24,-68 54,-127 87,-181 180,-298 486,-469 831,-516zm-1275 4152c48,-125 86,-297 72,-469 -21,-243 -54,-245 -114,-429l1298 1c20,63 11,1275 -5,1305l-20 314c-8,243 -74,615 -176,828 -57,-38 -93,-109 -143,-158l-160 -150c-27,-26 -52,-38 -83,-62 -92,-68 -196,-116 -301,-165 -155,-72 -324,-97 -495,-116 -86,-9 -209,0 -299,-1 -146,-1 -219,-37 -269,-41 10,41 28,93 43,133 25,68 62,134 113,187 314,320 528,20 1076,404 160,112 328,315 397,503 14,39 13,30 27,57 11,22 16,39 25,68 17,50 26,82 40,136 51,203 61,447 49,665l-35 326c-47,338 -144,711 -352,984 -61,81 -150,166 -235,221 -190,122 -403,234 -641,239 -222,5 -1135,178 -1384,230 -90,19 -194,47 -284,68 -284,66 -557,151 -830,247 -88,30 -172,64 -255,97l-492 221c-50,33 -197,96 -212,151l273 -79c96,-28 178,-57 280,-82l577 -137c198,-46 399,-75 600,-115 417,-83 839,-122 1270,-168 100,-11 837,-71 995,-71 98,0 261,-6 345,-18 165,-22 367,11 535,-3 59,-5 97,-17 172,-5 166,25 353,3 523,5l1512 102c222,24 439,40 649,76 205,35 410,59 617,98l890 186c109,24 187,44 289,73 99,29 183,52 282,81l138 38c42,13 98,31 136,50 -20,-73 -145,-111 -203,-149 -291,-193 -980,-417 -1288,-503 -473,-132 -971,-247 -1463,-318 -165,-23 -495,-58 -629,-84 -104,-21 -187,-54 -268,-95 -411,-205 -672,-566 -773,-1018 -21,-98 -52,-198 -65,-297 -44,-314 -17,-307 -32,-496 -12,-147 -2,-182 10,-332 8,-92 28,-141 45,-224l42 -145c36,-100 85,-208 150,-295 26,-35 49,-65 76,-100 185,-251 527,-413 837,-415 118,-1 212,-28 293,-69 162,-83 255,-251 297,-428 -74,6 -119,41 -259,41 -255,1 -448,-5 -690,76l-210 90c-69,30 -135,73 -195,116 -33,24 -56,44 -87,68l-181 171c-38,39 -51,71 -86,111l-32 31c-3,-45 -22,-76 -37,-118 -116,-325 -149,-646 -149,-1011 0,-121 -10,-201 -10,-321l0 -993 1252 0c-17,76 -66,156 -85,255 -35,181 -25,438 48,620l55 122c55,117 133,203 223,294 194,196 475,303 753,303 2,80 26,824 -12,836 -40,13 -355,2 -412,2 -312,0 -617,-34 -727,268 -34,95 -29,181 -29,312 -191,0 -407,182 -514,313 -262,321 -230,753 1,1090 30,45 66,67 106,101l83 72c261,166 582,189 873,60 120,-53 271,-175 337,-284 30,-51 53,-76 77,-131 93,-208 89,-490 9,-702 -35,-93 -104,-176 -167,-248l-107 -100c-85,-65 -167,-110 -269,-144 -50,-16 -122,-38 -181,-38 0,-236 -20,-321 249,-321l1718 0c25,-14 69,-2 99,16 36,21 33,47 49,84 18,43 40,173 17,226 -16,23 -53,13 -141,38 -44,13 -83,31 -120,46 -95,39 -223,147 -276,222 -20,30 -48,58 -72,93l-32 49c-142,222 -153,516 -41,758 47,102 123,217 210,287l204 137c46,25 68,32 121,49 82,26 163,42 272,42 115,-1 367,-57 452,-134l147 -103c35,-33 44,-55 73,-92 90,-119 59,-61 124,-206 155,-343 26,-722 -224,-976 -36,-36 -46,-46 -92,-73 -267,-156 -264,-98 -376,-152 0,-191 0,-258 -94,-393 -22,-32 -50,-60 -82,-83 -153,-110 -328,-83 -580,-83 -107,0 -214,-1 -321,0 -141,2 -103,0 -103,-228l4 -477c-1,-28 6,-104 6,-154 239,-56 385,-133 551,-298 127,-126 260,-336 301,-548 79,-416 -52,-828 -370,-1075 -251,-195 -455,-275 -793,-274 -159,0 -369,56 -490,141 -29,20 -31,24 -61,42 -26,17 -43,29 -67,48 -21,18 -37,29 -57,46 -20,18 -32,36 -51,53 -42,38 -134,22 -195,22l-1273 0 -1 -519c0,-111 96,-29 374,-153 64,-29 177,-82 230,-122l191 -151c51,-42 123,-133 164,-187 287,-381 351,-929 143,-1366 -61,-127 -127,-210 -213,-316l-130 -129c-20,-18 -25,-26 -48,-44 -489,-382 -1192,-410 -1689,-21 -107,84 -101,81 -183,169 -184,198 -306,420 -347,710 -40,286 4,608 161,858 23,36 43,73 69,108 192,265 576,584 999,584l0 579 -1377 1c-116,1 -103,-35 -210,-122 -366,-296 -905,-304 -1293,-46 -63,42 -123,86 -171,139 -27,29 -35,23 -60,53 -60,70 -132,168 -171,253 -45,98 -93,207 -102,323 -11,143 -7,269 12,401 9,55 33,103 51,156 56,172 173,335 311,445 114,93 197,149 338,200 41,15 122,40 178,40 0,126 10,726 1,819 -7,61 -56,41 -126,40 -110,-1 -220,0 -331,0 -334,0 -570,-25 -704,279 -40,90 -33,194 -41,290 -88,8 -255,70 -315,110 -88,59 -159,115 -232,193 -71,77 -116,171 -160,264 -37,78 -63,247 -60,365 13,437 433,816 891,808 270,-4 487,-111 665,-288 138,-137 249,-419 219,-618 -5,-35 -2,-62 -6,-97 -14,-147 -98,-332 -202,-439 -34,-35 -69,-72 -104,-103 -106,-95 -294,-191 -448,-195 0,-222 0,-321 248,-321 208,1 1700,-13 1767,5 67,18 114,92 118,171 9,197 1,124 -136,165 -125,36 -235,95 -328,179 -7,6 -16,15 -22,20l-10 10c-185,194 -270,351 -271,641 0,325 163,584 433,747 260,158 611,138 872,-12l86 -59c19,-16 22,-15 41,-32 273,-241 373,-637 237,-977 -81,-202 -239,-366 -427,-464 -63,-32 -150,-55 -227,-73 0,-118 2,-207 -29,-291 -22,-58 -92,-154 -136,-185 -166,-117 -290,-93 -559,-93 -540,0 -466,55 -466,-186 0,-218 0,-435 0,-652 440,0 850,-302 1005,-712z';

export function heritageLogoTransform(cx: number, topY: number, height = 46): string {
  const s = height / BRAND_LOGO_H;
  const w = BRAND_LOGO_W * s;
  return `translate(${(cx - w / 2).toFixed(2)}, ${topY.toFixed(2)}) scale(${s.toFixed(6)})`;
}

/**
 * Symmetric Tree-of-Life crest SVG paths centered at (cx, topY)
 */
export function heritageCrestPaths(cx: number, topY: number) {
  const trunk = `M ${cx} ${topY + 34} L ${cx} ${topY + 8}`;
  const branches = [
    `M ${cx} ${topY + 26} Q ${cx - 10} ${topY + 23} ${cx - 18} ${topY + 14}`,
    `M ${cx} ${topY + 26} Q ${cx + 10} ${topY + 23} ${cx + 18} ${topY + 14}`,
    `M ${cx} ${topY + 18} Q ${cx - 8} ${topY + 15} ${cx - 13} ${topY + 7}`,
    `M ${cx} ${topY + 18} Q ${cx + 8} ${topY + 15} ${cx + 13} ${topY + 7}`,
  ].join(' ');
  const crown = `M ${cx} ${topY} C ${cx + 5} ${topY + 5} ${cx + 5} ${topY + 9} ${cx} ${topY + 12} C ${cx - 5} ${topY + 9} ${cx - 5} ${topY + 5} ${cx} ${topY} Z`;
  const leftLeaf = `M ${cx - 18} ${topY + 14} C ${cx - 24} ${topY + 12} ${cx - 25} ${topY + 6} ${cx - 19} ${topY + 6} C ${cx - 15} ${topY + 8} ${cx - 15} ${topY + 12} ${cx - 18} ${topY + 14} Z`;
  const rightLeaf = `M ${cx + 18} ${topY + 14} C ${cx + 24} ${topY + 12} ${cx + 25} ${topY + 6} ${cx + 19} ${topY + 6} C ${cx + 15} ${topY + 8} ${cx + 15} ${topY + 12} ${cx + 18} ${topY + 14} Z`;
  const roots = `M ${cx - 16} ${topY + 35} Q ${cx} ${topY + 31} ${cx + 16} ${topY + 35}`;
  return { trunk, branches, crown, leftLeaf, rightLeaf, roots };
}

/**
 * 3D embossed mandala rosette + sweeping architectural parchment ribbons + border clasps for poster background
 */
export function background3dData(width: number, height: number, cx: number) {
  // Placed at cy = 102 with max radius 78 so medallion stays strictly inside inner mat (y >= 24 > 22)
  const cy = 102;
  const rosettePetals: Array<{ litHalf: string; shadeHalf: string; outline: string }> = [];
  for (let k = 0; k < 16; k++) {
    const ang = (k * Math.PI) / 8;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const px = -sin;
    const py = cos;
    const innerR = 22;
    const outerR = k % 2 === 0 ? 76 : 64;
    const wid = k % 2 === 0 ? 7.5 : 5.5;
    const sx = cx + cos * innerR;
    const sy = cy + sin * innerR;
    const tx = cx + cos * outerR;
    const ty = cy + sin * outerR;
    const midR = (innerR + outerR) * 0.56;
    const c1x = cx + cos * midR + px * wid;
    const c1y = cy + sin * midR + py * wid;
    const c2x = cx + cos * midR - px * wid;
    const c2y = cy + sin * midR - py * wid;
    rosettePetals.push({
      litHalf: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} L ${sx.toFixed(1)} ${sy.toFixed(1)} Z`,
      shadeHalf: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} L ${sx.toFixed(1)} ${sy.toFixed(1)} Z`,
      outline: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${sx.toFixed(1)} ${sy.toFixed(1)} Z`,
    });
  }

  const rosetteDots: Array<{ x: number; y: number }> = [];
  for (let k = 0; k < 24; k++) {
    const a = (k * 2 * Math.PI) / 24;
    rosetteDots.push({
      x: Number((cx + Math.cos(a) * 70).toFixed(1)),
      y: Number((cy + Math.sin(a) * 70).toFixed(1)),
    });
  }

  const leftEdge = 24;
  const rightEdge = width - 24;
  const upperBand = `M ${leftEdge} 152 Q ${width * 0.28} 124 ${cx} 150 T ${rightEdge} 146 L ${rightEdge} 178 Q ${width * 0.72} 198 ${cx} 172 T ${leftEdge} 182 Z`;
  const lowerBand = `M ${leftEdge} ${height - 82} Q ${width * 0.3} ${height - 108} ${cx} ${height - 76} T ${rightEdge} ${height - 84} L ${rightEdge} ${height - 24} L ${leftEdge} ${height - 24} Z`;
  const midY = Math.round(height / 2);

  // 3D mitered gallery frame trapezoids (outer 0 -> 22px bevel)
  const b = 22;
  const miterTop = `M 0 0 L ${width} 0 L ${width - b} ${b} L ${b} ${b} Z`;
  const miterLeft = `M 0 0 L ${b} ${b} L ${b} ${height - b} L 0 ${height} Z`;
  const miterBottom = `M ${b} ${height - b} L ${width - b} ${height - b} L ${width} ${height} L 0 ${height} Z`;
  const miterRight = `M ${width - b} ${b} L ${width} 0 L ${width} ${height} L ${width - b} ${height - b} Z`;

  // Recessed heritage arch framing the lineage strictly inside (y >= 42)
  const archLeft = Math.max(88, width * 0.14);
  const archRight = width - archLeft;
  const archBottom = height - 58;
  const archOuter = `M ${archLeft} ${archBottom} L ${archLeft} 196 Q ${archLeft} 48 ${cx} 42 Q ${archRight} 48 ${archRight} 196 L ${archRight} ${archBottom}`;
  const archInner = `M ${archLeft + 14} ${archBottom} L ${archLeft + 14} 202 Q ${archLeft + 14} 60 ${cx} 54 Q ${archRight - 14} 60 ${archRight - 14} 202 L ${archRight - 14} ${archBottom}`;

  return {
    cx,
    cy,
    rosettePetals,
    rosetteDots,
    upperBand,
    lowerBand,
    midY,
    miterTop,
    miterLeft,
    miterBottom,
    miterRight,
    archOuter,
    archInner,
  };
}

export function wrapLabel(text: string, maxCharsPerLine: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = w.length > maxCharsPerLine ? `${w.slice(0, maxCharsPerLine - 1)}…` : w;
    }
  }
  if (current) lines.push(current);
  if (lines.length > 2) {
    return [lines[0], `${lines[1].slice(0, Math.max(1, maxCharsPerLine - 1))}…`];
  }
  return lines;
}

/**
 * Auto sibling order from left-to-right:
 * - 2 siblings -> Elder (left), Younger (right)
 * - 3+ siblings -> Eldest (left), Middle / 2nd / 3rd / 4th, Youngest (right)
 */
export function resolveAutoBirthOrder(index: number, total: number): BirthOrder {
  if (total < 2) return '';
  if (total === 2) return index === 0 ? 'elder' : 'younger';
  if (index === 0) return 'eldest';
  if (index === total - 1) return 'youngest';
  if (total === 3 && index === 1) return 'middle';
  if (index === 1) return '2nd';
  if (index === 2) return '3rd';
  return '4th';
}

export function getBirthOrderBadge(
  order: BirthOrder,
  lang: LanguageMode,
  hindiStyle: HindiStyle = 'casual',
  olderSibling?: PersonInfo,
  person?: Pick<PersonInfo, 'gender' | 'birthOrderCustom' | 'birthOrderCustomKruti'>
): { label: string; isKruti: boolean; pillW: number } | null {
  if (!order || order === 'none') return null;
  const isDaughter = person?.gender === 'daughter';

  if (order === 'custom') {
    const rawEn = (person?.birthOrderCustom || '').trim();
    const rawKd = (person?.birthOrderCustomKruti || '').trim();
    if (lang === 'en') {
      if (!rawEn) return null;
      const label = rawEn;
      const pillW = Math.min(CARD_W - 18, Math.max(68, Math.round(label.length * 6.3 + 22)));
      return { label, isKruti: false, pillW };
    }
    const label = rawKd ? toKrutiDev(rawEn, rawKd, hindiStyle) : rawEn ? toKrutiDev(rawEn, '', hindiStyle) : '';
    if (!label) return null;
    const pillW = Math.min(CARD_W - 18, Math.max(72, Math.round(label.length * 6.0 + 24)));
    return { label, isKruti: true, pillW };
  }

  if (lang === 'en') {
    let label = order.toUpperCase();
    if (order === 'elder') label = 'Elder';
    else if (order === 'eldest') label = 'Eldest';
    else if (order === 'middle') label = 'Middle';
    else if (order === 'younger') label = 'Younger';
    else if (order === 'youngest') label = 'Youngest';
    const pillW = Math.min(CARD_W - 18, Math.max(68, Math.round(label.length * 6.3 + 22)));
    return { label, isKruti: false, pillW };
  }

  let label = '';
  if (hindiStyle === 'shudh') {
    if (order === 'elder' || order === 'eldest') label = unicodeToKrutiDev(isDaughter ? 'ज्येष्ठा' : 'ज्येष्ठ');
    else if (order === 'middle') label = unicodeToKrutiDev(isDaughter ? 'मध्यमा' : 'मध्यम');
    else if (order === 'younger') label = unicodeToKrutiDev(isDaughter ? 'अनुजा' : 'अनुज');
    else if (order === 'youngest') label = unicodeToKrutiDev(isDaughter ? 'कनिष्ठा' : 'कनिष्ठ');
    else if (order === '2nd') label = unicodeToKrutiDev(isDaughter ? 'द्वितीया' : 'द्वितीय');
    else if (order === '3rd') label = unicodeToKrutiDev(isDaughter ? 'तृतीया' : 'तृतीय');
    else if (order === '4th') label = unicodeToKrutiDev(isDaughter ? 'चतुर्थी' : 'चतुर्थ');
  } else {
    // Casual conversational Hindi (default): बड़ा/बड़ी -> [Name] से छोटा/छोटी -> सबसे छोटा/छोटी
    if (order === 'elder') {
      label = unicodeToKrutiDev(isDaughter ? 'बड़ी' : 'बड़ा');
    } else if (order === 'eldest') {
      label = unicodeToKrutiDev(isDaughter ? 'सबसे बड़ी' : 'सबसे बड़ा');
    } else if (order === 'youngest') {
      label = unicodeToKrutiDev(isDaughter ? 'सबसे छोटी' : 'सबसे छोटा');
    } else {
      const hasNamedOlder =
        olderSibling &&
        !olderSibling.isUnknown &&
        (olderSibling.name.trim().length > 0 || olderSibling.nameKruti.trim().length > 0);
      if (hasNamedOlder && olderSibling) {
        let refKd = toKrutiDev(olderSibling.name, olderSibling.nameKruti, hindiStyle).trim();
        if (refKd.length > 18) {
          const words = refKd.split(/\s+/);
          refKd = words.length > 2 ? words.slice(0, 2).join(' ') : refKd;
          if (refKd.length > 20) refKd = words[0];
        }
        label = `${refKd} ${unicodeToKrutiDev(isDaughter ? 'से छोटी' : 'से छोटा')}`;
      } else if (order === 'younger') {
        label = unicodeToKrutiDev(isDaughter ? 'छोटी' : 'छोटा');
      } else if (order === 'middle') {
        label = unicodeToKrutiDev(isDaughter ? 'मंझली' : 'मंझला');
      } else if (order === '2nd') {
        label = unicodeToKrutiDev(isDaughter ? 'दूसरी' : 'दूसरा');
      } else if (order === '3rd') {
        label = unicodeToKrutiDev(isDaughter ? 'तीसरी' : 'तीसरा');
      } else if (order === '4th') {
        label = unicodeToKrutiDev(isDaughter ? 'चौथी' : 'चौथा');
      }
    }
  }

  if (!label) return null;
  const pillW = Math.min(CARD_W - 18, Math.max(72, Math.round(label.length * 6.0 + 24)));
  return { label, isKruti: true, pillW };
}

export function getJunctionCountBadge(
  childCount: number,
  lang: LanguageMode,
  hindiStyle: HindiStyle = 'casual',
  sonCount?: number,
  daughterCount?: number
): { label: string; isKruti: boolean; pillW: number } | null {
  if (childCount < 2) return null;
  const sons = sonCount ?? childCount;
  const daughters = daughterCount ?? 0;

  if (lang === 'en') {
    const parts: string[] = [];
    if (sons > 0) parts.push(`${sons} ${sons === 1 ? 'Son' : 'Sons'}`);
    if (daughters > 0) parts.push(`${daughters} ${daughters === 1 ? 'Daughter' : 'Daughters'}`);
    const label = parts.join(', ');
    const pillW = Math.max(66, Math.round(label.length * 6.2 + 22));
    return { label, isKruti: false, pillW };
  }

  const parts: string[] = [];
  if (sons > 0) {
    const sWord = hindiStyle === 'shudh' ? 'पुत्र' : sons === 1 ? 'बेटा' : 'बेटे';
    parts.push(`${sons} ${unicodeToKrutiDev(sWord)}`);
  }
  if (daughters > 0) {
    const dWord = hindiStyle === 'shudh'
      ? (daughters === 1 ? 'पुत्री' : 'पुत्रियां')
      : (daughters === 1 ? 'बेटी' : 'बेटियां');
    parts.push(`${daughters} ${unicodeToKrutiDev(dWord)}`);
  }
  const label = parts.join(', ');
  const pillW = Math.max(68, Math.round(label.length * 6.0 + 24));
  return { label, isKruti: true, pillW };
}

export function getDisplayTitle(
  surname: string,
  surnameKruti: string,
  lang: LanguageMode,
  hindiStyle: HindiStyle = 'casual'
): string {
  const cleanSur = surname.trim() || 'XYZ';
  if (lang === 'en') {
    return `${cleanSur} Family Lineage`;
  }
  const surKd = toKrutiDev(cleanSur, surnameKruti, hindiStyle);
  const suffixKd = unicodeToKrutiDev(hindiStyle === 'shudh' ? 'परिवार वंशावली' : 'परिवार की पीढ़ी');
  return `${surKd} ${suffixKd}`;
}

export function getDisplayName(
  p: PersonInfo,
  lang: LanguageMode,
  hindiStyle: HindiStyle = 'casual'
): string {
  if (lang === 'en') return p.name;
  return toKrutiDev(p.name, p.nameKruti, hindiStyle);
}

export function getDisplayMeta(
  p: PersonInfo,
  lang: LanguageMode,
  hideSensitive: boolean,
  hindiStyle: HindiStyle = 'casual'
): { dateLine: string; villageLine: string; villageIsKruti: boolean } {
  if (hideSensitive) {
    return { dateLine: '', villageLine: '', villageIsKruti: false };
  }

  const dateParts: string[] = [];
  const startDate = p.dob.trim() || p.circa.trim();
  const expDate = !p.living && p.dod ? p.dod.trim() : '';
  if (startDate && expDate) {
    dateParts.push(`${startDate} – ${expDate}`);
  } else if (startDate) {
    dateParts.push(startDate);
  } else if (expDate) {
    dateParts.push(`Exp. ${expDate}`);
  }
  if (p.birthTime.trim()) dateParts.push(p.birthTime.trim());
  const dateLine = dateParts.join(' • ');

  let villageLine = '';
  let villageIsKruti = false;
  if (p.origin.trim() || p.originKruti.trim()) {
    if (lang === 'hi') {
      villageLine = toKrutiDev(p.origin, p.originKruti, hindiStyle);
      villageIsKruti = true;
    } else {
      villageLine = p.origin;
    }
  }

  return { dateLine, villageLine, villageIsKruti };
}
