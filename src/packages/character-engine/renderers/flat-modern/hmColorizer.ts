import { resolvePalette } from '../../core/colorizer';
import type { CharacterColorMap, ResolvedPalette } from '../../types';

/**
 * Humaaans ("Flat Modern") Color & No-Stroke Resolver:
 *  - ZERO outer black ink strokes (`strokeWidth: 0`)
 *  - Depth achieved via flat vivid color blocking + automatic `dark`/`light` limb separation
 *  - Minimal deep-slate accent (`#1E222D`) reserved solely for crisp eye dots & minimal facial lines
 */
export function resolveFlatModernPalette(colors: CharacterColorMap): ResolvedPalette {
  const base = resolvePalette(colors);
  return {
    ...base,
    ink: '#1E222D',
    skinInk: 'none',
    strokeWidth: 0,
    detailStrokeWidth: 0,
  };
}
