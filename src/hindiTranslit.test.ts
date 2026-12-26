import { describe, expect, it } from 'vitest';
import { englishToDevanagari, toKrutiDev, unicodeToKrutiDev } from './hindiTranslit';

describe('hindiTranslit', () => {
  it('transliterates curated lexicon names and surnames accurately', () => {
    expect(englishToDevanagari('Ram Lal Sharma')).toBe('राम लाल शर्मा');
    expect(englishToDevanagari('Sunita Devi')).toBe('सुनीता देवी');
    expect(englishToDevanagari('Hisar')).toBe('हिसार');
  });

  it('splits compound suffixes and applies phonetic rules for unknown Romanized words', () => {
    expect(englishToDevanagari('Ramlal')).toBe('रामलाल');
    expect(englishToDevanagari('Harsh')).toBe('हर्ष');
  });

  it('handles casual vs shudh phrase mapping', () => {
    expect(englishToDevanagari('[Unknown Grandfather]', 'casual')).toBe('पता नहीं दादा');
    expect(englishToDevanagari('[Unknown Grandfather]', 'shudh')).toBe('अज्ञात दादा');
  });

  it('converts Devanagari Unicode syllables (chhoti-i, reph, conjuncts, padena) to Kruti Dev', () => {
    // राम -> jke
    expect(unicodeToKrutiDev('राम')).toBe('jke');
    // किशन -> fd'ku (chhoti-i precedes base consonant in Kruti Dev)
    expect(unicodeToKrutiDev('किशन')).toBe("fd'ku");
    // शर्मा -> 'kekZ (reph moves after syllable as Z)
    expect(unicodeToKrutiDev('शर्मा')).toBe("'kekZ");
    // अज्ञात -> vKkr
    expect(unicodeToKrutiDev('अज्ञात')).toBe('vKkr');
    // प्रकाश -> izdk'k
    expect(unicodeToKrutiDev('प्रकाश')).toBe("izdk'k");
  });

  it('respects raw Kruti Dev overrides and auto-converts Unicode overrides', () => {
    expect(toKrutiDev('Ram', 'customRaw')).toBe('customRaw');
    expect(toKrutiDev('Ram', 'राम')).toBe('jke');
    expect(toKrutiDev('Ram', '')).toBe('jke');
  });
});
