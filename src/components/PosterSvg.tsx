import React from 'react';
import {
  BRAND_LOGO_PATH,
  CARD_H,
  CARD_W,
  COUPLE_GAP,
  EN_META_PX,
  EN_NAME_PX,
  EN_PILL_PX,
  EN_SANS_STACK,
  EN_TITLE_PX,
  GEN_GAP,
  HI_META_PX,
  HI_NAME_PX,
  HI_PILL_PX,
  HI_TITLE_PX,
  PAD_TOP,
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
  resolveFontStack,
  resolveSvgFontFamily,
  wrapLabel,
  type LayoutResult,
} from '../layoutEngine';
import type { ChildGender, HindiStyle, LanguageMode, PersonInfo, ThemeKey, TreeNode } from '../types';

export interface PosterSvgProps {
  surname: string;
  surnameKruti: string;
  root: TreeNode;
  layout?: LayoutResult;
  themeKey: ThemeKey;
  lang: LanguageMode;
  hindiStyle?: HindiStyle;
  enFont?: string;
  hiFont?: string;
  hideSensitive: boolean;
  idPrefix?: 'tc' | 'svg';
  fontMode?: 'stack' | 'svgFamily';
  showEditorGuides?: boolean;
  selectedId?: string | null;
  shouldIgnoreClick?: () => boolean;
  onSelect?: (id: string) => void;
  onAddChild?: (parentId: string, gender?: ChildGender) => void;
  onAddSibling?: (targetId: string, gender: ChildGender) => void;
  onAddParent?: (targetId: string) => void;
  onAddSpouse?: (targetId: string) => void;
}

export const PosterSvg: React.FC<PosterSvgProps> = ({
  surname,
  surnameKruti,
  root,
  layout: providedLayout,
  themeKey,
  lang,
  hindiStyle = 'casual',
  enFont,
  hiFont,
  hideSensitive,
  idPrefix = 'tc',
  fontMode = 'stack',
  showEditorGuides = true,
  selectedId = null,
  shouldIgnoreClick,
  onSelect,
  onAddChild,
  onAddSibling,
  onAddParent,
  onAddSpouse,
}) => {
  const layout = providedLayout ?? computeTreeLayout(root);
  const { width, height, nodes, connectorGroups, maxDepth } = layout;
  const palette = THEMES[themeKey];

  const activeFontStack =
    fontMode === 'svgFamily'
      ? resolveSvgFontFamily(lang === 'hi' ? hiFont : enFont, lang)
      : resolveFontStack(lang === 'hi' ? hiFont : enFont, lang);
  const sansFont = fontMode === 'svgFamily' ? "'Segoe UI'" : EN_SANS_STACK;

  const titleText = getDisplayTitle(surname, surnameKruti, lang, hindiStyle);
  const titlePx = lang === 'hi' ? HI_TITLE_PX : EN_TITLE_PX;
  const centerX = width / 2;
  const bannerHalf = Math.min(340, width * 0.34);
  const logoCrestTransform = heritageLogoTransform(centerX, 22, 46);
  const bg3d = background3dData(width, height, centerX);
  const footerY = height - 42;

  const flowers = [
    cornerFlowerData(24, 24, 1, 1),
    cornerFlowerData(width - 24, 24, -1, 1),
    cornerFlowerData(24, height - 24, 1, -1),
    cornerFlowerData(width - 24, height - 24, -1, -1),
  ];

  const renderPlaque = (
    p: PersonInfo,
    x: number,
    y: number,
    depth: number,
    roleTag: string,
    isSelected: boolean,
    olderSibling?: PersonInfo,
    resolvedBirthOrder?: PersonInfo['birthOrder'],
    isSpouse = false
  ) => {
    const isDaughter = !isSpouse && p.gender === 'daughter';
    const fill = p.isUnknown
      ? isSpouse
        ? palette.spouseUnknownBg
        : isDaughter
        ? palette.daughterUnknownBg
        : palette.unknownBg
      : isSpouse
      ? `url(#${idPrefix}-spouse-face)`
      : isDaughter
      ? `url(#${idPrefix}-daughter-face)`
      : `url(#${idPrefix}-plaque-face)`;

    const rimStroke =
      showEditorGuides && isSelected
        ? isSpouse
          ? palette.spouseBorder
          : isDaughter
          ? palette.daughterBorder
          : palette.accent
        : p.isUnknown
        ? isSpouse
          ? palette.spouseBorder
          : isDaughter
          ? palette.daughterBorder
          : palette.unknownBorder
        : isSpouse
        ? `url(#${idPrefix}-spouse-rim)`
        : isDaughter
        ? `url(#${idPrefix}-daughter-rim)`
        : `url(#${idPrefix}-plaque-rim)`;

    const innerLineStroke = isSpouse
      ? palette.spouseInnerLine
      : isDaughter
      ? palette.daughterInnerLine
      : palette.cardInnerLine;
    const gemAccent = isSpouse
      ? palette.spouseAccent
      : isDaughter
      ? palette.daughterAccent
      : palette.accent;
    const dash = p.isUnknown ? '5 3.5' : undefined;
    const cx = x + CARD_W / 2;

    const dispName = getDisplayName(p, lang, hindiStyle);
    const namePx = lang === 'hi' ? HI_NAME_PX : EN_NAME_PX;
    const nameLines = wrapLabel(dispName, 21);

    const { dateLine, villageLine, villageIsKruti } = getDisplayMeta(
      p,
      lang,
      hideSensitive,
      hindiStyle
    );
    const hasMeta = Boolean(dateLine || villageLine);

    const nameYStart = hasMeta
      ? nameLines.length === 1
        ? y + 40
        : y + 31
      : nameLines.length === 1
      ? y + 60
      : y + 48;

    const lineStep = lang === 'hi' ? 21 : 18;
    const dividerY = nameLines.length === 1 ? y + 55 : y + 61;
    const dateY = villageLine ? y + CARD_H - 30 : y + CARD_H - 19;

    const outerPath = plaquePath(x, y, CARD_W, CARD_H, 10);
    const bevelPath = plaquePath(x + 1.5, y + 2.6, CARD_W, CARD_H, 10);
    const shadowDeep = plaquePath(x + 6, y + 8.5, CARD_W, CARD_H, 10);
    const shadowMid = plaquePath(x + 3.5, y + 5, CARD_W, CARD_H, 10);
    const shadowNear = plaquePath(x + 1.8, y + 2.6, CARD_W, CARD_H, 10);
    const innerPath = plaquePath(x + 6, y + 6, CARD_W - 12, CARD_H - 12, 7);
    const innerHiPath = plaquePath(x + 5, y + 5, CARD_W - 10, CARD_H - 10, 7.5);
    const glossPath = plaquePath(x + 2, y + 2, CARD_W - 4, CARD_H * 0.44, 8);

    const orderBadge = getBirthOrderBadge(
      resolvedBirthOrder !== undefined ? resolvedBirthOrder : p.birthOrder,
      lang,
      hindiStyle,
      olderSibling,
      p
    );

    return (
      <g>
        {showEditorGuides && isSelected && (
          <path
            d={plaquePath(x - 4.5, y - 4.5, CARD_W + 9, CARD_H + 9, 12)}
            fill="none"
            stroke={palette.accent}
            strokeWidth={1.8}
            opacity={0.42}
          />
        )}
        <path d={shadowDeep} fill={palette.frameOuter} opacity={0.075} />
        <path d={shadowMid} fill={palette.frameOuter} opacity={0.14} />
        <path d={shadowNear} fill={palette.cardShadow} opacity={0.88} />

        {!p.isUnknown && (
          <path
            d={bevelPath}
            fill={
              isSpouse
                ? `url(#${idPrefix}-spouse-edge)`
                : isDaughter
                ? `url(#${idPrefix}-daughter-edge)`
                : `url(#${idPrefix}-plaque-edge)`
            }
            stroke={
              isSpouse
                ? palette.spouseBorder
                : isDaughter
                ? palette.daughterBorder
                : palette.frameOuter
            }
            strokeWidth={0.8}
            opacity={0.82}
          />
        )}

        <path
          d={outerPath}
          fill={fill}
          stroke={rimStroke}
          strokeWidth={
            showEditorGuides && isSelected ? 2.6 : isSpouse || isDaughter ? 2.25 : 1.85
          }
          strokeDasharray={dash}
        />

        {!p.isUnknown && (
          <path
            d={glossPath}
            fill={`url(#${idPrefix}-plaque-gloss)`}
            opacity={isSpouse || isDaughter ? 0.55 : 0.75}
          />
        )}

        {!p.isUnknown && (
          <path
            d={innerHiPath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.25}
            opacity={0.95}
          />
        )}
        <path
          d={innerPath}
          fill="none"
          stroke={innerLineStroke}
          strokeWidth={1.0}
          strokeDasharray={dash}
        />

        {!p.isUnknown &&
          [
            [x + 15, y + 15],
            [x + CARD_W - 15, y + 15],
            [x + 15, y + CARD_H - 15],
            [x + CARD_W - 15, y + CARD_H - 15],
          ].map(([sx, sy], si) => (
            <g key={`stud-${si}`}>
              <circle cx={sx + 0.8} cy={sy + 1.0} r={2.8} fill={palette.frameOuter} opacity={0.22} />
              <circle
                cx={sx}
                cy={sy}
                r={2.8}
                fill={
                  isSpouse
                    ? palette.spouseBg
                    : isDaughter
                    ? palette.daughterBg
                    : palette.bgTint
                }
                stroke={innerLineStroke}
                strokeWidth={0.6}
              />
              <circle
                cx={sx}
                cy={sy}
                r={2.0}
                fill={`url(#${idPrefix}-fl-core)`}
                stroke={palette.frameOuter}
                strokeWidth={0.45}
              />
              <circle cx={sx - 0.6} cy={sy - 0.6} r={0.55} fill="#FFFFFF" opacity={0.9} />
            </g>
          ))}

        {orderBadge ? (
          <g>
            <rect
              x={cx - orderBadge.pillW / 2 + 1}
              y={y - 6.5}
              width={orderBadge.pillW}
              height={16}
              rx={8}
              fill={palette.frameOuter}
              opacity={0.18}
            />
            <rect
              x={cx - orderBadge.pillW / 2}
              y={y - 8}
              width={orderBadge.pillW}
              height={16}
              rx={8}
              fill={`url(#${idPrefix}-pill-face)`}
              stroke={isDaughter ? palette.daughterBorder : palette.accent}
              strokeWidth={1.15}
            />
            <line
              x1={cx - orderBadge.pillW / 2 + 8}
              y1={y - 6.8}
              x2={cx + orderBadge.pillW / 2 - 8}
              y2={y - 6.8}
              stroke="#FFFFFF"
              strokeWidth={0.9}
              opacity={0.85}
            />
            <text
              x={cx}
              y={y + 3.5}
              textAnchor="middle"
              fontFamily={orderBadge.isKruti ? activeFontStack : sansFont}
              fontSize={orderBadge.isKruti ? HI_PILL_PX : EN_PILL_PX}
              fontWeight={700}
              letterSpacing={orderBadge.isKruti ? undefined : 0.5}
              fill={isDaughter ? palette.daughterAccent : palette.accent}
            >
              {orderBadge.label}
            </text>
          </g>
        ) : !p.isUnknown ? (
          <g>
            <polygon
              points={`${cx},${y - 4.5} ${cx + 5.5},${y} ${cx},${y + 4.5} ${cx - 5.5},${y}`}
              fill={gemAccent}
              stroke={palette.frameOuter}
              strokeWidth={0.6}
            />
            <polygon
              points={`${cx},${y - 4.5} ${cx},${y} ${cx - 5.5},${y}`}
              fill="#FFFFFF"
              opacity={0.35}
            />
          </g>
        ) : null}

        {showEditorGuides && (
          <text
            x={x + 19}
            y={y + 16}
            fontFamily="Segoe UI, Arial, sans-serif"
            fontSize={7.5}
            fontWeight={700}
            letterSpacing={0.5}
            fill={
              isSpouse
                ? palette.spouseAccent
                : isDaughter
                ? palette.daughterAccent
                : palette.textMuted
            }
            opacity={isSpouse || isDaughter ? 0.92 : 0.75}
          >
            G{depth + 1} · {isDaughter ? 'DAUGHTER' : roleTag}
          </text>
        )}

        {nameLines.map((ln, idx) => (
          <text
            key={idx}
            x={cx}
            y={nameYStart + idx * lineStep}
            textAnchor="middle"
            fontFamily={activeFontStack}
            fontSize={namePx}
            fontWeight={700}
            fill={p.isUnknown ? palette.textMuted : palette.textPrimary}
          >
            {ln}
          </text>
        ))}

        {hasMeta && (
          <g>
            <line
              x1={cx - 48}
              y1={dividerY}
              x2={cx - 5}
              y2={dividerY}
              stroke={palette.cardInnerLine}
              strokeWidth={1.1}
            />
            <polygon
              points={`${cx},${dividerY - 3} ${cx + 3},${dividerY} ${cx},${dividerY + 3} ${cx - 3},${dividerY}`}
              fill={palette.accentGold}
            />
            <line
              x1={cx + 5}
              y1={dividerY}
              x2={cx + 48}
              y2={dividerY}
              stroke={palette.cardInnerLine}
              strokeWidth={1.1}
            />
          </g>
        )}

        {dateLine && (
          <text
            x={cx}
            y={dateY}
            textAnchor="middle"
            fontFamily={sansFont}
            fontSize={EN_META_PX}
            fill={palette.textMuted}
          >
            {dateLine.length > 29 ? `${dateLine.slice(0, 28)}…` : dateLine}
          </text>
        )}

        {villageLine && (
          <text
            x={cx}
            y={y + CARD_H - 14}
            textAnchor="middle"
            fontFamily={villageIsKruti ? activeFontStack : sansFont}
            fontSize={villageIsKruti ? HI_META_PX : EN_META_PX}
            fill={palette.textMuted}
          >
            {villageLine.length > 29 ? `${villageLine.slice(0, 28)}…` : villageLine}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={fontMode === 'svgFamily' ? `${width}px` : width}
      height={fontMode === 'svgFamily' ? `${height}px` : height}
      viewBox={`0 0 ${width} ${height}`}
      style={fontMode === 'stack' ? { display: 'block' } : undefined}
    >
      <defs>
        {flowers.map((fl, idx) => (
          <radialGradient
            key={`og-${idx}`}
            id={`${idPrefix}-fl-outer-${idx}`}
            gradientUnits="userSpaceOnUse"
            cx={fl.fx}
            cy={fl.fy}
            r={21}
            fx={fl.fx - 3.5}
            fy={fl.fy - 3.5}
          >
            <stop offset="0%" stopColor={palette.frameOuter} />
            <stop offset="32%" stopColor={palette.accent} />
            <stop offset="72%" stopColor={palette.accentSoft} />
            <stop offset="100%" stopColor="#ffffff" />
          </radialGradient>
        ))}
        {flowers.map((fl, idx) => (
          <radialGradient
            key={`mg-${idx}`}
            id={`${idPrefix}-fl-mid-${idx}`}
            gradientUnits="userSpaceOnUse"
            cx={fl.fx}
            cy={fl.fy}
            r={15}
            fx={fl.fx - 2.5}
            fy={fl.fy - 2.5}
          >
            <stop offset="0%" stopColor={palette.frameOuter} />
            <stop offset="40%" stopColor={palette.cardBorder} />
            <stop offset="82%" stopColor={palette.accentSoft} />
            <stop offset="100%" stopColor={palette.cardBg} />
          </radialGradient>
        ))}
        {flowers.map((fl, idx) => (
          <radialGradient
            key={`ig-${idx}`}
            id={`${idPrefix}-fl-inner-${idx}`}
            gradientUnits="userSpaceOnUse"
            cx={fl.fx}
            cy={fl.fy}
            r={9.5}
            fx={fl.fx - 2}
            fy={fl.fy - 2}
          >
            <stop offset="0%" stopColor={palette.accentGold} />
            <stop offset="55%" stopColor={palette.cardBg} />
            <stop offset="100%" stopColor="#ffffff" />
          </radialGradient>
        ))}
        <radialGradient id={`${idPrefix}-fl-core`} cx="34%" cy="30%" r="68%" fx="30%" fy="26%">
          <stop offset="0%" stopColor="#FFFDF0" />
          <stop offset="38%" stopColor={palette.accentGold} />
          <stop offset="82%" stopColor={palette.frameOuter} />
          <stop offset="100%" stopColor={palette.frameOuter} />
        </radialGradient>

        <linearGradient id={`${idPrefix}-plaque-face`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor={palette.bandOdd} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-spouse-face`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.spouseBg} />
          <stop offset="68%" stopColor={palette.spouseBg} />
          <stop offset="100%" stopColor={palette.spouseBgEnd} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-plaque-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.frameInner} />
          <stop offset="100%" stopColor={palette.frameOuter} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-spouse-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.spouseInnerLine} />
          <stop offset="100%" stopColor={palette.spouseBorder} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-plaque-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.frameInner} />
          <stop offset="50%" stopColor={palette.cardBorder} />
          <stop offset="100%" stopColor={palette.frameOuter} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-spouse-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.spouseInnerLine} />
          <stop offset="50%" stopColor={palette.spouseBorder} />
          <stop offset="100%" stopColor={palette.spouseAccent} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-daughter-face`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.daughterBg} />
          <stop offset="68%" stopColor={palette.daughterBg} />
          <stop offset="100%" stopColor={palette.daughterBgEnd} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-daughter-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.daughterInnerLine} />
          <stop offset="100%" stopColor={palette.daughterBorder} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-daughter-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.daughterInnerLine} />
          <stop offset="50%" stopColor={palette.daughterBorder} />
          <stop offset="100%" stopColor={palette.daughterAccent} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-plaque-gloss`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-pill-face`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor={palette.accentSoft} />
          <stop offset="100%" stopColor={palette.bgTint} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-frame-top`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.frameOuter} />
          <stop offset="55%" stopColor={palette.frameInner} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-frame-left`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.frameOuter} />
          <stop offset="55%" stopColor={palette.frameInner} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-frame-bottom`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.bgTint} />
          <stop offset="50%" stopColor={palette.frameInner} />
          <stop offset="100%" stopColor={palette.frameOuter} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-frame-right`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.bgTint} />
          <stop offset="50%" stopColor={palette.frameInner} />
          <stop offset="100%" stopColor={palette.frameOuter} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-mat-top`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.frameOuter} stopOpacity={0.28} />
          <stop offset="45%" stopColor={palette.frameOuter} stopOpacity={0.09} />
          <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-mat-left`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.frameOuter} stopOpacity={0.28} />
          <stop offset="45%" stopColor={palette.frameOuter} stopOpacity={0.09} />
          <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${idPrefix}-bg-ambient`} cx="50%" cy="38%" r="74%" fx="44%" fy="20%">
          <stop offset="0%" stopColor={palette.bg} />
          <stop offset="58%" stopColor={palette.bgTint} />
          <stop offset="100%" stopColor={palette.cardShadow} />
        </radialGradient>
        <linearGradient id={`${idPrefix}-bg-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
          <stop offset="48%" stopColor={palette.bg} stopOpacity={0} />
          <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0.14} />
        </linearGradient>
        <radialGradient
          id={`${idPrefix}-bg-rosette`}
          gradientUnits="userSpaceOnUse"
          cx={bg3d.cx}
          cy={bg3d.cy}
          r={80}
          fx={bg3d.cx - 10}
          fy={bg3d.cy - 10}
        >
          <stop offset="0%" stopColor={palette.bg} stopOpacity={0.85} />
          <stop offset="50%" stopColor={palette.bgTint} stopOpacity={0.45} />
          <stop offset="88%" stopColor={palette.bgTint} stopOpacity={0.18} />
          <stop offset="100%" stopColor={palette.bg} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${idPrefix}-inner-clip`}>
          <rect x={22} y={22} width={width - 44} height={height - 44} />
        </clipPath>
        <linearGradient id={`${idPrefix}-bg-ribbon`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.bgTint} stopOpacity={0.42} />
          <stop offset="45%" stopColor={palette.bg} stopOpacity={0.22} />
          <stop offset="100%" stopColor={palette.bgTint} stopOpacity={0.12} />
        </linearGradient>
        <radialGradient id={`${idPrefix}-title-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${idPrefix}-tile-puff`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.28} />
          <stop offset="70%" stopColor={palette.bgTint} stopOpacity={0.16} />
          <stop offset="100%" stopColor={palette.cardInnerLine} stopOpacity={0.24} />
        </radialGradient>
        <pattern id={`${idPrefix}-bg-damask`} width={48} height={48} patternUnits="userSpaceOnUse">
          <path
            d="M 24 2 L 46 24 L 24 46 L 2 24 Z"
            fill={`url(#${idPrefix}-tile-puff)`}
            stroke={palette.frameInner}
            strokeWidth={0.75}
            opacity={0.24}
          />
          <path
            d="M 24 3.4 L 44.6 24 L 24 44.6 L 3.4 24 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={0.75}
            opacity={0.34}
          />
          <path
            d="M 24 12 L 36 24 L 24 36 L 12 24 Z"
            fill={palette.bgTint}
            fillOpacity={0.12}
            stroke={palette.frameInner}
            strokeWidth={0.45}
            opacity={0.22}
          />
          <circle cx={24.5} cy={24.5} r={2.0} fill={palette.frameInner} opacity={0.22} />
          <circle cx={23.6} cy={23.6} r={1.1} fill="#FFFFFF" opacity={0.36} />
        </pattern>
      </defs>

      <g id="background" clipPath={`url(#${idPrefix}-inner-clip)`}>
        <rect x={0} y={0} width={width} height={height} fill={`url(#${idPrefix}-bg-ambient)`} />
        <rect x={22} y={22} width={width - 44} height={height - 44} fill={`url(#${idPrefix}-bg-damask)`} />
        <rect x={0} y={0} width={width} height={height} fill={`url(#${idPrefix}-bg-sheen)`} />
        <path d={bg3d.archOuter} fill="none" stroke={palette.frameOuter} strokeWidth={4} opacity={0.035} />
        <path d={bg3d.archOuter} fill="none" stroke="#FFFFFF" strokeWidth={1.1} opacity={0.34} />
        <path d={bg3d.archInner} fill="none" stroke={palette.frameInner} strokeWidth={0.8} opacity={0.28} />
        <rect x={22} y={22} width={width - 44} height={24} fill={`url(#${idPrefix}-mat-top)`} />
        <rect x={22} y={22} width={24} height={height - 44} fill={`url(#${idPrefix}-mat-left)`} />
        <line x1={23} y1={height - 23} x2={width - 23} y2={height - 23} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55} />
        <line x1={width - 23} y1={23} x2={width - 23} y2={height - 23} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55} />
        <path d={bg3d.upperBand} fill={`url(#${idPrefix}-bg-ribbon)`} opacity={0.42} />
        <path d={bg3d.lowerBand} fill={`url(#${idPrefix}-bg-ribbon)`} opacity={0.38} />
        <circle cx={bg3d.cx + 1} cy={bg3d.cy + 1.5} r={78} fill={palette.frameOuter} opacity={0.035} />
        <circle cx={bg3d.cx} cy={bg3d.cy} r={80} fill={`url(#${idPrefix}-bg-rosette)`} />
        <g opacity={0.36}>
          {bg3d.rosettePetals.map((rp, i) => (
            <g key={`rp-${i}`}>
              <path d={rp.shadeHalf} fill={palette.bgTint} fillOpacity={0.55} />
              <path d={rp.litHalf} fill="#FFFFFF" fillOpacity={0.52} />
              <path d={rp.outline} fill="none" stroke={palette.cardInnerLine} strokeWidth={0.65} opacity={0.55} />
            </g>
          ))}
        </g>
        {bg3d.rosetteDots.map((rd, di) => (
          <circle
            key={`rd-${di}`}
            cx={rd.x}
            cy={rd.y}
            r={1.4}
            fill={`url(#${idPrefix}-fl-core)`}
            opacity={0.42}
          />
        ))}
        <circle cx={bg3d.cx + 1} cy={bg3d.cy + 1} r={78} fill="none" stroke={palette.frameInner} strokeWidth={0.9} opacity={0.32} />
        <circle cx={bg3d.cx} cy={bg3d.cy} r={78} fill="none" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.48} />
        <circle cx={bg3d.cx} cy={bg3d.cy} r={62} fill="none" stroke={palette.frameInner} strokeWidth={0.8} strokeDasharray="3 4" opacity={0.35} />
        <circle cx={bg3d.cx + 0.8} cy={bg3d.cy + 0.8} r={46} fill="none" stroke={palette.frameInner} strokeWidth={0.8} opacity={0.32} />
        <circle cx={bg3d.cx} cy={bg3d.cy} r={46} fill="none" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.48} />
        <ellipse cx={centerX} cy={96} rx={Math.min(280, bannerHalf + 45)} ry={34} fill={`url(#${idPrefix}-title-halo)`} />
      </g>

      {showEditorGuides &&
        Array.from({ length: maxDepth + 1 }, (_, d) => {
          const by = PAD_TOP + d * (CARD_H + GEN_GAP);
          return (
            <g key={d} opacity={0.85}>
              <rect
                x={32}
                y={by + CARD_H / 2 - 12}
                width={34}
                height={24}
                rx={12}
                fill={palette.cardBg}
                stroke={palette.frameInner}
                strokeWidth={1}
              />
              <text
                x={49}
                y={by + CARD_H / 2 + 3.5}
                textAnchor="middle"
                fontFamily="Segoe UI, Arial, sans-serif"
                fontSize={9}
                fontWeight={700}
                fill={palette.accent}
              >
                G{d + 1}
              </text>
            </g>
          );
        })}

      <g id="heritage-frame">
        <path d={bg3d.miterTop} fill={`url(#${idPrefix}-frame-top)`} opacity={0.28} />
        <path d={bg3d.miterLeft} fill={`url(#${idPrefix}-frame-left)`} opacity={0.26} />
        <path d={bg3d.miterBottom} fill={`url(#${idPrefix}-frame-bottom)`} opacity={0.34} />
        <path d={bg3d.miterRight} fill={`url(#${idPrefix}-frame-right)`} opacity={0.34} />
        <line x1={0} y1={0} x2={22} y2={22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
        <line x1={width} y1={0} x2={width - 22} y2={22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
        <line x1={0} y1={height} x2={22} y2={height - 22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
        <line x1={width} y1={height} x2={width - 22} y2={height - 22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
        <rect x={8} y={8} width={width - 16} height={height - 16} rx={4} fill="none" stroke={palette.frameOuter} strokeWidth={2.8} />
        <rect x={15} y={15} width={width - 30} height={height - 30} rx={2} fill="none" stroke={palette.accentGold} strokeWidth={1.15} opacity={0.75} />
        <rect x={22} y={22} width={width - 44} height={height - 44} fill="none" stroke={palette.frameOuter} strokeWidth={1.1} opacity={0.55} />
        {[19, width - 19].map((mx, mi) => (
          <g key={`mc-${mi}`}>
            <polygon
              points={`${mx},${bg3d.midY - 8} ${mx + 5},${bg3d.midY} ${mx},${bg3d.midY + 8} ${mx - 5},${bg3d.midY}`}
              fill={palette.accent}
              stroke={palette.frameOuter}
              strokeWidth={0.9}
            />
            <polygon
              points={`${mx},${bg3d.midY - 8} ${mx},${bg3d.midY} ${mx - 5},${bg3d.midY}`}
              fill="#FFFFFF"
              opacity={0.35}
            />
            <circle cx={mx} cy={bg3d.midY} r={1.8} fill={`url(#${idPrefix}-fl-core)`} />
          </g>
        ))}
        {flowers.map((fl, idx) => (
          <g key={idx}>
            <path d={fl.vineH} fill="none" stroke={palette.frameOuter} strokeWidth={2.0} strokeLinecap="round" opacity={0.45} />
            <path d={fl.vineH} fill="none" stroke={palette.frameInner} strokeWidth={1.1} strokeLinecap="round" />
            <path d={fl.vineV} fill="none" stroke={palette.frameOuter} strokeWidth={2.0} strokeLinecap="round" opacity={0.45} />
            <path d={fl.vineV} fill="none" stroke={palette.frameInner} strokeWidth={1.1} strokeLinecap="round" />
            {fl.leaves.map((lf, li) => (
              <g key={li}>
                <path d={lf.shadeHalf} fill={palette.frameInner} />
                <path d={lf.litHalf} fill={palette.accentSoft} />
                <path d={lf.outline} fill="none" stroke={palette.frameOuter} strokeWidth={0.85} opacity={0.8} />
                <path d={lf.vein} fill="none" stroke={palette.cardBg} strokeWidth={0.7} opacity={0.85} />
              </g>
            ))}
            {fl.buds.map((bd, bi) => (
              <g key={bi}>
                <circle cx={bd.x + 1} cy={bd.y + 1.2} r={2.6} fill={palette.frameOuter} opacity={0.2} />
                <circle cx={bd.x} cy={bd.y} r={2.5} fill={`url(#${idPrefix}-fl-core)`} stroke={palette.frameOuter} strokeWidth={0.7} />
              </g>
            ))}
            {fl.shadowPetals.map((sp, i) => (
              <path key={`sp-${i}`} d={sp} fill={palette.frameOuter} opacity={0.14} />
            ))}
            {fl.outerPetals.map((op, i) => (
              <g key={`op-${i}`}>
                <path d={op.path} fill={`url(#${idPrefix}-fl-outer-${idx})`} stroke={palette.frameOuter} strokeWidth={0.85} />
                <path d={op.vein} fill="none" stroke={palette.cardBg} strokeWidth={0.65} opacity={0.55} />
              </g>
            ))}
            {fl.midPetals.map((mp, i) => (
              <g key={`mp-${i}`}>
                <path d={mp.path} fill={`url(#${idPrefix}-fl-mid-${idx})`} stroke={palette.frameOuter} strokeWidth={0.75} />
                <path d={mp.vein} fill="none" stroke="#ffffff" strokeWidth={0.55} opacity={0.6} />
              </g>
            ))}
            {fl.innerPetals.map((ip, i) => (
              <path key={`ip-${i}`} d={ip.path} fill={`url(#${idPrefix}-fl-inner-${idx})`} stroke={palette.accentGold} strokeWidth={0.7} />
            ))}
            {fl.stamens.map((st, si) => (
              <circle key={`st-${si}`} cx={st.x} cy={st.y} r={1.15} fill={palette.accentGold} stroke={palette.frameOuter} strokeWidth={0.35} />
            ))}
            <circle cx={fl.fx + 0.9} cy={fl.fy + 1.2} r={5.0} fill={palette.frameOuter} opacity={0.28} />
            <circle cx={fl.fx} cy={fl.fy} r={4.8} fill={`url(#${idPrefix}-fl-core)`} stroke={palette.frameOuter} strokeWidth={0.9} />
            <circle cx={fl.fx - 1.5} cy={fl.fy - 1.5} r={1.3} fill="#ffffff" opacity={0.85} />
          </g>
        ))}
      </g>

      <g id="header-crest">
        <g transform={logoCrestTransform}>
          <path d={BRAND_LOGO_PATH} fill={palette.accent} fillRule="evenodd" clipRule="evenodd" />
        </g>
        <text
          x={centerX}
          y={104}
          textAnchor="middle"
          fontFamily={activeFontStack}
          fontSize={titlePx}
          fontWeight={700}
          fill={palette.textPrimary}
        >
          {titleText}
        </text>
        <path
          d={`M ${centerX - bannerHalf} 124 C ${centerX - bannerHalf * 0.55} 118, ${centerX - 60} 129, ${centerX - 18} 124`}
          fill="none"
          stroke={palette.frameInner}
          strokeWidth={1.4}
        />
        <polygon
          points={`${centerX},118 ${centerX + 8},124 ${centerX},130 ${centerX - 8},124`}
          fill={palette.accent}
          stroke={palette.frameOuter}
          strokeWidth={0.75}
        />
        <polygon
          points={`${centerX},118 ${centerX},124 ${centerX - 8},124`}
          fill="#FFFFFF"
          opacity={0.35}
        />
        <circle cx={centerX - 24} cy={124} r={2.4} fill={`url(#${idPrefix}-fl-core)`} />
        <circle cx={centerX + 24} cy={124} r={2.4} fill={`url(#${idPrefix}-fl-core)`} />
        <path
          d={`M ${centerX + 18} 124 C ${centerX + 60} 129, ${centerX + bannerHalf * 0.55} 118, ${centerX + bannerHalf} 124`}
          fill="none"
          stroke={palette.frameInner}
          strokeWidth={1.4}
        />
      </g>

      <g id="connectors">
        {connectorGroups.map((grp) => {
          const jBadge = grp.busPath
            ? getJunctionCountBadge(grp.childCount, lang, hindiStyle, grp.sonCount, grp.daughterCount)
            : null;
          return (
            <g key={grp.id}>
              <path d={grp.stemPath} fill="none" stroke={palette.connectorHalo} strokeWidth={6} strokeLinecap="round" />
              <path d={grp.stemPath} fill="none" stroke={palette.connector} strokeWidth={2.6} strokeLinecap="round" />
              {grp.busPath && (
                <>
                  <path d={grp.busPath} fill="none" stroke={palette.connectorHalo} strokeWidth={6} strokeLinecap="round" />
                  <path d={grp.busPath} fill="none" stroke={palette.connector} strokeWidth={2.5} strokeLinecap="round" />
                </>
              )}
              {grp.dropPaths.map((dp, idx) => (
                <g key={idx}>
                  <path d={dp} fill="none" stroke={palette.connectorHalo} strokeWidth={6} strokeLinecap="round" />
                  <path d={dp} fill="none" stroke={palette.connector} strokeWidth={2.5} strokeLinecap="round" />
                </g>
              ))}
              <circle cx={grp.startX} cy={grp.startY} r={4} fill={palette.cardBg} stroke={palette.connector} strokeWidth={1.7} />
              {jBadge && (
                <g>
                  <rect
                    x={grp.junctionX - jBadge.pillW / 2 + 1}
                    y={grp.junctionY - 8.5}
                    width={jBadge.pillW}
                    height={20}
                    rx={10}
                    fill={palette.frameOuter}
                    opacity={0.18}
                  />
                  <rect
                    x={grp.junctionX - jBadge.pillW / 2}
                    y={grp.junctionY - 10}
                    width={jBadge.pillW}
                    height={20}
                    rx={10}
                    fill={`url(#${idPrefix}-pill-face)`}
                    stroke={palette.connector}
                    strokeWidth={1.45}
                  />
                  <line
                    x1={grp.junctionX - jBadge.pillW / 2 + 9}
                    y1={grp.junctionY - 8.6}
                    x2={grp.junctionX + jBadge.pillW / 2 - 9}
                    y2={grp.junctionY - 8.6}
                    stroke="#FFFFFF"
                    strokeWidth={0.95}
                    opacity={0.85}
                  />
                  <text
                    x={grp.junctionX}
                    y={grp.junctionY + 4}
                    textAnchor="middle"
                    fontFamily={jBadge.isKruti ? activeFontStack : sansFont}
                    fontSize={jBadge.isKruti ? HI_PILL_PX : EN_PILL_PX}
                    fontWeight={700}
                    letterSpacing={jBadge.isKruti ? undefined : 0.4}
                    fill={palette.textPrimary}
                  >
                    {jBadge.label}
                  </text>
                </g>
              )}
              {grp.drops.map((d, idx) => (
                <polygon
                  key={idx}
                  points={`${d.x},${d.y - 4.5} ${d.x + 4.5},${d.y} ${d.x},${d.y + 4.5} ${d.x - 4.5},${d.y}`}
                  fill={palette.accentGold}
                  stroke={palette.frameOuter}
                  strokeWidth={1.1}
                />
              ))}
            </g>
          );
        })}
      </g>

      <g id="nodes">
        {nodes.map((pn) => {
          const isSelected = showEditorGuides && pn.node.id === selectedId;
          const midX = pn.spouseX !== undefined ? (pn.primaryX + CARD_W + pn.spouseX) / 2 : 0;
          const midY = pn.y + CARD_H / 2;

          return (
            <g
              key={pn.node.id}
              id={fontMode === 'svgFamily' ? `node-${pn.node.id}` : undefined}
              style={onSelect ? { cursor: 'pointer' } : undefined}
              onClick={
                onSelect
                  ? (e) => {
                      e.stopPropagation();
                      if (!shouldIgnoreClick?.()) onSelect(pn.node.id);
                    }
                  : undefined
              }
            >
              {pn.node.spouse && pn.spouseX !== undefined && (
                <g>
                  <rect
                    x={pn.primaryX - 10}
                    y={pn.y - 11}
                    width={CARD_W * 2 + COUPLE_GAP + 20}
                    height={CARD_H + 26}
                    rx={18}
                    fill={palette.frameOuter}
                    opacity={0.09}
                  />
                  <rect
                    x={pn.primaryX - 12}
                    y={pn.y - 14}
                    width={CARD_W * 2 + COUPLE_GAP + 24}
                    height={CARD_H + 28}
                    rx={18}
                    fill={palette.couplePlateFill}
                    fillOpacity={0.78}
                    stroke={isSelected ? palette.accent : palette.couplePlateStroke}
                    strokeWidth={isSelected ? 2.2 : 1.75}
                    strokeOpacity={isSelected ? 0.95 : 0.72}
                  />
                </g>
              )}

              {renderPlaque(
                pn.node.primary,
                pn.primaryX,
                pn.y,
                pn.depth,
                'LINEAGE',
                isSelected,
                pn.olderSibling,
                pn.resolvedBirthOrder,
                false
              )}

              {pn.node.spouse && pn.spouseX !== undefined && (
                <>
                  <line
                    x1={pn.primaryX + CARD_W}
                    y1={midY - 2.6}
                    x2={pn.spouseX}
                    y2={midY - 2.6}
                    stroke={palette.accent}
                    strokeWidth={2.4}
                  />
                  <line
                    x1={pn.primaryX + CARD_W}
                    y1={midY + 2.6}
                    x2={pn.spouseX}
                    y2={midY + 2.6}
                    stroke={palette.spouseBorder}
                    strokeWidth={2.4}
                  />
                  <circle cx={midX - 5} cy={midY + 1.8} r={10.5} fill={palette.frameOuter} opacity={0.2} />
                  <circle cx={midX + 6} cy={midY + 1.8} r={10.5} fill={palette.frameOuter} opacity={0.2} />
                  <circle cx={midX - 5.5} cy={midY} r={10.5} fill="#FFFFFF" stroke={palette.accent} strokeWidth={2.2} />
                  <circle
                    cx={midX + 5.5}
                    cy={midY}
                    r={10.5}
                    fill={palette.spouseBg}
                    fillOpacity={0.85}
                    stroke={palette.spouseBorder}
                    strokeWidth={2.2}
                  />
                  <circle cx={midX} cy={midY} r={3.4} fill={`url(#${idPrefix}-fl-core)`} stroke={palette.frameOuter} strokeWidth={0.7} />
                  {renderPlaque(
                    pn.node.spouse,
                    pn.spouseX,
                    pn.y,
                    pn.depth,
                    'SPOUSE',
                    isSelected,
                    undefined,
                    undefined,
                    true
                  )}
                </>
              )}

              {isSelected && onAddParent && onAddChild && onAddSpouse && (() => {
                const buttons: Array<{
                  key: string;
                  label: string;
                  w: number;
                  fill: string;
                  stroke: string;
                  textFill: string;
                  onClick: () => void;
                }> = [
                  {
                    key: 'parent',
                    label: '+ Parent',
                    w: 58,
                    fill: '#ffffff',
                    stroke: '#0284c7',
                    textFill: '#0369a1',
                    onClick: () => onAddParent(pn.node.id),
                  },
                ];
                if (onAddSibling) {
                  buttons.push(
                    {
                      key: 'brother',
                      label: '+ Brother',
                      w: 62,
                      fill: '#f0fdfa',
                      stroke: '#0f766e',
                      textFill: '#0f766e',
                      onClick: () => onAddSibling(pn.node.id, 'son'),
                    },
                    {
                      key: 'sister',
                      label: '+ Sister',
                      w: 54,
                      fill: '#fdf2f8',
                      stroke: '#9d174d',
                      textFill: '#9d174d',
                      onClick: () => onAddSibling(pn.node.id, 'daughter'),
                    }
                  );
                }
                buttons.push(
                  {
                    key: 'son',
                    label: '+ Son',
                    w: 48,
                    fill: '#0f766e',
                    stroke: '#0f766e',
                    textFill: '#ffffff',
                    onClick: () => onAddChild(pn.node.id, 'son'),
                  },
                  {
                    key: 'daughter',
                    label: '+ Daughter',
                    w: 68,
                    fill: '#9d174d',
                    stroke: '#9d174d',
                    textFill: '#ffffff',
                    onClick: () => onAddChild(pn.node.id, 'daughter'),
                  }
                );
                if (!pn.node.spouse) {
                  buttons.push({
                    key: 'spouse',
                    label: '+ Spouse',
                    w: 62,
                    fill: '#ffffff',
                    stroke: '#d97706',
                    textFill: '#b45309',
                    onClick: () => onAddSpouse(pn.node.id),
                  });
                }

                const gap = 4;
                const barW = buttons.reduce((acc, b) => acc + b.w, 0) + gap * (buttons.length - 1);
                const barX = Math.max(26, Math.min(width - barW - 26, pn.x + pn.unitWidth / 2 - barW / 2));
                let curX = 0;

                return (
                  <g transform={`translate(${barX}, ${pn.y - 34})`}>
                    {buttons.map((b) => {
                      const bx = curX;
                      curX += b.w + gap;
                      return (
                        <g
                          key={b.key}
                          style={{ cursor: 'pointer' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            b.onClick();
                          }}
                        >
                          <rect x={bx} y={0} width={b.w} height={22} rx={6} fill={b.fill} stroke={b.stroke} strokeWidth={1.2} />
                          <text x={bx + b.w / 2} y={14.5} textAnchor="middle" fontSize={9.2} fontWeight={700} fill={b.textFill}>
                            {b.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}
            </g>
          );
        })}
      </g>

      <g id="footer-ornament">
        <line x1={centerX - 140} y1={footerY} x2={centerX - 16} y2={footerY} stroke={palette.frameInner} strokeWidth={1.1} />
        <polygon
          points={`${centerX},${footerY - 5} ${centerX + 6},${footerY} ${centerX},${footerY + 5} ${centerX - 6},${footerY}`}
          fill={palette.accentGold}
          stroke={palette.accent}
          strokeWidth={0.9}
        />
        <line x1={centerX + 16} y1={footerY} x2={centerX + 140} y2={footerY} stroke={palette.frameInner} strokeWidth={1.1} />
      </g>
    </svg>
  );
};
