import { resolvePalette } from '../../core/colorizer';
import type { CharacterColorMap, ResolvedPalette } from '../../types';

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function mixHex(a: string, b: string, ratio: number): string {
  const [r1, g1, b1] = parseHexRgb(a);
  const [r2, g2, b2] = parseHexRgb(b);
  const t = Math.max(0, Math.min(1, ratio));
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export interface AnimeCelPalette extends ResolvedPalette {
  /** Colored dark plum-brown contour ink (never harsh pure black) */
  animeInk: string;
  /** Soft warm sepia-rose linework for face, jaw, collarbone, and skin contours */
  skinLineInk: string;
  /** Crisp cel-shaded skin shadow (warm peach-coral cast shadow under chin & hems) */
  skinCelShadow: string;
  /** Translucent rosy blush tone for cheeks, knees, elbows, and fingertips */
  blushTone: string;
  /** Cool lavender-blue upper sclera shadow inside anime eyes */
  scleraShadow: string;
  /** Hair-tinted dark outline color for airy anime hair strands */
  hairInk: string;
  /** Luminous hair highlight color for the anime "angel ring" specular band */
  hairHighlight: string;
  /** Deep inner iris shadow at the top of the anime jewel gradient */
  irisDeep: string;
  /** Bright luminous lower iris crescent */
  irisGlow: string;
}

/**
 * Anime Cel-Illustration Color & Ink Resolver (精致二次元立绘 · 6.5H 赛璐璐素体).
 *
 * Professional anime color grammar:
 *  - Colored linework (`#33252C` warm plum-espresso) instead of flat black
 *  - Warm rose-sepia skin outlines harmonized with the character's skin tone
 *  - Clean 2-tone cel shading with crisp hard-edge shadow planes & luminous highlights
 */
export function resolveAnimeCelPalette(colors: CharacterColorMap): AnimeCelPalette {
  const base = resolvePalette(colors);
  const animeInk = '#33252C';
  const skinLineInk = mixHex(colors.skin, '#7C4D46', 0.56);
  const skinCelShadow = mixHex(colors.skin, '#D98C7E', 0.32);
  const blushTone = mixHex(colors.skin, '#F27D8B', 0.42);
  const scleraShadow = '#C9D0E6';
  const hairInk = mixHex(colors.hair, '#241B26', 0.62);
  const hairHighlight = mixHex(colors.hair, '#FFFFFF', 0.52);
  const irisDeep = mixHex(colors.iris, '#181426', 0.54);
  const irisGlow = mixHex(colors.iris, '#FFFFFF', 0.46);

  return {
    ...base,
    ink: animeInk,
    skinInk: skinLineInk,
    strokeWidth: 1.45,
    detailStrokeWidth: 0.95,
    animeInk,
    skinLineInk,
    skinCelShadow,
    blushTone,
    scleraShadow,
    hairInk,
    hairHighlight,
    irisDeep,
    irisGlow,
  };
}
