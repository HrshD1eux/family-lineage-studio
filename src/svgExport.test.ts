import { describe, expect, it } from 'vitest';
import { createInitialProject, makePerson } from './sampleData';
import { generateStandaloneSvg } from './svgExport';

describe('svgExport', () => {
  it('renders layered standalone SVG without editor-only badges and escapes XML characters', () => {
    const project = createInitialProject();
    project.surname = 'A & B <Test>';
    project.paternal.primary = makePerson('Mohan "Ji" & Sons', {
      dob: '01-01-1950',
      origin: 'Hisar',
      living: true,
    });

    const svg = generateStandaloneSvg({
      surname: project.surname,
      surnameKruti: '',
      root: project.paternal,
      themeKey: 'forest',
      lang: 'en',
      hideSensitive: false,
    });

    expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(svg).toContain('id="background"');
    expect(svg).toContain('id="heritage-frame"');
    expect(svg).toContain('id="connectors"');
    expect(svg).toContain('id="nodes"');
    expect(svg).not.toContain('G1 · LINEAGE');
    expect(svg).toContain('A &amp; B &lt;Test&gt; Family Lineage');
    expect(svg).toContain('Mohan &quot;Ji&quot; &amp; Sons');
    expect(svg).toContain('01-01-1950');
    expect(svg).toContain('Hisar');
  });

  it('hides sensitive dates and villages in Print-Safe mode', () => {
    const project = createInitialProject();
    project.paternal.primary = makePerson('Ramesh', {
      dob: '12-03-1975',
      birthTime: '05:30 AM',
      origin: 'SecretVillage',
      living: true,
    });

    const svg = generateStandaloneSvg({
      surname: 'Gupta',
      surnameKruti: '',
      root: project.paternal,
      themeKey: 'editorial',
      lang: 'en',
      hideSensitive: true,
    });

    expect(svg).toContain('Ramesh');
    expect(svg).not.toContain('12-03-1975');
    expect(svg).not.toContain('05:30 AM');
    expect(svg).not.toContain('SecretVillage');
  });
});
