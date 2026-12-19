import type { CharacterPalette, HairStyleId } from '../types';
import { EAST_ASIAN_HAIR_RENDERERS } from './eastAsianHair';
import type { HairLayerRenderer } from './hairHelpers';
import { MODERN_HAIR_RENDERERS } from './modernHair';

export const HAIR_RENDERERS: Record<HairStyleId, HairLayerRenderer> = {
  ...MODERN_HAIR_RENDERERS,
  ...EAST_ASIAN_HAIR_RENDERERS,
};

export function renderHairBack(variant: HairStyleId, palette: CharacterPalette): string {
  const renderer = HAIR_RENDERERS[variant] ?? HAIR_RENDERERS.neatPart;
  return renderer.renderBack ? renderer.renderBack(palette) : '';
}

export function renderHairFront(variant: HairStyleId, palette: CharacterPalette): string {
  const renderer = HAIR_RENDERERS[variant] ?? HAIR_RENDERERS.neatPart;
  return renderer.renderFront(palette);
}
