import { resolvePalette } from '../../core/colorizer';
import type { CharacterColorMap, ResolvedPalette } from '../../types';

/**
 * City-Pop Editorial Color & Ink Resolver (都市漫志清线 · 6.0H 素体):
 * Inspired by contemporary Franco-Belgian Ligne Claire × Japanese City-Pop editorial packs:
 *  - Uniform archival warm-black ink (`#151412`, 2.1px contour / 1.4px interior crease & stitch ticks)
 *  - Zero gradients; vintage matte cel color blocks with a single crisp hard-edge chin shadow
 */
export function resolveCityPopPalette(colors: CharacterColorMap): ResolvedPalette {
  const base = resolvePalette(colors);
  return {
    ...base,
    ink: '#151412',
    skinInk: '#151412',
    strokeWidth: 2.1,
    detailStrokeWidth: 1.4,
  };
}
