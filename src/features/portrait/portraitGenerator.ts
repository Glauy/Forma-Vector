import { PORTRAIT_PALETTES } from '../../data/portrait/palettes';
import { getStylePack, type PortraitStylePack } from '../../data/portrait/styles';
import {
  isCharacterSvgStyleId,
  varyCharacterSvgStylingTraits,
} from '../../lib/character-svg/adapter';
import {
  isDiceBearStyleId,
  varyDiceBearStylingTraits,
} from '../../lib/dicebear/adapter';
import type {
  AtelierPinConfig,
  PortraitBodyBuild,
  PortraitDnaRecord,
  PortraitPalette,
  PortraitSelections,
  PortraitStyleId,
} from '../../types/portrait';
import { createSeededRng, generateReadableSeed, pickSeeded } from '../../utils/seed';

export const DEFAULT_ATELIER_PINS: AtelierPinConfig = {
  pinHair: false,
  pinWardrobe: false,
  pinColorway: false,
  pinAccessories: false,
  pinPose: false,
};

/**
 * Structural compatibility tables ensuring anatomically & stylistically coherent pairings
 * for native VectorCore styles.
 */
const HAIR_FRONT_BY_BACK: Record<string, string[]> = {
  'hair-back-crop': ['hair-front-swept-part', 'hair-front-messy-wisps', 'hair-front-scholar-part'],
  'hair-back-french-bob': [
    'hair-front-blunt-bangs',
    'hair-front-air-bangs',
    'hair-front-curtain-locks',
  ],
  'hair-back-long-waves': [
    'hair-front-curtain-locks',
    'hair-front-swept-part',
    'hair-front-air-bangs',
  ],
  'hair-back-atelier-bun': [
    'hair-front-curtain-locks',
    'hair-front-swept-part',
    'hair-front-air-bangs',
  ],
  'hair-back-curly-halo': ['hair-front-curtain-locks', 'hair-front-messy-wisps'],
  'hair-back-wolf-mullet': [
    'hair-front-messy-wisps',
    'hair-front-curtain-locks',
    'hair-front-air-bangs',
  ],
  'hair-back-low-ponytail': [
    'hair-front-curtain-locks',
    'hair-front-air-bangs',
    'hair-front-swept-part',
  ],
  'hair-back-wavy-curtain': [
    'hair-front-curtain-locks',
    'hair-front-air-bangs',
    'hair-front-jade-locks',
  ],
  'hair-back-textured-quiff': ['hair-front-swept-part', 'hair-front-scholar-part'],
  'hair-back-ink-crop': ['hair-front-scholar-part', 'hair-front-swept-part', 'hair-front-messy-wisps'],
  'hair-back-ming-side-buns': [
    'hair-front-air-bangs',
    'hair-front-jade-locks',
    'hair-front-blunt-bangs',
  ],
  'hair-back-cloud-chignon': [
    'hair-front-republican-wave',
    'hair-front-jade-locks',
    'hair-front-curtain-locks',
  ],
  'hair-back-hime-long': [
    'hair-front-jade-locks',
    'hair-front-blunt-bangs',
    'hair-front-air-bangs',
  ],
  'hair-back-half-up': [
    'hair-front-air-bangs',
    'hair-front-jade-locks',
    'hair-front-curtain-locks',
  ],
  'hair-back-osmanthus-buns': [
    'hair-front-air-bangs',
    'hair-front-blunt-bangs',
    'hair-front-curtain-locks',
  ],
  'hair-back-high-ponytail': [
    'hair-front-curtain-locks',
    'hair-front-swept-part',
    'hair-front-air-bangs',
  ],
  'hair-back-republican-wave': ['hair-front-republican-wave', 'hair-front-jade-locks'],
  'hair-back-scholar-topknot': ['hair-front-scholar-part', 'hair-front-swept-part'],
  'hair-back-side-braid': [
    'hair-front-air-bangs',
    'hair-front-jade-locks',
    'hair-front-curtain-locks',
  ],
};

const SCHOLAR_AND_CROP_GARMENTS = new Set([
  'garment-scholar-robe',
  'garment-frog-coat',
  'garment-song-collar-robe',
  'garment-mandarin-shirt',
  'garment-song-blazer',
  'garment-zen-cross-top',
  'garment-kimono-wrap',
  'garment-studio-trench',
  'garment-ribbed-turtleneck',
  'garment-chore-jacket',
  'garment-bomber-jacket',
  'garment-knit-cardigan',
]);

const HEADWEAR_FOR_HAIR_BACK: Record<string, string[]> = {
  'hair-back-crop': ['headwear-wool-beret', 'headwear-knit-beanie', 'headwear-studio-headphones'],
  'hair-back-textured-quiff': ['headwear-studio-headphones'],
  'hair-back-ink-crop': [],
  'hair-back-french-bob': [
    'headwear-wool-beret',
    'headwear-knit-beanie',
    'headwear-studio-headphones',
  ],
  'hair-back-long-waves': ['headwear-wool-beret', 'headwear-studio-headphones'],
  'hair-back-wolf-mullet': ['headwear-knit-beanie', 'headwear-studio-headphones'],
  'hair-back-low-ponytail': ['headwear-wool-beret', 'headwear-pearl-comb', 'headwear-silk-ribbon'],
  'hair-back-wavy-curtain': ['headwear-wool-beret', 'headwear-pearl-comb', 'headwear-osmanthus-clip'],
  'hair-back-atelier-bun': ['headwear-pearl-comb', 'headwear-silk-ribbon', 'headwear-jade-hairpin'],
  'hair-back-curly-halo': [],
  'hair-back-ming-side-buns': ['headwear-osmanthus-clip', 'headwear-pearl-comb', 'headwear-jade-hairpin'],
  'hair-back-cloud-chignon': [
    'headwear-jade-hairpin',
    'headwear-pearl-comb',
    'headwear-osmanthus-clip',
  ],
  'hair-back-hime-long': ['headwear-osmanthus-clip', 'headwear-pearl-comb', 'headwear-silk-ribbon'],
  'hair-back-half-up': [
    'headwear-pearl-comb',
    'headwear-jade-hairpin',
    'headwear-osmanthus-clip',
    'headwear-silk-ribbon',
  ],
  'hair-back-osmanthus-buns': ['headwear-osmanthus-clip', 'headwear-silk-ribbon'],
  'hair-back-high-ponytail': ['headwear-silk-ribbon'],
  'hair-back-republican-wave': ['headwear-pearl-comb', 'headwear-wool-beret'],
  'hair-back-scholar-topknot': ['headwear-jade-crown', 'headwear-jade-hairpin'],
  'hair-back-side-braid': [
    'headwear-osmanthus-clip',
    'headwear-silk-ribbon',
    'headwear-pearl-comb',
  ],
};

const TILT_STEPS = [-6, -4, -2, 0, 2, 4, 6] as const;
const VOLUME_STEPS = [0.96, 0.98, 1.0, 1.02, 1.04, 1.06] as const;
const BODY_BUILDS: PortraitBodyBuild[] = ['slender', 'balanced', 'athletic', 'relaxed'];

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function getStylePalettes(pack: PortraitStylePack): PortraitPalette[] {
  const matched = PORTRAIT_PALETTES.filter((p) => pack.paletteIds.includes(p.id));
  return matched.length > 0 ? matched : PORTRAIT_PALETTES;
}

function getCompatibleGarments(pack: PortraitStylePack, hairBackId: string): string[] {
  if (
    hairBackId === 'hair-back-scholar-topknot' ||
    hairBackId === 'hair-back-crop' ||
    hairBackId === 'hair-back-textured-quiff' ||
    hairBackId === 'hair-back-ink-crop'
  ) {
    const filtered = pack.garmentIds.filter((id) => SCHOLAR_AND_CROP_GARMENTS.has(id));
    if (filtered.length > 0) return filtered;
  }
  return pack.garmentIds;
}

function getCompatibleHeadwear(pack: PortraitStylePack, hairBackId: string): string[] {
  const hairSupported = HEADWEAR_FOR_HAIR_BACK[hairBackId] ?? [];
  const styleAllowed = new Set(pack.headwearIds.filter((id) => id !== 'headwear-none'));
  return hairSupported.filter((id) => styleAllowed.has(id));
}

function getCompatibleNeckwear(pack: PortraitStylePack, garmentId: string): string[] {
  const base = pack.neckwearIds.filter((id) => id !== 'neckwear-none');
  if (garmentId === 'garment-ribbed-turtleneck') {
    return base.filter((id) => id !== 'neckwear-silk-scarf');
  }
  if (garmentId === 'garment-cloud-shawl' || garmentId === 'garment-mamian-set') {
    return base.filter((id) => id !== 'neckwear-ginkgo-brooch');
  }
  return base;
}

/**
 * LEVEL 2: Generate a brand-new, deterministic Character inside the chosen Style Pack.
 * Supports BOTH native VectorCore styles ('modern' | 'neo-chinese') AND external plugin
 * styles ('lorelei' | 'open-peeps'). Always reproducible from (styleId, seed).
 */
export function generateCharacterInStyle(
  current: PortraitDnaRecord,
  styleId: PortraitStyleId,
  seedInput?: string
): PortraitDnaRecord {
  const pack = getStylePack(styleId);
  const seed = seedInput?.trim() || generateReadableSeed(pack.seedPrefix);
  const rng = createSeededRng(`${pack.id}::${seed}`);
  const persona = pickSeeded(pack.personas, rng);
  const palette = pickSeeded(getStylePalettes(pack), rng);

  // Studio Ink parametric engine ('studio-oriental' | 'studio-modern')
  if (isCharacterSvgStyleId(pack.id)) {
    return {
      ...current,
      id: `draft-${pack.id}-${seed}`,
      seed,
      personaKey: persona.id,
      name: persona.name.en,
      archetype: persona.archetype.en,
      editorialNote: `Deterministic ${pack.name.en} character generated from seed "${seed}".`,
      lineage: pack.id,
      isCurated: false,
      palette,
      externalTraits: undefined,
      characterSvgOverrides: {},
      parameters: {
        ...current.parameters,
        headTilt: 0,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  // External schema-driven plugin style (Lorelei / Open Peeps)
  if (isDiceBearStyleId(pack.id)) {
    return {
      ...current,
      id: `draft-${pack.id}-${seed}`,
      seed,
      personaKey: persona.id,
      name: persona.name.en,
      archetype: persona.archetype.en,
      editorialNote: `Deterministic ${pack.name.en} character generated from seed "${seed}".`,
      lineage: pack.id,
      isCurated: false,
      palette,
      externalTraits: {},
      characterSvgOverrides: undefined,
      parameters: {
        ...current.parameters,
        headTilt: 0,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  // Native VectorCore style ('modern' | 'neo-chinese')
  const headShapeId = pickSeeded(pack.headIds, rng);
  const eyesId = pickSeeded(pack.eyeIds, rng);
  const browsId = pickSeeded(pack.browIds, rng);
  const noseId = pickSeeded(pack.noseIds, rng);
  const mouthId = pickSeeded(pack.mouthIds, rng);
  const blushId = rng() > 0.25 ? pickSeeded(pack.blushIds, rng) : 'blush-none';

  const hairBackId = pickSeeded(pack.hairBackIds, rng);
  const hairFrontPool = HAIR_FRONT_BY_BACK[hairBackId] ?? ['hair-front-curtain-locks'];
  const hairFrontId = pickSeeded(hairFrontPool, rng);

  const garmentId = pickSeeded(getCompatibleGarments(pack, hairBackId), rng);
  const footwearId = pickSeeded(pack.footwearIds, rng);

  const headwearPool = getCompatibleHeadwear(pack, hairBackId);
  const headwearId =
    headwearPool.length > 0 && rng() > 0.35 ? pickSeeded(headwearPool, rng) : 'headwear-none';

  const activeEyewear = pack.eyewearIds.filter((id) => id !== 'eyewear-none');
  const eyewearChance = pack.id === 'neo-chinese' ? 0.22 : 0.46;
  const eyewearId =
    activeEyewear.length > 0 && rng() < eyewearChance
      ? pickSeeded(activeEyewear, rng)
      : 'eyewear-none';

  const activeEar = pack.earJewelryIds.filter((id) => id !== 'ear-none');
  const isScholar =
    hairBackId === 'hair-back-scholar-topknot' ||
    hairBackId === 'hair-back-ink-crop' ||
    hairBackId === 'hair-back-textured-quiff';
  const earJewelryId =
    !isScholar && activeEar.length > 0 && rng() > 0.42
      ? pickSeeded(activeEar, rng)
      : 'ear-none';

  const neckwearPool = getCompatibleNeckwear(pack, garmentId);
  const neckwearId =
    neckwearPool.length > 0 && rng() > 0.46 ? pickSeeded(neckwearPool, rng) : 'neckwear-none';

  const activeProps = pack.propIds.filter((id) => id !== 'prop-none');
  const handPropId =
    activeProps.length > 0 && rng() > 0.34 ? pickSeeded(activeProps, rng) : 'prop-none';

  const poseId =
    handPropId !== 'prop-none' ? 'pose-holding-prop' : pickSeeded(pack.idlePoseIds, rng);

  const headTilt = pickSeeded([...TILT_STEPS], rng);
  const hairVolume = pickSeeded([...VOLUME_STEPS], rng);
  const bodyBuild = pickSeeded(BODY_BUILDS, rng);

  const selections: PortraitSelections = {
    poseId,
    headShapeId,
    eyesId,
    browsId,
    noseId,
    mouthId,
    blushId,
    hairBackId,
    hairFrontId,
    garmentId,
    footwearId,
    eyewearId,
    headwearId,
    earJewelryId,
    neckwearId,
    handPropId,
  };

  return {
    ...current,
    id: `draft-${pack.id}-${seed}`,
    seed,
    personaKey: persona.id,
    name: persona.name.en,
    archetype: persona.archetype.en,
    editorialNote: `Deterministic ${pack.name.en} persona generated from seed "${seed}".`,
    lineage: pack.id,
    isCurated: false,
    externalTraits: undefined,
    palette,
    selections,
    parameters: {
      ...current.parameters,
      headTilt,
      hairVolume,
      bodyBuild,
    },
    updatedAt: new Date().toISOString(),
  };
}

/**
 * LEVEL 3: Fixed Person — Randomize Mutable Styling & Appearance Parameters.
 * Works uniformly across BOTH engines:
 * - Native VectorCore: preserves face, skin & hair color; varies hair, wardrobe, footwear, colorway, accessories, pose & angle.
 * - External DiceBear: preserves identity traits (seed + face/eyes/mouth/skinColor); varies hair, clothing color & accessories.
 */
export function varyCharacterParameters(
  current: PortraitDnaRecord,
  pins: AtelierPinConfig = DEFAULT_ATELIER_PINS
): PortraitDnaRecord {
  const styleId: PortraitStyleId = current.lineage ?? 'studio-oriental';

  if (isCharacterSvgStyleId(styleId)) {
    const nextOverrides = varyCharacterSvgStylingTraits({
      styleId,
      seed: current.seed || current.id,
      framing: current.parameters.framing,
      currentOverrides: current.characterSvgOverrides,
      pins,
    });
    return {
      ...current,
      characterSvgOverrides: nextOverrides,
      parameters: {
        ...current.parameters,
        headTilt: pins.pinPose ? current.parameters.headTilt : pickRandom(TILT_STEPS),
      },
      updatedAt: new Date().toISOString(),
    };
  }

  if (isDiceBearStyleId(styleId)) {
    const nextTraits = varyDiceBearStylingTraits(styleId, current.externalTraits, pins);
    return {
      ...current,
      externalTraits: nextTraits,
      parameters: {
        ...current.parameters,
        headTilt: pins.pinPose ? current.parameters.headTilt : pickRandom(TILT_STEPS),
      },
      updatedAt: new Date().toISOString(),
    };
  }

  const pack = getStylePack(styleId);
  const { selections, palette, parameters } = current;

  const hairBackCandidates = pack.hairBackIds.filter((id) => id !== selections.hairBackId);
  const nextHairBack = pins.pinHair
    ? selections.hairBackId
    : hairBackCandidates.length > 0
      ? pickRandom(hairBackCandidates)
      : pickRandom(pack.hairBackIds);

  const frontPool = HAIR_FRONT_BY_BACK[nextHairBack] ?? ['hair-front-curtain-locks'];
  const nextHairFront = pins.pinHair ? selections.hairFrontId : pickRandom(frontPool);
  const nextHairVolume = pins.pinHair ? parameters.hairVolume : pickRandom(VOLUME_STEPS);

  const compatibleGarments = getCompatibleGarments(pack, nextHairBack);
  const garmentCandidates = compatibleGarments.filter((id) => id !== selections.garmentId);
  const nextGarment = pins.pinWardrobe
    ? selections.garmentId
    : garmentCandidates.length > 0
      ? pickRandom(garmentCandidates)
      : pickRandom(compatibleGarments);

  const nextFootwear = pins.pinWardrobe ? selections.footwearId : pickRandom(pack.footwearIds);

  const stylePalettes = getStylePalettes(pack);
  const otherPalettes = stylePalettes.filter((p) => p.id !== palette.id);
  const donorPalette = otherPalettes.length > 0 ? pickRandom(otherPalettes) : palette;
  const nextPalette: PortraitPalette = pins.pinColorway
    ? palette
    : {
        ...palette,
        garmentPrimary: donorPalette.garmentPrimary,
        garmentSecondary: donorPalette.garmentSecondary,
        accentColor: donorPalette.accentColor,
        backdropTint: donorPalette.backdropTint,
      };

  const headwearPool = getCompatibleHeadwear(pack, nextHairBack);
  const nextHeadwear = pins.pinAccessories
    ? selections.headwearId
    : headwearPool.length > 0 && Math.random() > 0.35
      ? pickRandom(headwearPool)
      : 'headwear-none';

  const activeEyewear = pack.eyewearIds.filter((id) => id !== 'eyewear-none');
  const eyewearChance = pack.id === 'neo-chinese' ? 0.2 : 0.44;
  const nextEyewear = pins.pinAccessories
    ? selections.eyewearId
    : activeEyewear.length > 0 && Math.random() < eyewearChance
      ? pickRandom(activeEyewear)
      : 'eyewear-none';

  const activeEar = pack.earJewelryIds.filter((id) => id !== 'ear-none');
  const isScholar =
    nextHairBack === 'hair-back-scholar-topknot' ||
    nextHairBack === 'hair-back-ink-crop' ||
    nextHairBack === 'hair-back-textured-quiff';
  const nextEarJewelry = pins.pinAccessories
    ? selections.earJewelryId
    : !isScholar && activeEar.length > 0 && Math.random() > 0.42
      ? pickRandom(activeEar)
      : 'ear-none';

  const neckwearPool = getCompatibleNeckwear(pack, nextGarment);
  const nextNeckwear = pins.pinAccessories
    ? selections.neckwearId
    : neckwearPool.length > 0 && Math.random() > 0.45
      ? pickRandom(neckwearPool)
      : 'neckwear-none';

  const activeProps = pack.propIds.filter((id) => id !== 'prop-none');
  const nextProp = pins.pinPose
    ? selections.handPropId
    : activeProps.length > 0 && Math.random() > 0.32
      ? pickRandom(activeProps)
      : 'prop-none';

  const nextPose = pins.pinPose
    ? selections.poseId
    : nextProp !== 'prop-none'
      ? 'pose-holding-prop'
      : pickRandom(pack.idlePoseIds);

  const nextHeadTilt = pins.pinPose ? parameters.headTilt : pickRandom(TILT_STEPS);

  return {
    ...current,
    palette: nextPalette,
    selections: {
      ...selections,
      poseId: nextPose,
      hairBackId: nextHairBack,
      hairFrontId: nextHairFront,
      garmentId: nextGarment,
      footwearId: nextFootwear,
      eyewearId: nextEyewear,
      headwearId: nextHeadwear,
      earJewelryId: nextEarJewelry,
      neckwearId: nextNeckwear,
      handPropId: nextProp,
    },
    parameters: {
      ...parameters,
      headTilt: nextHeadTilt,
      hairVolume: nextHairVolume,
    },
    updatedAt: new Date().toISOString(),
  };
}
