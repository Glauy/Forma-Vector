import type { AccessoryStyleId, CharacterPalette, PoseRig } from '../types';
import {
  HAIR_ORNAMENT_RENDERERS,
  type HairOrnamentId,
} from './hairOrnaments';
import {
  HEADWEAR_AND_GLASSES_RENDERERS,
  type HeadwearAndGlassesId,
} from './headwearAndGlasses';
import {
  BODY_ACCESSORY_RENDERERS,
  NECK_PENDANT_IDS,
  type BodyPropId,
} from './neckAndHeldProps';

/**
 * Elements rendered behind face & hairFront (such as hairpin shafts or crown back plates)
 * so hair ornaments pass organically through the hairstyle instead of pasting on top of the forehead.
 */
export function renderHeadAccessoryBack(
  acc: AccessoryStyleId,
  palette: CharacterPalette
): string {
  const ornament = HAIR_ORNAMENT_RENDERERS[acc as HairOrnamentId];
  return ornament?.renderBack ? ornament.renderBack(palette) : '';
}

export function renderHeadAccessoryFront(
  acc: AccessoryStyleId,
  palette: CharacterPalette
): string {
  const ornament = HAIR_ORNAMENT_RENDERERS[acc as HairOrnamentId];
  if (ornament) {
    return ornament.renderFront ? ornament.renderFront(palette) : '';
  }
  const headwearOrGlasses = HEADWEAR_AND_GLASSES_RENDERERS[acc as HeadwearAndGlassesId];
  return headwearOrGlasses ? headwearOrGlasses(palette) : '';
}

export function renderBodyAccessory(
  acc: AccessoryStyleId,
  rig: PoseRig,
  palette: CharacterPalette,
  isPortraitBust: boolean
): string {
  if (isPortraitBust && !NECK_PENDANT_IDS.has(acc)) return '';
  const renderer = BODY_ACCESSORY_RENDERERS[acc as BodyPropId];
  return renderer ? renderer(rig, palette) : '';
}
