import { resolvePalette } from '../../core/colorizer';
import type { CharacterColorMap, ResolvedPalette } from '../../types';

/**
 * Urban Ligne Claire Color & Ink Resolver (都市清线漫画):
 * Franco-Belgian Ligne Claire × Japanese City-Pop editorial rules:
 *  - Uniform archival warm-black ink (`#151412`, 2.15px outer / 1.45px interior crease & stitch ticks)
 *  - Crisp flat vintage-matte cel fills (zero gradients, single flat hard-edge shadow under chin)
 */
export function resolveLigneClairePalette(colors: CharacterColorMap): ResolvedPalette {
  const base = resolvePalette(colors);
  return {
    ...base,
    ink: '#141416',
    skinInk: '#141416',
    strokeWidth: 2.3,
    detailStrokeWidth: 1.55,
  };
}
