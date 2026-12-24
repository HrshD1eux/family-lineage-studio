import {
  BRAND_LOGO_PATH,
  CARD_H,
  CARD_W,
  COUPLE_GAP,
  EN_META_PX,
  EN_NAME_PX,
  EN_PILL_PX,
  EN_TITLE_PX,
  HI_META_PX,
  HI_NAME_PX,
  HI_PILL_PX,
  HI_TITLE_PX,
  THEMES,
  background3dData,
  computeTreeLayout,
  cornerFlowerData,
  getBirthOrderBadge,
  getDisplayMeta,
  getDisplayName,
  getDisplayTitle,
  getJunctionCountBadge,
  heritageLogoTransform,
  plaquePath,
  resolveSvgFontFamily,
  wrapLabel,
} from './layoutEngine';
import type { HindiStyle, LanguageMode, PersonInfo, PrintSize, ThemeKey, TreeNode } from './types';

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeFontAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPlaqueSvg(
  p: PersonInfo,
  x: number,
  y: number,
  palette: (typeof THEMES)[ThemeKey],
  lang: LanguageMode,
  hindiStyle: HindiStyle,
  activeFontStack: string,
  hideSensitive: boolean,
  olderSibling?: PersonInfo,
  resolvedBirthOrder?: PersonInfo['birthOrder'],
  isSpouse = false
): string {
  const isDaughter = !isSpouse && p.gender === 'daughter';
  const fill = p.isUnknown
    ? isSpouse
      ? palette.spouseUnknownBg
      : isDaughter
      ? palette.daughterUnknownBg
      : palette.unknownBg
    : isSpouse
    ? 'url(#svg-spouse-face)'
    : isDaughter
    ? 'url(#svg-daughter-face)'
    : 'url(#svg-plaque-face)';
  const stroke = p.isUnknown
    ? isSpouse
      ? palette.spouseBorder
      : isDaughter
      ? palette.daughterBorder
      : palette.unknownBorder
    : isSpouse
    ? palette.spouseBorder
    : isDaughter
    ? palette.daughterBorder
    : palette.cardBorder;
  const innerLineStroke = isSpouse
    ? palette.spouseInnerLine
    : isDaughter
    ? palette.daughterInnerLine
    : palette.cardInnerLine;
  const gemAccent = isSpouse ? palette.spouseAccent : isDaughter ? palette.daughterAccent : palette.accent;
  const dash = p.isUnknown ? ' stroke-dasharray="5 3.5"' : '';
  const cx = x + CARD_W / 2;

  const dispName = getDisplayName(p, lang, hindiStyle);
  const nameFont = activeFontStack;
  const namePx = lang === 'hi' ? HI_NAME_PX : EN_NAME_PX;
  const nameLines = wrapLabel(dispName, 21);

  const { dateLine, villageLine, villageIsKruti } = getDisplayMeta(p, lang, hideSensitive, hindiStyle);
  const hasMeta = Boolean(dateLine || villageLine);

  const nameYStart = hasMeta
    ? nameLines.length === 1
      ? y + 40
      : y + 31
    : nameLines.length === 1
    ? y + 60
    : y + 48;

  const lineStep = lang === 'hi' ? 21 : 18;

  const textSvg = nameLines
    .map(
      (ln, idx) =>
        `<text x="${cx}" y="${nameYStart + idx * lineStep}" text-anchor="middle" font-family="${escapeFontAttr(nameFont)}" font-size="${namePx}" font-weight="700" fill="${p.isUnknown ? palette.textMuted : palette.textPrimary}">${escapeXml(ln)}</text>`
    )
    .join('\n      ');

  const dividerY = nameLines.length === 1 ? y + 55 : y + 61;
  const ruleSvg = hasMeta
    ? `<g>
        <line x1="${cx - 48}" y1="${dividerY}" x2="${cx - 5}" y2="${dividerY}" stroke="${palette.cardInnerLine}" stroke-width="1.1" />
        <polygon points="${cx},${dividerY - 3} ${cx + 3},${dividerY} ${cx},${dividerY + 3} ${cx - 3},${dividerY}" fill="${palette.accentGold}" />
        <line x1="${cx + 5}" y1="${dividerY}" x2="${cx + 48}" y2="${dividerY}" stroke="${palette.cardInnerLine}" stroke-width="1.1" />
      </g>`
    : '';

  const dateY = villageLine ? y + CARD_H - 30 : y + CARD_H - 19;
  const dateSvg = dateLine
    ? `<text x="${cx}" y="${dateY}" text-anchor="middle" font-family="'Segoe UI'" font-size="${EN_META_PX}" fill="${palette.textMuted}">${escapeXml(
        dateLine.length > 29 ? `${dateLine.slice(0, 28)}…` : dateLine
      )}</text>`
    : '';

  const villageFont = villageIsKruti ? activeFontStack : "'Segoe UI'";
  const villagePx = villageIsKruti ? HI_META_PX : EN_META_PX;
  const villageSvg = villageLine
    ? `<text x="${cx}" y="${y + CARD_H - 14}" text-anchor="middle" font-family="${escapeFontAttr(villageFont)}" font-size="${villagePx}" fill="${palette.textMuted}">${escapeXml(
        villageLine.length > 29 ? `${villageLine.slice(0, 28)}…` : villageLine
      )}</text>`
    : '';

  const outerPath = plaquePath(x, y, CARD_W, CARD_H, 10);
  const bevelPath = plaquePath(x + 1.5, y + 2.6, CARD_W, CARD_H, 10);
  const shadowDeep = plaquePath(x + 6, y + 8.5, CARD_W, CARD_H, 10);
  const shadowMid = plaquePath(x + 3.5, y + 5, CARD_W, CARD_H, 10);
  const shadowNear = plaquePath(x + 1.8, y + 2.6, CARD_W, CARD_H, 10);
  const innerPath = plaquePath(x + 6, y + 6, CARD_W - 12, CARD_H - 12, 7);
  const innerHiPath = plaquePath(x + 5, y + 5, CARD_W - 10, CARD_H - 10, 7.5);
  const glossPath = plaquePath(x + 2, y + 2, CARD_W - 4, CARD_H * 0.44, 8);

  const badge = getBirthOrderBadge(
    resolvedBirthOrder !== undefined ? resolvedBirthOrder : p.birthOrder,
    lang,
    hindiStyle,
    olderSibling,
    p
  );
  const orderBadge = badge
    ? `<g>
        <rect x="${cx - badge.pillW / 2 + 1}" y="${y - 6.5}" width="${badge.pillW}" height="16" rx="8" fill="${palette.frameOuter}" opacity="0.18" />
        <rect x="${cx - badge.pillW / 2}" y="${y - 8}" width="${badge.pillW}" height="16" rx="8" fill="url(#svg-pill-face)" stroke="${isDaughter ? palette.daughterBorder : palette.accent}" stroke-width="1.15" />
        <line x1="${cx - badge.pillW / 2 + 8}" y1="${y - 6.8}" x2="${cx + badge.pillW / 2 - 8}" y2="${y - 6.8}" stroke="#FFFFFF" stroke-width="0.9" opacity="0.85" />
        <text x="${cx}" y="${y + 3.5}" text-anchor="middle" font-family="${escapeFontAttr(badge.isKruti ? activeFontStack : "'Segoe UI'")}" font-size="${badge.isKruti ? HI_PILL_PX : EN_PILL_PX}" font-weight="700"${badge.isKruti ? '' : ' letter-spacing="0.5"'} fill="${isDaughter ? palette.daughterAccent : palette.accent}">${escapeXml(badge.label)}</text>
      </g>`
    : !p.isUnknown
    ? `<g>
        <polygon points="${cx},${y - 4.5} ${cx + 5.5},${y} ${cx},${y + 4.5} ${cx - 5.5},${y}" fill="${gemAccent}" stroke="${palette.frameOuter}" stroke-width="0.6" />
        <polygon points="${cx},${y - 4.5} ${cx},${y} ${cx - 5.5},${y}" fill="#FFFFFF" opacity="0.35" />
      </g>`
    : '';

  const studs = !p.isUnknown
    ? [
        [x + 15, y + 15],
        [x + CARD_W - 15, y + 15],
        [x + 15, y + CARD_H - 15],
        [x + CARD_W - 15, y + CARD_H - 15],
      ]
        .map(
          ([sx, sy]) => `<circle cx="${sx + 0.8}" cy="${sy + 1.0}" r="2.8" fill="${palette.frameOuter}" opacity="0.22" />
       <circle cx="${sx}" cy="${sy}" r="2.8" fill="${isSpouse ? palette.spouseBg : isDaughter ? palette.daughterBg : palette.bgTint}" stroke="${innerLineStroke}" stroke-width="0.6" />
       <circle cx="${sx}" cy="${sy}" r="2.0" fill="url(#svg-fl-core)" stroke="${palette.frameOuter}" stroke-width="0.45" />
       <circle cx="${sx - 0.6}" cy="${sy - 0.6}" r="0.55" fill="#FFFFFF" opacity="0.9" />`
        )
        .join('\n       ')
    : '';

  const bevelEdgeSvg = !p.isUnknown
    ? `<path d="${bevelPath}" fill="${isSpouse ? 'url(#svg-spouse-edge)' : isDaughter ? 'url(#svg-daughter-edge)' : 'url(#svg-plaque-edge)'}" stroke="${isSpouse ? palette.spouseBorder : isDaughter ? palette.daughterBorder : palette.frameOuter}" stroke-width="0.8" opacity="0.82" />`
    : '';

  const glossSvg = !p.isUnknown
    ? `<path d="${glossPath}" fill="url(#svg-plaque-gloss)" opacity="${isSpouse || isDaughter ? '0.55' : '0.75'}" />`
    : '';

  const innerHighlight = !p.isUnknown
    ? `<path d="${innerHiPath}" fill="none" stroke="#FFFFFF" stroke-width="1.25" opacity="0.95" />`
    : '';

  const rimStroke = p.isUnknown ? stroke : isSpouse ? 'url(#svg-spouse-rim)' : isDaughter ? 'url(#svg-daughter-rim)' : 'url(#svg-plaque-rim)';

  return `<g>
      <path d="${shadowDeep}" fill="${palette.frameOuter}" opacity="0.075" />
      <path d="${shadowMid}" fill="${palette.frameOuter}" opacity="0.14" />
      <path d="${shadowNear}" fill="${palette.cardShadow}" opacity="0.88" />
      ${bevelEdgeSvg}
      <path d="${outerPath}" fill="${fill}" stroke="${rimStroke}" stroke-width="${isSpouse || isDaughter ? '2.25' : '1.85'}"${dash} />
      ${glossSvg}
      ${innerHighlight}
      <path d="${innerPath}" fill="none" stroke="${innerLineStroke}" stroke-width="1.0"${dash} />
      ${studs}
      ${orderBadge}
      ${textSvg}
      ${ruleSvg}
      ${dateSvg}
      ${villageSvg}
    </g>`;
}

export function generateStandaloneSvg(opts: {
  surname: string;
  surnameKruti: string;
  root: TreeNode;
  themeKey: ThemeKey;
  lang: LanguageMode;
  hindiStyle?: HindiStyle;
  enFont?: string;
  hiFont?: string;
  hideSensitive: boolean;
}): string {
  const { surname, surnameKruti, root, themeKey, lang, hindiStyle = 'casual', enFont, hiFont, hideSensitive } = opts;
  const palette = THEMES[themeKey];
  const layout = computeTreeLayout(root);
  const { width, height, nodes, connectorGroups } = layout;

  const activeFontStack = resolveSvgFontFamily(lang === 'hi' ? hiFont : enFont, lang);
  const titleText = getDisplayTitle(surname, surnameKruti, lang, hindiStyle);
  const titleFont = activeFontStack;
  const titlePx = lang === 'hi' ? HI_TITLE_PX : EN_TITLE_PX;
  const centerX = width / 2;

  const logoCrestTransform = heritageLogoTransform(centerX, 22, 46);
  const bg3d = background3dData(width, height, centerX);
  const bannerHalf = Math.min(340, width * 0.34);

  const cornerFlowers = [
    cornerFlowerData(24, 24, 1, 1),
    cornerFlowerData(width - 24, 24, -1, 1),
    cornerFlowerData(24, height - 24, 1, -1),
    cornerFlowerData(width - 24, height - 24, -1, -1),
  ];

  const defsSvg = `<defs>
    ${cornerFlowers
      .map(
        (fl, idx) => `<radialGradient id="svg-fl-outer-${idx}" gradientUnits="userSpaceOnUse" cx="${fl.fx}" cy="${fl.fy}" r="21" fx="${fl.fx - 3.5}" fy="${fl.fy - 3.5}">
      <stop offset="0%" stop-color="${palette.frameOuter}" />
      <stop offset="32%" stop-color="${palette.accent}" />
      <stop offset="72%" stop-color="${palette.accentSoft}" />
      <stop offset="100%" stop-color="#ffffff" />
    </radialGradient>
    <radialGradient id="svg-fl-mid-${idx}" gradientUnits="userSpaceOnUse" cx="${fl.fx}" cy="${fl.fy}" r="15" fx="${fl.fx - 2.5}" fy="${fl.fy - 2.5}">
      <stop offset="0%" stop-color="${palette.frameOuter}" />
      <stop offset="40%" stop-color="${palette.cardBorder}" />
      <stop offset="82%" stop-color="${palette.accentSoft}" />
      <stop offset="100%" stop-color="${palette.cardBg}" />
    </radialGradient>
    <radialGradient id="svg-fl-inner-${idx}" gradientUnits="userSpaceOnUse" cx="${fl.fx}" cy="${fl.fy}" r="9.5" fx="${fl.fx - 2}" fy="${fl.fy - 2}">
      <stop offset="0%" stop-color="${palette.accentGold}" />
      <stop offset="55%" stop-color="${palette.cardBg}" />
      <stop offset="100%" stop-color="#ffffff" />
    </radialGradient>`
      )
      .join('\n    ')}
    <radialGradient id="svg-fl-core" cx="34%" cy="30%" r="68%" fx="30%" fy="26%">
      <stop offset="0%" stop-color="#FFFDF0" />
      <stop offset="38%" stop-color="${palette.accentGold}" />
      <stop offset="82%" stop-color="${palette.frameOuter}" />
      <stop offset="100%" stop-color="${palette.frameOuter}" />
    </radialGradient>
    <linearGradient id="svg-plaque-face" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="72%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="${palette.bandOdd}" />
    </linearGradient>
    <linearGradient id="svg-spouse-face" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.spouseBg}" />
      <stop offset="68%" stop-color="${palette.spouseBg}" />
      <stop offset="100%" stop-color="${palette.spouseBgEnd}" />
    </linearGradient>
    <linearGradient id="svg-plaque-edge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.frameInner}" />
      <stop offset="100%" stop-color="${palette.frameOuter}" />
    </linearGradient>
    <linearGradient id="svg-spouse-edge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.spouseInnerLine}" />
      <stop offset="100%" stop-color="${palette.spouseBorder}" />
    </linearGradient>
    <linearGradient id="svg-plaque-rim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.frameInner}" />
      <stop offset="50%" stop-color="${palette.cardBorder}" />
      <stop offset="100%" stop-color="${palette.frameOuter}" />
    </linearGradient>
    <linearGradient id="svg-spouse-rim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.spouseInnerLine}" />
      <stop offset="50%" stop-color="${palette.spouseBorder}" />
      <stop offset="100%" stop-color="${palette.spouseAccent}" />
    </linearGradient>
    <linearGradient id="svg-daughter-face" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.daughterBg}" />
      <stop offset="68%" stop-color="${palette.daughterBg}" />
      <stop offset="100%" stop-color="${palette.daughterBgEnd}" />
    </linearGradient>
    <linearGradient id="svg-daughter-edge" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.daughterInnerLine}" />
      <stop offset="100%" stop-color="${palette.daughterBorder}" />
    </linearGradient>
    <linearGradient id="svg-daughter-rim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.daughterInnerLine}" />
      <stop offset="50%" stop-color="${palette.daughterBorder}" />
      <stop offset="100%" stop-color="${palette.daughterAccent}" />
    </linearGradient>
    <linearGradient id="svg-plaque-gloss" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.85" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="svg-pill-face" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="50%" stop-color="${palette.accentSoft}" />
      <stop offset="100%" stop-color="${palette.bgTint}" />
    </linearGradient>
    <linearGradient id="svg-frame-top" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${palette.frameOuter}" />
      <stop offset="55%" stop-color="${palette.frameInner}" />
      <stop offset="100%" stop-color="#FFFFFF" />
    </linearGradient>
    <linearGradient id="svg-frame-left" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.frameOuter}" />
      <stop offset="55%" stop-color="${palette.frameInner}" />
      <stop offset="100%" stop-color="#FFFFFF" />
    </linearGradient>
    <linearGradient id="svg-frame-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${palette.bgTint}" />
      <stop offset="50%" stop-color="${palette.frameInner}" />
      <stop offset="100%" stop-color="${palette.frameOuter}" />
    </linearGradient>
    <linearGradient id="svg-frame-right" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.bgTint}" />
      <stop offset="50%" stop-color="${palette.frameInner}" />
      <stop offset="100%" stop-color="${palette.frameOuter}" />
    </linearGradient>
    <linearGradient id="svg-mat-top" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${palette.frameOuter}" stop-opacity="0.28" />
      <stop offset="45%" stop-color="${palette.frameOuter}" stop-opacity="0.09" />
      <stop offset="100%" stop-color="${palette.frameOuter}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="svg-mat-left" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.frameOuter}" stop-opacity="0.28" />
      <stop offset="45%" stop-color="${palette.frameOuter}" stop-opacity="0.09" />
      <stop offset="100%" stop-color="${palette.frameOuter}" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="svg-bg-ambient" cx="50%" cy="38%" r="74%" fx="44%" fy="20%">
      <stop offset="0%" stop-color="${palette.bg}" />
      <stop offset="58%" stop-color="${palette.bgTint}" />
      <stop offset="100%" stop-color="${palette.cardShadow}" />
    </radialGradient>
    <linearGradient id="svg-bg-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18" />
      <stop offset="48%" stop-color="${palette.bg}" stop-opacity="0" />
      <stop offset="100%" stop-color="${palette.frameOuter}" stop-opacity="0.14" />
    </linearGradient>
    <radialGradient id="svg-bg-rosette" gradientUnits="userSpaceOnUse" cx="${bg3d.cx}" cy="${bg3d.cy}" r="80" fx="${bg3d.cx - 10}" fy="${bg3d.cy - 10}">
      <stop offset="0%" stop-color="${palette.bg}" stop-opacity="0.85" />
      <stop offset="50%" stop-color="${palette.bgTint}" stop-opacity="0.45" />
      <stop offset="88%" stop-color="${palette.bgTint}" stop-opacity="0.18" />
      <stop offset="100%" stop-color="${palette.bg}" stop-opacity="0" />
    </radialGradient>
    <clipPath id="svg-inner-clip">
      <rect x="22" y="22" width="${width - 44}" height="${height - 44}" />
    </clipPath>
    <linearGradient id="svg-bg-ribbon" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${palette.bgTint}" stop-opacity="0.42" />
      <stop offset="45%" stop-color="${palette.bg}" stop-opacity="0.22" />
      <stop offset="100%" stop-color="${palette.bgTint}" stop-opacity="0.12" />
    </linearGradient>
    <radialGradient id="svg-title-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.85" />
      <stop offset="52%" stop-color="#FFFFFF" stop-opacity="0.42" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="svg-tile-puff" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.28" />
      <stop offset="70%" stop-color="${palette.bgTint}" stop-opacity="0.16" />
      <stop offset="100%" stop-color="${palette.cardInnerLine}" stop-opacity="0.24" />
    </radialGradient>
    <pattern id="svg-bg-damask" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 24 2 L 46 24 L 24 46 L 2 24 Z" fill="url(#svg-tile-puff)" stroke="${palette.frameInner}" stroke-width="0.75" opacity="0.24" />
      <path d="M 24 3.4 L 44.6 24 L 24 44.6 L 3.4 24 Z" fill="none" stroke="#FFFFFF" stroke-width="0.75" opacity="0.34" />
      <path d="M 24 12 L 36 24 L 24 36 L 12 24 Z" fill="${palette.bgTint}" fill-opacity="0.12" stroke="${palette.frameInner}" stroke-width="0.45" opacity="0.22" />
      <circle cx="24.5" cy="24.5" r="2.0" fill="${palette.frameInner}" opacity="0.22" />
      <circle cx="23.6" cy="23.6" r="1.1" fill="#FFFFFF" opacity="0.36" />
    </pattern>
  </defs>`;

  const cornersSvg = cornerFlowers
    .map(
      (fl, idx) => `<g>
      <path d="${fl.vineH}" fill="none" stroke="${palette.frameOuter}" stroke-width="2.0" stroke-linecap="round" opacity="0.45" />
      <path d="${fl.vineH}" fill="none" stroke="${palette.frameInner}" stroke-width="1.1" stroke-linecap="round" />
      <path d="${fl.vineV}" fill="none" stroke="${palette.frameOuter}" stroke-width="2.0" stroke-linecap="round" opacity="0.45" />
      <path d="${fl.vineV}" fill="none" stroke="${palette.frameInner}" stroke-width="1.1" stroke-linecap="round" />
      ${fl.leaves
        .map(
          (lf) => `<path d="${lf.shadeHalf}" fill="${palette.frameInner}" />
      <path d="${lf.litHalf}" fill="${palette.accentSoft}" />
      <path d="${lf.outline}" fill="none" stroke="${palette.frameOuter}" stroke-width="0.85" opacity="0.8" />
      <path d="${lf.vein}" fill="none" stroke="${palette.cardBg}" stroke-width="0.7" opacity="0.85" />`
        )
        .join('\n      ')}
      ${fl.buds
        .map(
          (bd) => `<circle cx="${bd.x + 1}" cy="${bd.y + 1.2}" r="2.6" fill="${palette.frameOuter}" opacity="0.2" />
      <circle cx="${bd.x}" cy="${bd.y}" r="2.5" fill="url(#svg-fl-core)" stroke="${palette.frameOuter}" stroke-width="0.7" />`
        )
        .join('\n      ')}
      ${fl.shadowPetals.map((sp) => `<path d="${sp}" fill="${palette.frameOuter}" opacity="0.14" />`).join('\n      ')}
      ${fl.outerPetals
        .map(
          (op) => `<path d="${op.path}" fill="url(#svg-fl-outer-${idx})" stroke="${palette.frameOuter}" stroke-width="0.85" />
      <path d="${op.vein}" fill="none" stroke="${palette.cardBg}" stroke-width="0.65" opacity="0.55" />`
        )
        .join('\n      ')}
      ${fl.midPetals
        .map(
          (mp) => `<path d="${mp.path}" fill="url(#svg-fl-mid-${idx})" stroke="${palette.frameOuter}" stroke-width="0.75" />
      <path d="${mp.vein}" fill="none" stroke="#ffffff" stroke-width="0.55" opacity="0.6" />`
        )
        .join('\n      ')}
      ${fl.innerPetals.map((ip) => `<path d="${ip.path}" fill="url(#svg-fl-inner-${idx})" stroke="${palette.accentGold}" stroke-width="0.7" />`).join('\n      ')}
      ${fl.stamens.map((st) => `<circle cx="${st.x}" cy="${st.y}" r="1.15" fill="${palette.accentGold}" stroke="${palette.frameOuter}" stroke-width="0.35" />`).join('\n      ')}
      <circle cx="${fl.fx + 0.9}" cy="${fl.fy + 1.2}" r="5.0" fill="${palette.frameOuter}" opacity="0.28" />
      <circle cx="${fl.fx}" cy="${fl.fy}" r="4.8" fill="url(#svg-fl-core)" stroke="${palette.frameOuter}" stroke-width="0.9" />
      <circle cx="${fl.fx - 1.5}" cy="${fl.fy - 1.5}" r="1.3" fill="#ffffff" opacity="0.85" />
    </g>`
    )
    .join('\n    ');

  const connectorsSvg = connectorGroups
    .map((grp) => {
      const busSvg = grp.busPath
        ? `<path d="${grp.busPath}" fill="none" stroke="${palette.connectorHalo}" stroke-width="6" stroke-linecap="round" />
      <path d="${grp.busPath}" fill="none" stroke="${palette.connector}" stroke-width="2.5" stroke-linecap="round" />`
        : '';
      const dropsSvg = grp.dropPaths
        .map(
          (dp) => `<path d="${dp}" fill="none" stroke="${palette.connectorHalo}" stroke-width="6" stroke-linecap="round" />
      <path d="${dp}" fill="none" stroke="${palette.connector}" stroke-width="2.5" stroke-linecap="round" />`
        )
        .join('\n      ');
      const budsSvg = grp.drops
        .map(
          (d) =>
            `<polygon points="${d.x},${d.y - 4.5} ${d.x + 4.5},${d.y} ${d.x},${d.y + 4.5} ${d.x - 4.5},${d.y}" fill="${palette.accentGold}" stroke="${palette.frameOuter}" stroke-width="1.1" />`
        )
        .join('\n      ');
      const jBadge = grp.busPath.length > 0
        ? getJunctionCountBadge(grp.childCount, lang, hindiStyle, grp.sonCount, grp.daughterCount)
        : null;
      const junction = jBadge
        ? `<g>
        <rect x="${grp.junctionX - jBadge.pillW / 2 + 1}" y="${grp.junctionY - 8.5}" width="${jBadge.pillW}" height="20" rx="10" fill="${palette.frameOuter}" opacity="0.18" />
        <rect x="${grp.junctionX - jBadge.pillW / 2}" y="${grp.junctionY - 10}" width="${jBadge.pillW}" height="20" rx="10" fill="url(#svg-pill-face)" stroke="${palette.connector}" stroke-width="1.45" />
        <line x1="${grp.junctionX - jBadge.pillW / 2 + 9}" y1="${grp.junctionY - 8.6}" x2="${grp.junctionX + jBadge.pillW / 2 - 9}" y2="${grp.junctionY - 8.6}" stroke="#FFFFFF" stroke-width="0.95" opacity="0.85" />
        <text x="${grp.junctionX}" y="${grp.junctionY + 4}" text-anchor="middle" font-family="${escapeFontAttr(jBadge.isKruti ? activeFontStack : "'Segoe UI'")}" font-size="${jBadge.isKruti ? HI_PILL_PX : EN_PILL_PX}" font-weight="700"${jBadge.isKruti ? '' : ' letter-spacing="0.4"'} fill="${palette.textPrimary}">${escapeXml(jBadge.label)}</text>
      </g>`
        : '';

      return `<g>
      <path d="${grp.stemPath}" fill="none" stroke="${palette.connectorHalo}" stroke-width="6" stroke-linecap="round" />
      <path d="${grp.stemPath}" fill="none" stroke="${palette.connector}" stroke-width="2.6" stroke-linecap="round" />
      ${busSvg}
      ${dropsSvg}
      <circle cx="${grp.startX}" cy="${grp.startY}" r="4" fill="${palette.cardBg}" stroke="${palette.connector}" stroke-width="1.7" />
      ${junction}
      ${budsSvg}
    </g>`;
    })
    .join('\n    ');

  const nodesSvg = nodes
    .map((pn) => {
      const pSvg = renderPlaqueSvg(
        pn.node.primary,
        pn.primaryX,
        pn.y,
        palette,
        lang,
        hindiStyle,
        activeFontStack,
        hideSensitive,
        pn.olderSibling,
        pn.resolvedBirthOrder
      );
      if (!pn.node.spouse || pn.spouseX === undefined) return pSvg;

      const sSvg = renderPlaqueSvg(
        pn.node.spouse,
        pn.spouseX,
        pn.y,
        palette,
        lang,
        hindiStyle,
        activeFontStack,
        hideSensitive,
        undefined,
        undefined,
        true
      );
      const bx1 = pn.primaryX + CARD_W;
      const bx2 = pn.spouseX;
      const midX = (bx1 + bx2) / 2;
      const by = pn.y + CARD_H / 2;
      const couplePlate = `<g>
        <rect x="${pn.primaryX - 10}" y="${pn.y - 11}" width="${CARD_W * 2 + COUPLE_GAP + 20}" height="${CARD_H + 26}" rx="18" fill="${palette.frameOuter}" opacity="0.09" />
        <rect x="${pn.primaryX - 12}" y="${pn.y - 14}" width="${CARD_W * 2 + COUPLE_GAP + 24}" height="${CARD_H + 28}" rx="18" fill="${palette.couplePlateFill}" fill-opacity="0.78" stroke="${palette.couplePlateStroke}" stroke-width="1.75" stroke-opacity="0.72" />
      </g>`;
      const bridge = `<g>
        <line x1="${bx1}" y1="${by - 2.6}" x2="${bx2}" y2="${by - 2.6}" stroke="${palette.accent}" stroke-width="2.4" />
        <line x1="${bx1}" y1="${by + 2.6}" x2="${bx2}" y2="${by + 2.6}" stroke="${palette.spouseBorder}" stroke-width="2.4" />
        <circle cx="${midX - 5}" cy="${by + 1.8}" r="10.5" fill="${palette.frameOuter}" opacity="0.2" />
        <circle cx="${midX + 6}" cy="${by + 1.8}" r="10.5" fill="${palette.frameOuter}" opacity="0.2" />
        <circle cx="${midX - 5.5}" cy="${by}" r="10.5" fill="#FFFFFF" stroke="${palette.accent}" stroke-width="2.2" />
        <circle cx="${midX + 5.5}" cy="${by}" r="10.5" fill="${palette.spouseBg}" fill-opacity="0.85" stroke="${palette.spouseBorder}" stroke-width="2.2" />
        <circle cx="${midX}" cy="${by}" r="3.4" fill="url(#svg-fl-core)" stroke="${palette.frameOuter}" stroke-width="0.7" />
      </g>`;

      return `<g id="node-${escapeXml(pn.node.id)}">\n      ${couplePlate}\n      ${pSvg}\n      ${bridge}\n      ${sSvg}\n    </g>`;
    })
    .join('\n    ');

  const footerY = height - 42;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}px" height="${height}px" viewBox="0 0 ${width} ${height}">
  ${defsSvg}
  <g id="background" clip-path="url(#svg-inner-clip)">
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#svg-bg-ambient)" />
    <rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="url(#svg-bg-damask)" />
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#svg-bg-sheen)" />
    <path d="${bg3d.archOuter}" fill="none" stroke="${palette.frameOuter}" stroke-width="4" opacity="0.035" />
    <path d="${bg3d.archOuter}" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.34" />
    <path d="${bg3d.archInner}" fill="none" stroke="${palette.frameInner}" stroke-width="0.8" opacity="0.28" />
    <rect x="22" y="22" width="${width - 44}" height="24" fill="url(#svg-mat-top)" />
    <rect x="22" y="22" width="24" height="${height - 44}" fill="url(#svg-mat-left)" />
    <line x1="23" y1="${height - 23}" x2="${width - 23}" y2="${height - 23}" stroke="#FFFFFF" stroke-width="1.4" opacity="0.55" />
    <line x1="${width - 23}" y1="23" x2="${width - 23}" y2="${height - 23}" stroke="#FFFFFF" stroke-width="1.4" opacity="0.55" />
    <path d="${bg3d.upperBand}" fill="url(#svg-bg-ribbon)" opacity="0.42" />
    <path d="${bg3d.lowerBand}" fill="url(#svg-bg-ribbon)" opacity="0.38" />
    <circle cx="${bg3d.cx + 1}" cy="${bg3d.cy + 1.5}" r="78" fill="${palette.frameOuter}" opacity="0.035" />
    <circle cx="${bg3d.cx}" cy="${bg3d.cy}" r="80" fill="url(#svg-bg-rosette)" />
    <g opacity="0.36">
      ${bg3d.rosettePetals
        .map(
          (rp) => `<path d="${rp.shadeHalf}" fill="${palette.bgTint}" fill-opacity="0.55" />
      <path d="${rp.litHalf}" fill="#FFFFFF" fill-opacity="0.52" />
      <path d="${rp.outline}" fill="none" stroke="${palette.cardInnerLine}" stroke-width="0.65" opacity="0.55" />`
        )
        .join('\n      ')}
    </g>
    ${bg3d.rosetteDots.map((rd) => `<circle cx="${rd.x}" cy="${rd.y}" r="1.4" fill="url(#svg-fl-core)" opacity="0.42" />`).join('\n    ')}
    <circle cx="${bg3d.cx + 1}" cy="${bg3d.cy + 1}" r="78" fill="none" stroke="${palette.frameInner}" stroke-width="0.9" opacity="0.32" />
    <circle cx="${bg3d.cx}" cy="${bg3d.cy}" r="78" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.48" />
    <circle cx="${bg3d.cx}" cy="${bg3d.cy}" r="62" fill="none" stroke="${palette.frameInner}" stroke-width="0.8" stroke-dasharray="3 4" opacity="0.35" />
    <circle cx="${bg3d.cx + 0.8}" cy="${bg3d.cy + 0.8}" r="46" fill="none" stroke="${palette.frameInner}" stroke-width="0.8" opacity="0.32" />
    <circle cx="${bg3d.cx}" cy="${bg3d.cy}" r="46" fill="none" stroke="#FFFFFF" stroke-width="0.8" opacity="0.48" />
    <ellipse cx="${centerX}" cy="96" rx="${Math.min(280, bannerHalf + 45)}" ry="34" fill="url(#svg-title-halo)" />
  </g>
  <g id="heritage-frame">
    <path d="${bg3d.miterTop}" fill="url(#svg-frame-top)" opacity="0.28" />
    <path d="${bg3d.miterLeft}" fill="url(#svg-frame-left)" opacity="0.26" />
    <path d="${bg3d.miterBottom}" fill="url(#svg-frame-bottom)" opacity="0.34" />
    <path d="${bg3d.miterRight}" fill="url(#svg-frame-right)" opacity="0.34" />
    <line x1="0" y1="0" x2="22" y2="22" stroke="${palette.frameOuter}" stroke-width="0.8" opacity="0.35" />
    <line x1="${width}" y1="0" x2="${width - 22}" y2="22" stroke="${palette.frameOuter}" stroke-width="0.8" opacity="0.35" />
    <line x1="0" y1="${height}" x2="22" y2="${height - 22}" stroke="${palette.frameOuter}" stroke-width="0.8" opacity="0.35" />
    <line x1="${width}" y1="${height}" x2="${width - 22}" y2="${height - 22}" stroke="${palette.frameOuter}" stroke-width="0.8" opacity="0.35" />
    <rect x="8" y="8" width="${width - 16}" height="${height - 16}" rx="4" fill="none" stroke="${palette.frameOuter}" stroke-width="2.8" />
    <rect x="15" y="15" width="${width - 30}" height="${height - 30}" rx="2" fill="none" stroke="${palette.accentGold}" stroke-width="1.15" opacity="0.75" />
    <rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="none" stroke="${palette.frameOuter}" stroke-width="1.1" opacity="0.55" />
    ${[19, width - 19]
      .map(
        (mx) => `<polygon points="${mx},${bg3d.midY - 8} ${mx + 5},${bg3d.midY} ${mx},${bg3d.midY + 8} ${mx - 5},${bg3d.midY}" fill="${palette.accent}" stroke="${palette.frameOuter}" stroke-width="0.9" />
    <polygon points="${mx},${bg3d.midY - 8} ${mx},${bg3d.midY} ${mx - 5},${bg3d.midY}" fill="#FFFFFF" opacity="0.35" />
    <circle cx="${mx}" cy="${bg3d.midY}" r="1.8" fill="url(#svg-fl-core)" />`
      )
      .join('\n    ')}
    ${cornersSvg}
  </g>
  <g id="header-crest">
    <g transform="${logoCrestTransform}">
      <path d="${BRAND_LOGO_PATH}" fill="${palette.accent}" fill-rule="evenodd" clip-rule="evenodd" />
    </g>
    <text x="${centerX}" y="104" text-anchor="middle" font-family="${escapeFontAttr(titleFont)}" font-size="${titlePx}" font-weight="700" fill="${palette.textPrimary}">${escapeXml(titleText)}</text>
    <path d="M ${centerX - bannerHalf} 124 C ${centerX - bannerHalf * 0.55} 118, ${centerX - 60} 129, ${centerX - 18} 124" fill="none" stroke="${palette.frameInner}" stroke-width="1.4" />
    <polygon points="${centerX},118 ${centerX + 8},124 ${centerX},130 ${centerX - 8},124" fill="${palette.accent}" stroke="${palette.frameOuter}" stroke-width="0.75" />
    <polygon points="${centerX},118 ${centerX},124 ${centerX - 8},124" fill="#FFFFFF" opacity="0.35" />
    <circle cx="${centerX - 24}" cy="124" r="2.4" fill="url(#svg-fl-core)" />
    <circle cx="${centerX + 24}" cy="124" r="2.4" fill="url(#svg-fl-core)" />
    <path d="M ${centerX + 18} 124 C ${centerX + 60} 129, ${centerX + bannerHalf * 0.55} 118, ${centerX + bannerHalf} 124" fill="none" stroke="${palette.frameInner}" stroke-width="1.4" />
  </g>
  <g id="connectors">
    ${connectorsSvg}
  </g>
  <g id="nodes">
    ${nodesSvg}
  </g>
  <g id="footer-ornament">
    <line x1="${centerX - 140}" y1="${footerY}" x2="${centerX - 16}" y2="${footerY}" stroke="${palette.frameInner}" stroke-width="1.1" />
    <polygon points="${centerX},${footerY - 5} ${centerX + 6},${footerY} ${centerX},${footerY + 5} ${centerX - 6},${footerY}" fill="${palette.accentGold}" stroke="${palette.accent}" stroke-width="0.9" />
    <line x1="${centerX + 16}" y1="${footerY}" x2="${centerX + 140}" y2="${footerY}" stroke="${palette.frameInner}" stroke-width="1.1" />
  </g>
</svg>`;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printVectorPdf(opts: {
  surname: string;
  surnameKruti: string;
  root: TreeNode;
  themeKey: ThemeKey;
  lang: LanguageMode;
  hindiStyle?: HindiStyle;
  enFont?: string;
  hiFont?: string;
  hideSensitive: boolean;
  printSize: PrintSize;
}) {
  const svg = generateStandaloneSvg(opts);
  const pageSizeCss =
    opts.printSize === 'A2-landscape'
      ? 'A2 landscape'
      : opts.printSize === 'A4-landscape'
      ? 'A4 landscape'
      : 'A3 landscape';

  const win = window.open('', '_blank', 'width=1200,height=820');
  if (!win) return false;

  const fontsCssHref = new URL('./fonts.css', window.location.href).href;

  win.document.open();
  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(opts.surname || 'XYZ')} Family Lineage — Vector Print</title>
  <link rel="stylesheet" href="${escapeXml(fontsCssHref)}" />
  <style>
    @page { size: ${pageSizeCss}; margin: 6mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; background: ${THEMES[opts.themeKey].bg}; display: flex; align-items: center; justify-content: center; }
    svg { width: 100%; height: auto; max-height: 100vh; display: block; }
    @media print {
      html, body { height: 100%; }
      svg { width: 100%; height: 100%; max-height: none; }
    }
  </style>
</head>
<body>
  ${svg}
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => window.print(), 150);
    });
  </script>
</body>
</html>`);
  win.document.close();
  return true;
}
