import type {
  AtelierPinConfig,
  PortraitFraming,
  PortraitRenderMode,
} from '../../types/portrait';
import type { SvgAuditReport } from '../../types/vector-core';
import { auditAndNormalizeSvg } from '../vector-core/svgNormalizer';
import {
  renderBodyAccessory,
  renderHeadAccessoryBack,
  renderHeadAccessoryFront,
} from './accessories';
import { getPoseRig, renderLegsSkin, renderSkeletonGuides } from './body';
import { renderClothing } from './clothing';
import { renderBrows, renderEyes } from './eyes';
import {
  renderCheek,
  renderEars,
  renderFaceBase,
  renderMouth,
  renderNeckBase,
  renderNose,
} from './face';
import { renderHairBack, renderHairFront } from './hair';
import { renderPropGripOverlay } from './hands';
import { CHARACTER_PROFILES, type CharacterProfileConfig } from './profiles';
import { renderShoes } from './shoes';
import {
  resolveCharacterPalette,
  type AccessoryStyleId,
  type BodyBuildId,
  type BrowStyleId,
  type CharacterProfileId,
  type CheekStyleId,
  type ClothingStyleId,
  type EyeStyleId,
  type FaceShapeId,
  type HairStyleId,
  type HandGestureId,
  type MouthStyleId,
  type NoseStyleId,
  type PoseId,
  type RenderMode,
  type ShoeStyleId,
} from './types';

export type CharacterSvgStyleId = 'studio-modern' | 'studio-oriental';

export function isCharacterSvgStyleId(styleId: string): styleId is CharacterSvgStyleId {
  return styleId === 'studio-modern' || styleId === 'studio-oriental';
}

export function getCharacterSvgProfileId(styleId: CharacterSvgStyleId): CharacterProfileId {
  return styleId === 'studio-oriental' ? 'eastAsian' : 'global';
}

export function getCharacterSvgProfile(styleId: CharacterSvgStyleId): CharacterProfileConfig {
  return CHARACTER_PROFILES[getCharacterSvgProfileId(styleId)];
}

export interface CharacterSvgOverrides {
  bodyType?: BodyBuildId;
  bodyScale?: number;
  pose?: PoseId;
  handGesture?: HandGestureId;
  face?: FaceShapeId;
  hair?: HairStyleId;
  eyes?: EyeStyleId;
  brows?: BrowStyleId;
  nose?: NoseStyleId;
  mouth?: MouthStyleId;
  cheek?: CheekStyleId;
  clothing?: ClothingStyleId;
  shoes?: ShoeStyleId;
  accessories?: AccessoryStyleId;
  skinColor?: string;
  hairColor?: string;
  clothingColor?: string;
  shoeColor?: string;
  glassesColor?: string;
  accessoryColor?: string;
  inkColor?: string;
  spineLean?: number;
  armSpread?: number;
}

export interface CharacterSvgResolvedTraits {
  renderMode: RenderMode;
  framing: 'portrait' | 'figure';
  bodyType: BodyBuildId;
  bodyScale: number;
  pose: PoseId;
  handGesture: HandGestureId;
  face: FaceShapeId;
  hair: HairStyleId;
  eyes: EyeStyleId;
  brows: BrowStyleId;
  nose: NoseStyleId;
  mouth: MouthStyleId;
  cheek: CheekStyleId;
  clothing: ClothingStyleId;
  shoes: ShoeStyleId;
  accessories: AccessoryStyleId;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  shoeColor: string;
  glassesColor: string;
  accessoryColor: string;
  inkColor: string;
  headTilt: number;
  spineLean: number;
  armSpread: number;
}

export interface CharacterSvgRenderOutput {
  svg: string;
  innerSvg: string;
  viewBox: string;
  resolvedTraits: CharacterSvgResolvedTraits;
  audit: SvgAuditReport;
}

const HANDHELD_PROPS: AccessoryStyleId[] = [
  'leatherTote',
  'coffeeCup',
  'foldingFan',
  'teaCup',
  'bambooTote',
  'scrollProp',
];

function createSeededPrng(seedText: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedText.length; i += 1) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0 || 1;
  const next = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    pick<T>(items: readonly T[], fallback: T): T {
      if (!items.length) return fallback;
      return items[Math.floor(next() * items.length)] ?? fallback;
    },
    bool(probabilityPercent: number): boolean {
      return next() * 100 < probabilityPercent;
    },
  };
}

function mapRenderMode(mode?: PortraitRenderMode): RenderMode {
  if (mode === 'clay-mono') return 'clayWhite';
  if (mode === 'line-sketch') return 'lineSketch';
  return 'characterColor';
}

export function resolveCharacterSvgDefaults(
  styleId: CharacterSvgStyleId,
  seed: string,
  framing: PortraitFraming
): CharacterSvgResolvedTraits {
  const profile = getCharacterSvgProfile(styleId);
  const isFullBody = framing === 'full-body' || framing === 'three-quarter';
  const prng = createSeededPrng(`${styleId}:${seed}`);

  const activeAccessories = isFullBody
    ? profile.figureAccessories
    : profile.portraitAccessories;

  const bodyType = prng.pick(profile.bodyTypes, profile.bodyTypes[0]);
  const pose: PoseId = isFullBody
    ? prng.pick(profile.poses, 'standingCalm')
    : 'standingCalm';
  const face = prng.pick(profile.faces, profile.faces[0]);
  const hair = prng.pick(profile.hairs, profile.hairs[0]);
  const eyes = prng.pick(profile.eyes, profile.eyes[0]);
  const brows = prng.pick(profile.brows, profile.brows[0]);
  const nose = prng.pick(profile.noses, profile.noses[0]);
  const mouth = prng.pick(profile.mouths, profile.mouths[0]);
  const cheek = prng.pick(profile.cheeks, profile.cheeks[0]);
  const clothing = prng.pick(profile.clothings, profile.clothings[0]);
  const shoes = isFullBody ? prng.pick(profile.shoes, profile.shoes[0]) : 'bareMinimal';
  const showAcc = prng.bool(72);
  const accessories: AccessoryStyleId = showAcc
    ? prng.pick(activeAccessories, activeAccessories[0])
    : 'none';

  const skinColor = prng.pick(profile.skinColors, profile.skinColors[0]);
  const hairColor = prng.pick(profile.hairColors, profile.hairColors[0]);
  const clothingColor = prng.pick(profile.clothingColors, profile.clothingColors[0]);
  const shoeColor = prng.pick(profile.shoeColors, profile.shoeColors[0]);
  const glassesColor = prng.pick(profile.glassesColors, profile.glassesColors[0]);
  const accessoryColor = prng.pick(profile.accessoryColors, profile.accessoryColors[0]);
  const inkColor = prng.pick(profile.inkColors, profile.inkColors[0]);

  return {
    renderMode: 'characterColor',
    framing: isFullBody ? 'figure' : 'portrait',
    bodyType,
    bodyScale: 0,
    pose,
    handGesture: isFullBody ? 'auto' : 'relaxed',
    face,
    hair,
    eyes,
    brows,
    nose,
    mouth,
    cheek,
    clothing,
    shoes,
    accessories,
    skinColor,
    hairColor,
    clothingColor,
    shoeColor,
    glassesColor,
    accessoryColor,
    inkColor,
    headTilt: 0,
    spineLean: 0,
    armSpread: 0,
  };
}

export function renderCharacterSvgPortrait(params: {
  styleId: CharacterSvgStyleId;
  seed: string;
  framing: PortraitFraming;
  renderMode?: PortraitRenderMode;
  headTilt?: number;
  showGuides?: boolean;
  backgroundColor?: string;
  overrides?: CharacterSvgOverrides;
}): CharacterSvgRenderOutput {
  const {
    styleId,
    seed,
    framing,
    renderMode = 'archival-color',
    headTilt = 0,
    showGuides = false,
    backgroundColor,
    overrides = {},
  } = params;

  const isFullBody = framing === 'full-body' || framing === 'three-quarter';
  const defaults = resolveCharacterSvgDefaults(styleId, seed, framing);
  const mode = mapRenderMode(renderMode);

  const resolved: CharacterSvgResolvedTraits = {
    ...defaults,
    renderMode: mode,
    framing: isFullBody ? 'figure' : 'portrait',
    bodyType: overrides.bodyType ?? defaults.bodyType,
    bodyScale: overrides.bodyScale ?? defaults.bodyScale,
    pose: isFullBody ? (overrides.pose ?? defaults.pose) : 'standingCalm',
    handGesture: isFullBody ? (overrides.handGesture ?? defaults.handGesture) : 'relaxed',
    face: overrides.face ?? defaults.face,
    hair: overrides.hair ?? defaults.hair,
    eyes: overrides.eyes ?? defaults.eyes,
    brows: overrides.brows ?? defaults.brows,
    nose: overrides.nose ?? defaults.nose,
    mouth: overrides.mouth ?? defaults.mouth,
    cheek: overrides.cheek ?? defaults.cheek,
    clothing: overrides.clothing ?? defaults.clothing,
    shoes: overrides.shoes ?? defaults.shoes,
    accessories: overrides.accessories ?? defaults.accessories,
    skinColor: (overrides.skinColor ?? defaults.skinColor).replace(/^#/, ''),
    hairColor: (overrides.hairColor ?? defaults.hairColor).replace(/^#/, ''),
    clothingColor: (overrides.clothingColor ?? defaults.clothingColor).replace(/^#/, ''),
    shoeColor: (overrides.shoeColor ?? defaults.shoeColor).replace(/^#/, ''),
    glassesColor: (overrides.glassesColor ?? defaults.glassesColor).replace(/^#/, ''),
    accessoryColor: (overrides.accessoryColor ?? defaults.accessoryColor).replace(/^#/, ''),
    inkColor: (overrides.inkColor ?? defaults.inkColor).replace(/^#/, ''),
    headTilt,
    spineLean: overrides.spineLean ?? 0,
    armSpread: isFullBody ? (overrides.armSpread ?? 0) : 0,
  };

  const palette = resolveCharacterPalette({
    mode: resolved.renderMode,
    skinColor: resolved.skinColor,
    hairColor: resolved.hairColor,
    clothingColor: resolved.clothingColor,
    shoeColor: resolved.shoeColor,
    glassesColor: resolved.glassesColor,
    accessoryColor: resolved.accessoryColor,
    inkColor: resolved.inkColor,
  });

  const hasHandheldProp = isFullBody && HANDHELD_PROPS.includes(resolved.accessories);
  const rig = getPoseRig(resolved.pose, {
    bodyType: resolved.bodyType,
    bodyScale: resolved.bodyScale,
    spineLean: isFullBody ? resolved.spineLean : resolved.spineLean * 0.45,
    headTilt: resolved.headTilt,
    armSpread: resolved.armSpread,
    handGesture: resolved.handGesture,
    hasHandheldProp,
  });

  const headTransform = `translate(${rig.headOffset.x.toFixed(1)}, ${rig.headOffset.y.toFixed(1)}) rotate(${rig.headRotation.toFixed(1)} 100 120)`;

  const hairBackLayer = `<g transform="${headTransform}">${renderHairBack(resolved.hair, palette)}</g>`;

  const headGroup = `<g transform="${headTransform}">
    ${renderHeadAccessoryBack(resolved.accessories, palette)}
    ${renderEars(palette)}
    ${renderFaceBase(resolved.face, palette)}
    ${renderCheek(resolved.cheek, palette)}
    ${renderBrows(resolved.brows, palette)}
    ${renderEyes(resolved.eyes, palette)}
    ${renderNose(resolved.nose, palette)}
    ${renderMouth(resolved.mouth, palette)}
    ${renderHairFront(resolved.hair, palette)}
    ${renderHeadAccessoryFront(resolved.accessories, palette)}
  </g>`;

  const viewBox =
    framing === 'headshot'
      ? '24 10 152 152'
      : framing === 'three-quarter'
        ? '-56 4 312 290'
        : isFullBody
          ? '-72 4 344 348'
          : '0 0 200 200';

  const bgRect = backgroundColor
    ? `<rect x="-200" y="-200" width="800" height="800" fill="${backgroundColor}" />`
    : '';

  const innerSvg = `
    ${bgRect}
    ${hairBackLayer}
    ${isFullBody ? renderLegsSkin(rig, palette) : ''}
    ${isFullBody ? renderShoes(resolved.shoes, rig, palette) : ''}
    ${renderNeckBase(palette, rig.neckTop, rig.neckBase, rig.metrics.neckScale)}
    ${renderClothing(resolved.clothing, rig, palette, !isFullBody)}
    ${renderBodyAccessory(resolved.accessories, rig, palette, !isFullBody)}
    ${hasHandheldProp ? renderPropGripOverlay(rig, palette) : ''}
    ${headGroup}
    ${showGuides ? renderSkeletonGuides(rig, isFullBody) : ''}
  `;

  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">${innerSvg}</svg>`;
  const audit = auditAndNormalizeSvg(rawSvg);

  return {
    svg: audit.normalizedSvg || rawSvg,
    innerSvg,
    viewBox,
    resolvedTraits: resolved,
    audit,
  };
}

/**
 * Layer 3 (Fixed Person -> Vary Styling Parameters) for Studio Ink styles.
 * Keeps identity traits (face, eyes, brows, nose, mouth, cheek, skinColor, hairColor, bodyType)
 * strictly fixed while varying hairstyle, wardrobe, colorway, accessories, footwear, and posture.
 */
export function varyCharacterSvgStylingTraits(params: {
  styleId: CharacterSvgStyleId;
  seed: string;
  framing: PortraitFraming;
  currentOverrides?: CharacterSvgOverrides;
  pins?: AtelierPinConfig;
  rng?: () => number;
}): CharacterSvgOverrides {
  const { styleId, framing, currentOverrides = {}, pins, rng = Math.random } = params;
  const profile = getCharacterSvgProfile(styleId);
  const isFullBody = framing === 'full-body' || framing === 'three-quarter';

  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
  const next: CharacterSvgOverrides = { ...currentOverrides };

  if (!pins?.pinHair) {
    next.hair = pick(profile.hairs);
  }
  if (!pins?.pinWardrobe) {
    next.clothing = pick(profile.clothings);
    if (isFullBody) {
      next.shoes = pick(profile.shoes);
    }
  }
  if (!pins?.pinColorway) {
    next.clothingColor = pick(profile.clothingColors);
    next.shoeColor = pick(profile.shoeColors);
    next.accessoryColor = pick(profile.accessoryColors);
    next.glassesColor = pick(profile.glassesColors);
  }
  if (!pins?.pinAccessories) {
    const pool = isFullBody ? profile.figureAccessories : profile.portraitAccessories;
    next.accessories = rng() < 0.22 ? 'none' : pick(pool);
  }
  if (!pins?.pinPose && isFullBody) {
    next.pose = pick(profile.poses);
    next.handGesture = 'auto';
  }

  return next;
}
