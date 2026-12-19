import type { CharacterPalette, ClothingStyleId, PoseRig } from '../types';
import { EAST_ASIAN_GARMENT_BUILDERS } from './eastAsianGarments';
import {
  buildTorsoPath,
  renderTrousers,
  renderUnifiedTopWithArms,
  type GarmentRegistry,
} from './garmentSkinning';
import { MODERN_GARMENT_BUILDERS } from './modernGarments';

export const GARMENT_BUILDERS: GarmentRegistry = {
  ...MODERN_GARMENT_BUILDERS,
  ...EAST_ASIAN_GARMENT_BUILDERS,
};

export function renderClothing(
  variant: ClothingStyleId,
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean
): string {
  const builder = GARMENT_BUILDERS[variant] ?? GARMENT_BUILDERS.crewneck;
  const bp = builder(palette, isPortraitBust, rig.metrics);
  const torsoPath = buildTorsoPath(bp.cut, rig, isPortraitBust, bp.coatBottom ?? 278);

  return `
    ${!isPortraitBust && bp.hasTrousers ? renderTrousers(rig, bp.trouserFill, palette) : ''}
    ${!isPortraitBust && bp.skirtOverlay ? bp.skirtOverlay(rig, palette) : ''}
    ${renderUnifiedTopWithArms({
      rig,
      torsoPath,
      torsoFill: bp.torsoFill,
      sleeveFill: bp.sleeveFill,
      palette,
      shortSleeve: bp.shortSleeve,
      collarOverlay: bp.collarOverlay,
      interiorDetails: bp.details,
    })}
  `;
}
