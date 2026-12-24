import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, PencilLine, Plus, RotateCcw } from 'lucide-react';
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
  wrapLabel,
} from '../layoutEngine';
import type { ChildGender, HindiStyle, LanguageMode, LineageKey, PersonInfo, ThemeKey, TreeNode } from '../types';

interface TreeCanvasProps {
  surname: string;
  surnameKruti: string;
  lineage: LineageKey;
  root: TreeNode;
  themeKey: ThemeKey;
  lang: LanguageMode;
  hindiStyle?: HindiStyle;
  enFont?: string;
  hiFont?: string;
  hideSensitive: boolean;
  isMobile?: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onOpenInspector?: () => void;
  onAddChild: (parentId: string, gender?: ChildGender) => void;
  onAddParent: (targetId: string) => void;
  onAddSpouse: (targetId: string) => void;
}

export const TreeCanvas: React.FC<TreeCanvasProps> = ({
  surname,
  surnameKruti,
  lineage,
  root,
  themeKey,
  lang,
  hindiStyle = 'casual',
  enFont,
  hiFont,
  hideSensitive,
  isMobile = false,
  selectedId,
  onSelect,
  onOpenInspector,
  onAddChild,
  onAddParent,
  onAddSpouse,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layout = useMemo(() => computeTreeLayout(root), [root]);
  const palette = THEMES[themeKey];

  const [zoom, setZoom] = useState(0.92);
  const [pan, setPan] = useState({ x: 32, y: 24 });
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; px: number; py: number; moved: boolean }>({
    active: false,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
    moved: false,
  });
  const pinchRef = useRef<{ active: boolean; dist: number; z: number; px: number; py: number; mx: number; my: number }>({
    active: false,
    dist: 0,
    z: 1,
    px: 0,
    py: 0,
    mx: 0,
    my: 0,
  });

  const fitView = () => {
    const el = containerRef.current;
    if (!el) return;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (cw < 40 || ch < 40) return;
    const margin = isMobile ? 20 : 48;
    const scale = Math.min((cw - margin) / layout.width, (ch - margin) / layout.height, 1.0);
    const clamped = Math.max(0.15, Math.min(2, scale));
    setZoom(clamped);
    setPan({
      x: Math.max(8, (cw - layout.width * clamped) / 2),
      y: Math.max(12, (ch - layout.height * clamped) / 2),
    });
  };

  useEffect(() => {
    fitView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineage, isMobile]);

  const handleWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const nextZoom = Math.max(0.15, Math.min(3, zoom * factor));
    const ratio = nextZoom / zoom;
    setPan({
      x: mx - (mx - pan.x) * ratio,
      y: my - (my - pan.y) * ratio,
    });
    setZoom(nextZoom);
  };

  const handleMouseDown: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.button !== 0) return;
    dragRef.current = {
      active: true,
      sx: e.clientX,
      sy: e.clientY,
      px: pan.x,
      py: pan.y,
      moved: false,
    };
  };

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    setPan({ x: dragRef.current.px + dx, y: dragRef.current.py + dy });
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
  };

  const handleTouchStart: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      pinchRef.current.active = false;
      dragRef.current = {
        active: true,
        sx: t.clientX,
        sy: t.clientY,
        px: pan.x,
        py: pan.y,
        moved: false,
      };
    } else if (e.touches.length === 2) {
      dragRef.current.active = false;
      const el = containerRef.current;
      const rect = el?.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const mx = ((t1.clientX + t2.clientX) / 2) - (rect?.left ?? 0);
      const my = ((t1.clientY + t2.clientY) / 2) - (rect?.top ?? 0);
      pinchRef.current = {
        active: true,
        dist: Math.max(1, dist),
        z: zoom,
        px: pan.x,
        py: pan.y,
        mx,
        my,
      };
    }
  };

  const handleTouchMove: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 1 && dragRef.current.active) {
      const t = e.touches[0];
      const dx = t.clientX - dragRef.current.sx;
      const dy = t.clientY - dragRef.current.sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragRef.current.moved = true;
      }
      setPan({ x: dragRef.current.px + dx, y: dragRef.current.py + dy });
    } else if (e.touches.length === 2 && pinchRef.current.active) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const scaleFactor = dist / pinchRef.current.dist;
      const nextZoom = Math.max(0.15, Math.min(3, pinchRef.current.z * scaleFactor));
      const ratio = nextZoom / pinchRef.current.z;
      setZoom(nextZoom);
      setPan({
        x: pinchRef.current.mx - (pinchRef.current.mx - pinchRef.current.px) * ratio,
        y: pinchRef.current.my - (pinchRef.current.my - pinchRef.current.py) * ratio,
      });
    }
  };

  const handleTouchEnd = () => {
    dragRef.current.active = false;
    pinchRef.current.active = false;
  };

  const activeFontStack = resolveFontStack(lang === 'hi' ? hiFont : enFont, lang);
  const titleText = getDisplayTitle(surname, surnameKruti, lang, hindiStyle);
  const titleFont = activeFontStack;
  const titlePx = lang === 'hi' ? HI_TITLE_PX : EN_TITLE_PX;
  const centerX = layout.width / 2;
  const bannerHalf = Math.min(340, layout.width * 0.34);
  const logoCrestTransform = heritageLogoTransform(centerX, 22, 46);
  const bg3d = background3dData(layout.width, layout.height, centerX);
  const footerY = layout.height - 42;
  const flowers = [
    cornerFlowerData(24, 24, 1, 1),
    cornerFlowerData(layout.width - 24, 24, -1, 1),
    cornerFlowerData(24, layout.height - 24, 1, -1),
    cornerFlowerData(layout.width - 24, layout.height - 24, -1, -1),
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
      ? 'url(#tc-spouse-face)'
      : isDaughter
      ? 'url(#tc-daughter-face)'
      : 'url(#tc-plaque-face)';
    const rimStroke = isSelected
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
      ? 'url(#tc-spouse-rim)'
      : isDaughter
      ? 'url(#tc-daughter-rim)'
      : 'url(#tc-plaque-rim)';
    const innerLineStroke = isSpouse
      ? palette.spouseInnerLine
      : isDaughter
      ? palette.daughterInnerLine
      : palette.cardInnerLine;
    const gemAccent = isSpouse ? palette.spouseAccent : isDaughter ? palette.daughterAccent : palette.accent;
    const dash = p.isUnknown ? '5 3.5' : undefined;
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
        {isSelected && (
          <path
            d={plaquePath(x - 4.5, y - 4.5, CARD_W + 9, CARD_H + 9, 12)}
            fill="none"
            stroke={palette.accent}
            strokeWidth={1.8}
            opacity={0.42}
          />
        )}
        {/* Multi-tier realistic cast drop shadows */}
        <path d={shadowDeep} fill={palette.frameOuter} opacity={0.075} />
        <path d={shadowMid} fill={palette.frameOuter} opacity={0.14} />
        <path d={shadowNear} fill={palette.cardShadow} opacity={0.88} />

        {/* Extruded 3D side/bottom thickness edge */}
        {!p.isUnknown && (
          <path
            d={bevelPath}
            fill={isSpouse ? 'url(#tc-spouse-edge)' : isDaughter ? 'url(#tc-daughter-edge)' : 'url(#tc-plaque-edge)'}
            stroke={isSpouse ? palette.spouseBorder : isDaughter ? palette.daughterBorder : palette.frameOuter}
            strokeWidth={0.8}
            opacity={0.82}
          />
        )}

        {/* Main 3D Beveled Plaque Face */}
        <path
          d={outerPath}
          fill={fill}
          stroke={rimStroke}
          strokeWidth={isSelected ? 2.6 : isSpouse || isDaughter ? 2.25 : 1.85}
          strokeDasharray={dash}
        />

        {/* Upper Ceramic Gloss Glaze */}
        {!p.isUnknown && <path d={glossPath} fill="url(#tc-plaque-gloss)" opacity={isSpouse || isDaughter ? 0.55 : 0.75} />}

        {/* Letterpress Carved Inner Well (Highlight + Shaded Inner Rim) */}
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

        {!p.isUnknown && (
          <>
            {[
              [x + 15, y + 15],
              [x + CARD_W - 15, y + 15],
              [x + 15, y + CARD_H - 15],
              [x + CARD_W - 15, y + CARD_H - 15],
            ].map(([sx, sy], si) => (
              <g key={`stud-${si}`}>
                <circle cx={sx + 0.8} cy={sy + 1.0} r={2.8} fill={palette.frameOuter} opacity={0.22} />
                <circle cx={sx} cy={sy} r={2.8} fill={isSpouse ? palette.spouseBg : isDaughter ? palette.daughterBg : palette.bgTint} stroke={innerLineStroke} strokeWidth={0.6} />
                <circle cx={sx} cy={sy} r={2.0} fill="url(#tc-fl-core)" stroke={palette.frameOuter} strokeWidth={0.45} />
                <circle cx={sx - 0.6} cy={sy - 0.6} r={0.55} fill="#FFFFFF" opacity={0.9} />
              </g>
            ))}
          </>
        )}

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
              fill="url(#tc-pill-face)"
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
              fontFamily={orderBadge.isKruti ? activeFontStack : EN_SANS_STACK}
              fontSize={orderBadge.isKruti ? HI_PILL_PX : EN_PILL_PX}
              fontWeight={700}
              letterSpacing={orderBadge.isKruti ? 0 : 0.5}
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

        {/* Editor-only helper pills (excluded from SVG & Vector PDF export) */}
        <text
          x={x + 19}
          y={y + 16}
          fontFamily="Segoe UI, Arial, sans-serif"
          fontSize={7.5}
          fontWeight={700}
          letterSpacing={0.5}
          fill={isSpouse ? palette.spouseAccent : isDaughter ? palette.daughterAccent : palette.textMuted}
          opacity={isSpouse || isDaughter ? 0.92 : 0.75}
        >
          G{depth + 1} · {isDaughter ? 'DAUGHTER' : roleTag}
        </text>

        {nameLines.map((ln, idx) => (
          <text
            key={idx}
            x={cx}
            y={nameYStart + idx * lineStep}
            textAnchor="middle"
            fontFamily={nameFont}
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
            fontFamily={EN_SANS_STACK}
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
            fontFamily={villageIsKruti ? activeFontStack : EN_SANS_STACK}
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
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        touchAction: 'none',
        background: '#e5e9f0',
        backgroundImage:
          'radial-gradient(rgba(100, 116, 139, 0.22) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        cursor: dragRef.current.active ? 'grabbing' : 'grab',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          width: layout.width,
          height: layout.height,
          boxShadow: '0 20px 55px rgba(15, 23, 42, 0.14)',
          borderRadius: 6,
          overflow: 'hidden',
        }}
      >
        <svg
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ display: 'block' }}
        >
          {/* Background + Radial Aura */}
          <defs>
            {flowers.map((fl, idx) => (
              <radialGradient
                key={`og-${idx}`}
                id={`tc-fl-outer-${idx}`}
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
                id={`tc-fl-mid-${idx}`}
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
                id={`tc-fl-inner-${idx}`}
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
            <radialGradient id="tc-fl-core" cx="34%" cy="30%" r="68%" fx="30%" fy="26%">
              <stop offset="0%" stopColor="#FFFDF0" />
              <stop offset="38%" stopColor={palette.accentGold} />
              <stop offset="82%" stopColor={palette.frameOuter} />
              <stop offset="100%" stopColor={palette.frameOuter} />
            </radialGradient>

            {/* 3D Embossed Parchment Backdrop Gradients & Relief Pattern */}
            <linearGradient id="tc-plaque-face" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor={palette.bandOdd} />
            </linearGradient>
            <linearGradient id="tc-spouse-face" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.spouseBg} />
              <stop offset="68%" stopColor={palette.spouseBg} />
              <stop offset="100%" stopColor={palette.spouseBgEnd} />
            </linearGradient>
            <linearGradient id="tc-plaque-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.frameInner} />
              <stop offset="100%" stopColor={palette.frameOuter} />
            </linearGradient>
            <linearGradient id="tc-spouse-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.spouseInnerLine} />
              <stop offset="100%" stopColor={palette.spouseBorder} />
            </linearGradient>
            <linearGradient id="tc-plaque-rim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.frameInner} />
              <stop offset="50%" stopColor={palette.cardBorder} />
              <stop offset="100%" stopColor={palette.frameOuter} />
            </linearGradient>
            <linearGradient id="tc-spouse-rim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.spouseInnerLine} />
              <stop offset="50%" stopColor={palette.spouseBorder} />
              <stop offset="100%" stopColor={palette.spouseAccent} />
            </linearGradient>
            <linearGradient id="tc-daughter-face" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.daughterBg} />
              <stop offset="68%" stopColor={palette.daughterBg} />
              <stop offset="100%" stopColor={palette.daughterBgEnd} />
            </linearGradient>
            <linearGradient id="tc-daughter-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.daughterInnerLine} />
              <stop offset="100%" stopColor={palette.daughterBorder} />
            </linearGradient>
            <linearGradient id="tc-daughter-rim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.daughterInnerLine} />
              <stop offset="50%" stopColor={palette.daughterBorder} />
              <stop offset="100%" stopColor={palette.daughterAccent} />
            </linearGradient>
            <linearGradient id="tc-plaque-gloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="tc-pill-face" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor={palette.accentSoft} />
              <stop offset="100%" stopColor={palette.bgTint} />
            </linearGradient>
            <linearGradient id="tc-frame-top" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.frameOuter} />
              <stop offset="55%" stopColor={palette.frameInner} />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="tc-frame-left" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.frameOuter} />
              <stop offset="55%" stopColor={palette.frameInner} />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="tc-frame-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.bgTint} />
              <stop offset="50%" stopColor={palette.frameInner} />
              <stop offset="100%" stopColor={palette.frameOuter} />
            </linearGradient>
            <linearGradient id="tc-frame-right" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.bgTint} />
              <stop offset="50%" stopColor={palette.frameInner} />
              <stop offset="100%" stopColor={palette.frameOuter} />
            </linearGradient>
            <linearGradient id="tc-mat-top" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.frameOuter} stopOpacity={0.28} />
              <stop offset="45%" stopColor={palette.frameOuter} stopOpacity={0.09} />
              <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="tc-mat-left" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.frameOuter} stopOpacity={0.28} />
              <stop offset="45%" stopColor={palette.frameOuter} stopOpacity={0.09} />
              <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0} />
            </linearGradient>
            <radialGradient id="tc-bg-ambient" cx="50%" cy="38%" r="74%" fx="44%" fy="20%">
              <stop offset="0%" stopColor={palette.bg} />
              <stop offset="58%" stopColor={palette.bgTint} />
              <stop offset="100%" stopColor={palette.cardShadow} />
            </radialGradient>
            <linearGradient id="tc-bg-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
              <stop offset="48%" stopColor={palette.bg} stopOpacity={0} />
              <stop offset="100%" stopColor={palette.frameOuter} stopOpacity={0.14} />
            </linearGradient>
            <radialGradient
              id="tc-bg-rosette"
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
            <clipPath id="tc-inner-clip">
              <rect x={22} y={22} width={layout.width - 44} height={layout.height - 44} />
            </clipPath>
            <linearGradient id="tc-bg-ribbon" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.bgTint} stopOpacity={0.42} />
              <stop offset="45%" stopColor={palette.bg} stopOpacity={0.22} />
              <stop offset="100%" stopColor={palette.bgTint} stopOpacity={0.12} />
            </linearGradient>
            <radialGradient id="tc-title-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
              <stop offset="52%" stopColor="#FFFFFF" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="tc-tile-puff" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.28} />
              <stop offset="70%" stopColor={palette.bgTint} stopOpacity={0.16} />
              <stop offset="100%" stopColor={palette.cardInnerLine} stopOpacity={0.24} />
            </radialGradient>
            <pattern id="tc-bg-damask" width={48} height={48} patternUnits="userSpaceOnUse">
              <path
                d="M 24 2 L 46 24 L 24 46 L 2 24 Z"
                fill="url(#tc-tile-puff)"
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

          {/* 3D Studio-Lit Parchment + Subtle Quilted Relief + Cast Mat Shadows */}
          <rect x={0} y={0} width={layout.width} height={layout.height} fill="url(#tc-bg-ambient)" />
          <rect x={22} y={22} width={layout.width - 44} height={layout.height - 44} fill="url(#tc-bg-damask)" />
          <rect x={0} y={0} width={layout.width} height={layout.height} fill="url(#tc-bg-sheen)" />

          {/* Architectural Recessed Arch Silhouette (soft watermark) */}
          <path d={bg3d.archOuter} fill="none" stroke={palette.frameOuter} strokeWidth={4} opacity={0.035} />
          <path d={bg3d.archOuter} fill="none" stroke="#FFFFFF" strokeWidth={1.1} opacity={0.34} />
          <path d={bg3d.archInner} fill="none" stroke={palette.frameInner} strokeWidth={0.8} opacity={0.28} />

          {/* Feathered 24px 3D Frame Cast Shadow on Top & Left Parchment Edges */}
          <rect x={22} y={22} width={layout.width - 44} height={24} fill="url(#tc-mat-top)" />
          <rect x={22} y={22} width={24} height={layout.height - 44} fill="url(#tc-mat-left)" />
          <line
            x1={23}
            y1={layout.height - 23}
            x2={layout.width - 23}
            y2={layout.height - 23}
            stroke="#FFFFFF"
            strokeWidth={1.4}
            opacity={0.55}
          />
          <line
            x1={layout.width - 23}
            y1={23}
            x2={layout.width - 23}
            y2={layout.height - 23}
            stroke="#FFFFFF"
            strokeWidth={1.4}
            opacity={0.55}
          />

          {/* Sweeping 3D Contour Ribbons */}
          <path d={bg3d.upperBand} fill="url(#tc-bg-ribbon)" opacity={0.42} />
          <path d={bg3d.lowerBand} fill="url(#tc-bg-ribbon)" opacity={0.38} />

          {/* Soft Sculpted Sunburst Mandala Medallion behind Crest */}
          <g clipPath="url(#tc-inner-clip)">
            <circle cx={bg3d.cx + 1} cy={bg3d.cy + 1.5} r={78} fill={palette.frameOuter} opacity={0.035} />
            <circle cx={bg3d.cx} cy={bg3d.cy} r={80} fill="url(#tc-bg-rosette)" />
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
                fill="url(#tc-fl-core)"
                opacity={0.42}
              />
            ))}
            <circle cx={bg3d.cx + 1} cy={bg3d.cy + 1} r={78} fill="none" stroke={palette.frameInner} strokeWidth={0.9} opacity={0.32} />
            <circle cx={bg3d.cx} cy={bg3d.cy} r={78} fill="none" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.48} />
            <circle cx={bg3d.cx} cy={bg3d.cy} r={62} fill="none" stroke={palette.frameInner} strokeWidth={0.8} strokeDasharray="3 4" opacity={0.35} />
            <circle cx={bg3d.cx + 0.8} cy={bg3d.cy + 0.8} r={46} fill="none" stroke={palette.frameInner} strokeWidth={0.8} opacity={0.32} />
            <circle cx={bg3d.cx} cy={bg3d.cy} r={46} fill="none" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.48} />
            <ellipse cx={centerX} cy={96} rx={Math.min(280, bannerHalf + 45)} ry={34} fill="url(#tc-title-halo)" />
          </g>

          {/* Editor-Only Generation Guide Pills (not exported to SVG/PDF) */}
          {Array.from({ length: layout.maxDepth + 1 }, (_, d) => {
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

          {/* 3D Mitered Gallery Frame + Botanical Corner Flowers */}
          <path d={bg3d.miterTop} fill="url(#tc-frame-top)" opacity={0.28} />
          <path d={bg3d.miterLeft} fill="url(#tc-frame-left)" opacity={0.26} />
          <path d={bg3d.miterBottom} fill="url(#tc-frame-bottom)" opacity={0.34} />
          <path d={bg3d.miterRight} fill="url(#tc-frame-right)" opacity={0.34} />
          <line x1={0} y1={0} x2={22} y2={22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
          <line x1={layout.width} y1={0} x2={layout.width - 22} y2={22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
          <line x1={0} y1={layout.height} x2={22} y2={layout.height - 22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
          <line x1={layout.width} y1={layout.height} x2={layout.width - 22} y2={layout.height - 22} stroke={palette.frameOuter} strokeWidth={0.8} opacity={0.35} />
          <rect
            x={8}
            y={8}
            width={layout.width - 16}
            height={layout.height - 16}
            rx={4}
            fill="none"
            stroke={palette.frameOuter}
            strokeWidth={2.8}
          />
          <rect
            x={15}
            y={15}
            width={layout.width - 30}
            height={layout.height - 30}
            rx={2}
            fill="none"
            stroke={palette.accentGold}
            strokeWidth={1.15}
            opacity={0.75}
          />
          <rect
            x={22}
            y={22}
            width={layout.width - 44}
            height={layout.height - 44}
            fill="none"
            stroke={palette.frameOuter}
            strokeWidth={1.1}
            opacity={0.55}
          />
          {flowers.map((fl, idx) => (
            <g key={idx}>
              {/* 3D Vines + Two-Tone Shaded Leaves */}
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
                  <circle cx={bd.x} cy={bd.y} r={2.5} fill="url(#tc-fl-core)" stroke={palette.frameOuter} strokeWidth={0.7} />
                </g>
              ))}

              {/* Soft Ground Shadow Behind 3D Blossom */}
              {fl.shadowPetals.map((sp, i) => (
                <path key={`sp-${i}`} d={sp} fill={palette.frameOuter} opacity={0.14} />
              ))}

              {/* Outer 3D Gradient Petals */}
              {fl.outerPetals.map((op, i) => (
                <g key={`op-${i}`}>
                  <path d={op.path} fill={`url(#tc-fl-outer-${idx})`} stroke={palette.frameOuter} strokeWidth={0.85} />
                  <path d={op.vein} fill="none" stroke={palette.cardBg} strokeWidth={0.65} opacity={0.55} />
                </g>
              ))}

              {/* Middle Depth Ring Petals */}
              {fl.midPetals.map((mp, i) => (
                <g key={`mp-${i}`}>
                  <path d={mp.path} fill={`url(#tc-fl-mid-${idx})`} stroke={palette.frameOuter} strokeWidth={0.75} />
                  <path d={mp.vein} fill="none" stroke="#ffffff" strokeWidth={0.55} opacity={0.6} />
                </g>
              ))}

              {/* Inner Cupped Petals */}
              {fl.innerPetals.map((ip, i) => (
                <path key={`ip-${i}`} d={ip.path} fill={`url(#tc-fl-inner-${idx})`} stroke={palette.accentGold} strokeWidth={0.7} />
              ))}

              {/* Stamen Ring + Glossy 3D Gold Center Dome */}
              {fl.stamens.map((st, si) => (
                <circle key={`st-${si}`} cx={st.x} cy={st.y} r={1.15} fill={palette.accentGold} stroke={palette.frameOuter} strokeWidth={0.35} />
              ))}
              <circle cx={fl.fx + 0.9} cy={fl.fy + 1.2} r={5.0} fill={palette.frameOuter} opacity={0.28} />
              <circle cx={fl.fx} cy={fl.fy} r={4.8} fill="url(#tc-fl-core)" stroke={palette.frameOuter} strokeWidth={0.9} />
              <circle cx={fl.fx - 1.5} cy={fl.fy - 1.5} r={1.3} fill="#ffffff" opacity={0.85} />
            </g>
          ))}

          {/* Mid-Side Border Gem Clasps */}
          {[19, layout.width - 19].map((mx, mi) => (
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
              <circle cx={mx} cy={bg3d.midY} r={1.8} fill="url(#tc-fl-core)" />
            </g>
          ))}

          {/* Brand Tree-of-Life Crest + Centered Surname Family Lineage Header */}
          <g transform={logoCrestTransform}>
            <path d={BRAND_LOGO_PATH} fill={palette.accent} fillRule="evenodd" clipRule="evenodd" />
          </g>

          <text
            x={centerX}
            y={104}
            textAnchor="middle"
            fontFamily={titleFont}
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
          <circle cx={centerX - 24} cy={124} r={2.4} fill="url(#tc-fl-core)" />
          <circle cx={centerX + 24} cy={124} r={2.4} fill="url(#tc-fl-core)" />
          <path
            d={`M ${centerX + 18} 124 C ${centerX + 60} 129, ${centerX + bannerHalf * 0.55} 118, ${centerX + bannerHalf} 124`}
            fill="none"
            stroke={palette.frameInner}
            strokeWidth={1.4}
          />

          {/* Bold Bus-Bar Connectors with Rounded Elbows */}
          {layout.connectorGroups.map((grp) => {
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
                      fill="url(#tc-pill-face)"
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
                      fontFamily={jBadge.isKruti ? activeFontStack : EN_SANS_STACK}
                      fontSize={jBadge.isKruti ? HI_PILL_PX : EN_PILL_PX}
                      fontWeight={700}
                      letterSpacing={jBadge.isKruti ? 0 : 0.4}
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

          {/* Nodes */}
          {layout.nodes.map((pn) => {
            const isSelected = pn.node.id === selectedId;
            const midX = pn.spouseX !== undefined ? (pn.primaryX + CARD_W + pn.spouseX) / 2 : 0;
            const midY = pn.y + CARD_H / 2;

            return (
              <g
                key={pn.node.id}
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!dragRef.current.moved) onSelect(pn.node.id);
                }}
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
                    <circle cx={midX + 5.5} cy={midY} r={10.5} fill={palette.spouseBg} fillOpacity={0.85} stroke={palette.spouseBorder} strokeWidth={2.2} />
                    <circle cx={midX} cy={midY} r={3.4} fill="url(#tc-fl-core)" stroke={palette.frameOuter} strokeWidth={0.7} />
                    {renderPlaque(pn.node.spouse, pn.spouseX, pn.y, pn.depth, 'SPOUSE', isSelected, undefined, undefined, true)}
                  </>
                )}

                {isSelected && (
                  <g transform={`translate(${pn.x}, ${pn.y - 34})`}>
                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddParent(pn.node.id);
                      }}
                    >
                      <rect x={0} y={0} width={78} height={22} rx={7} fill="#ffffff" stroke="#0284c7" strokeWidth={1.2} />
                      <text x={39} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0369a1">
                        + Parent
                      </text>
                    </g>

                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddChild(pn.node.id, 'son');
                      }}
                    >
                      <rect x={82} y={0} width={60} height={22} rx={7} fill="#0f766e" stroke="#0f766e" strokeWidth={1.2} />
                      <text x={112} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#ffffff">
                        + Son
                      </text>
                    </g>

                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddChild(pn.node.id, 'daughter');
                      }}
                    >
                      <rect x={146} y={0} width={76} height={22} rx={7} fill="#9d174d" stroke="#9d174d" strokeWidth={1.2} />
                      <text x={184} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#ffffff">
                        + Daughter
                      </text>
                    </g>

                    {!pn.node.spouse && (
                      <g
                        style={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddSpouse(pn.node.id);
                        }}
                      >
                        <rect x={226} y={0} width={74} height={22} rx={7} fill="#ffffff" stroke="#d97706" strokeWidth={1.2} />
                        <text x={263} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#b45309">
                          + Spouse
                        </text>
                      </g>
                    )}
                  </g>
                )}
              </g>
            );
          })}

          {/* Bottom Heritage Ornament */}
          <line x1={centerX - 140} y1={footerY} x2={centerX - 16} y2={footerY} stroke={palette.frameInner} strokeWidth={1.1} />
          <polygon
            points={`${centerX},${footerY - 5} ${centerX + 6},${footerY} ${centerX},${footerY + 5} ${centerX - 6},${footerY}`}
            fill={palette.accentGold}
            stroke={palette.accent}
            strokeWidth={0.9}
          />
          <line x1={centerX + 16} y1={footerY} x2={centerX + 140} y2={footerY} stroke={palette.frameInner} strokeWidth={1.1} />
        </svg>
      </div>

      {/* Bottom-left zoom HUD */}
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          left: isMobile ? 10 : 16,
          bottom: isMobile ? 12 : 16,
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 4 : 6,
          padding: isMobile ? '5px 8px' : '6px 10px',
          borderRadius: 10,
          background: 'rgba(255, 255, 255, 0.96)',
          border: '1px solid #cbd5e1',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
        }}
      >
        <button onClick={() => setZoom((z) => Math.max(0.15, z - 0.12))} title="Zoom out" style={hudBtnStyle}>
          <Minus size={14} />
        </button>
        <span style={{ fontSize: 11.5, fontWeight: 700, minWidth: isMobile ? 36 : 44, textAlign: 'center', color: '#0f172a' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button onClick={() => setZoom((z) => Math.min(3, z + 0.12))} title="Zoom in" style={hudBtnStyle}>
          <Plus size={14} />
        </button>
        <div style={{ width: 1, height: 16, background: '#cbd5e1', margin: '0 2px' }} />
        <button onClick={fitView} title="Fit tree to screen" style={hudBtnStyle}>
          <Maximize2 size={14} />
        </button>
        <button
          onClick={() => {
            setZoom(1);
            setPan({ x: 24, y: 24 });
          }}
          title="Reset 100%"
          style={hudBtnStyle}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Mobile Edit Selected Button OR Desktop Legend HUD */}
      {isMobile ? (
        selectedId && onOpenInspector && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={onOpenInspector}
            style={{
              position: 'absolute',
              right: 10,
              bottom: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 10,
              background: '#0f766e',
              color: '#ffffff',
              border: '1px solid #0f766e',
              boxShadow: '0 6px 18px rgba(15, 118, 110, 0.28)',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <PencilLine size={14} /> Edit Card
          </button>
        )
      ) : (
        <div
          style={{
            position: 'absolute',
            right: 16,
            bottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '6px 12px',
            borderRadius: 10,
            background: 'rgba(255, 255, 255, 0.96)',
            border: '1px solid #cbd5e1',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
            fontSize: 11,
            color: '#334155',
          }}
        >
          <span>
            Editor badges (<code>G1·LINEAGE</code>) stay on screen only — excluded from SVG &amp; PDF exports
          </span>
        </div>
      )}
    </div>
  );
};

const hudBtnStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  color: '#0f172a',
  width: 28,
  height: 28,
  borderRadius: 7,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};
