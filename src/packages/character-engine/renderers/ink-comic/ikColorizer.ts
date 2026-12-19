import { resolvePalette } from '../../core/colorizer';
import type { CharacterColorMap, ResolvedPalette } from '../../types';

/**
 * Hand-Inked Comic Palette & Marker-Ink Grammar Resolver.
 *
 * Signature visual traits:
 *  - Bold uniform deep-black marker outline (`#141416`, 3.0px outer / 1.9px interior folds)
 *  - Crisp paper-clean flat fills that honor every user color swatch (both B&W graphic ink
 *    palettes and vivid spot-colored editorial palettes)
 */
export function resolveInkComicPalette(colors: CharacterColorMap): ResolvedPalette {
  const base = resolvePalette(colors);
  return {
    ...base,
    ink: '#141416',
    skinInk: '#141416',
    strokeWidth: 3.0,
    detailStrokeWidth: 1.9,
  };
}
