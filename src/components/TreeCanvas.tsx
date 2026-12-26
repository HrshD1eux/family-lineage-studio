import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, PencilLine, Plus, RotateCcw } from 'lucide-react';
import { computeTreeLayout } from '../layoutEngine';
import type { ChildGender, HindiStyle, LanguageMode, LineageKey, ThemeKey, TreeNode } from '../types';
import { PosterSvg } from './PosterSvg';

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
  onAddSibling: (targetId: string, gender: ChildGender) => void;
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
  onAddSibling,
  onAddParent,
  onAddSpouse,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layout = useMemo(() => computeTreeLayout(root), [root]);

  const [zoom, setZoom] = useState(0.92);
  const [pan, setPan] = useState({ x: 32, y: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const viewRef = useRef({ zoom: 0.92, pan: { x: 32, y: 24 } });
  useEffect(() => {
    viewRef.current = { zoom, pan };
  }, [zoom, pan]);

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

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { zoom: curZoom, pan: curPan } = viewRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextZoom = Math.max(0.15, Math.min(3, curZoom * factor));
      const ratio = nextZoom / curZoom;
      setPan({
        x: mx - (mx - curPan.x) * ratio,
        y: my - (my - curPan.y) * ratio,
      });
      setZoom(nextZoom);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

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
    setIsDragging(true);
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
    if (dragRef.current.active) {
      dragRef.current.active = false;
      setIsDragging(false);
    }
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
      const mx = (t1.clientX + t2.clientX) / 2 - (rect?.left ?? 0);
      const my = (t1.clientY + t2.clientY) / 2 - (rect?.top ?? 0);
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
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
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
        backgroundImage: 'radial-gradient(rgba(100, 116, 139, 0.22) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        cursor: isDragging ? 'grabbing' : 'grab',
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
        <PosterSvg
          surname={surname}
          surnameKruti={surnameKruti}
          root={root}
          layout={layout}
          themeKey={themeKey}
          lang={lang}
          hindiStyle={hindiStyle}
          enFont={enFont}
          hiFont={hiFont}
          hideSensitive={hideSensitive}
          idPrefix="tc"
          fontMode="stack"
          showEditorGuides
          selectedId={selectedId}
          shouldIgnoreClick={() => dragRef.current.moved}
          onSelect={onSelect}
          onAddChild={onAddChild}
          onAddSibling={onAddSibling}
          onAddParent={onAddParent}
          onAddSpouse={onAddSpouse}
        />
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
        selectedId &&
        onOpenInspector && (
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
