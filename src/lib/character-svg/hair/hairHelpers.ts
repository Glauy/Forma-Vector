import type { CharacterPalette } from '../types';

export interface HairLayerRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront: (palette: CharacterPalette) => string;
}

export function strandLine(d: string, palette: CharacterPalette, opacity = 0.28): string {
  const sw = (palette.detailStrokeWidth * 0.78).toFixed(2);
  return `<path d="${d}" fill="none" stroke="${palette.ink}" stroke-opacity="${opacity}" stroke-width="${sw}" stroke-linecap="round"/>`;
}

export function highlightArc(d: string, palette: CharacterPalette): string {
  if (palette.mode !== 'characterColor') return '';
  return `<path d="${d}" fill="none" stroke="#ffffff" stroke-opacity="0.30" stroke-width="2" stroke-linecap="round"/>`;
}

export function hairTie(
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  palette: CharacterPalette
): string {
  const fill = palette.mode === 'characterColor' ? palette.accessory : palette.clothingSecondary;
  return `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${(h / 2).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="${fill}" stroke="${palette.ink}" stroke-width="${(palette.detailStrokeWidth * 0.85).toFixed(2)}"/>`;
}

/**
 * Delicate inner-cheek temple wisps tucked cleanly in front of the ears (never crossing over ear lines).
 */
export function cheekWisps(palette: CharacterPalette): string {
  const sw = (palette.detailStrokeWidth * 0.88).toFixed(2);
  return `
    <path d="M67 84 C66.2 93, 67.5 101, 70.5 107" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M133 84 C133.8 93, 132.5 101, 129.5 107" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
  `;
}
