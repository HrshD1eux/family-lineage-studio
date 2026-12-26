import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PosterSvg } from './components/PosterSvg';
import { THEMES } from './layoutEngine';
import type { HindiStyle, LanguageMode, PrintSize, ThemeKey, TreeNode } from './types';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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
  const markup = renderToStaticMarkup(
    React.createElement(PosterSvg, {
      surname: opts.surname,
      surnameKruti: opts.surnameKruti,
      root: opts.root,
      themeKey: opts.themeKey,
      lang: opts.lang,
      hindiStyle: opts.hindiStyle ?? 'casual',
      enFont: opts.enFont,
      hiFont: opts.hiFont,
      hideSensitive: opts.hideSensitive,
      idPrefix: 'svg',
      fontMode: 'svgFamily',
      showEditorGuides: false,
    })
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n${markup}`;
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
  <title>${escapeHtml(opts.surname || 'XYZ')} Family Lineage — Vector Print</title>
  <link rel="stylesheet" href="${escapeHtml(fontsCssHref)}" />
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
    window.addEventListener('load', async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((resolve) => setTimeout(resolve, 1500))
          ]);
        }
      } catch (e) {}
      setTimeout(() => window.print(), 80);
    });
  </script>
</body>
</html>`);
  win.document.close();
  return true;
}
