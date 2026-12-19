import {
  ANIME_CEL_HARMONIES,
  ANIME_HAIR_TONES,
  ANIME_IRIS_TONES,
  ANIME_SKIN_TONES,
  CITYPOP_HARMONIES,
  COLOR_SWATCH_LIBRARY,
  FLAT_MODERN_HARMONIES,
  INK_BW_HARMONIES,
  LIGNE_CLAIRE_HARMONIES,
  getRegionDefinition,
  getStyleDefinition,
  getSubRegionsForGroup,
  type RegionColorHarmony,
  type RegionDefinition,
  type StyleDefinition,
} from '../../character-data';
import {
  getEngineCapabilityContract,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  isPartAllowedForPose,
  resolveSafePoseForEngine,
} from '../core/capabilities';
import { isPoseCompatibleWithProp } from '../core/compatibility';
import {
  createSeededRng,
  generateSeedToken,
  pickWeightedWithRng,
  pickWithRng,
  type SeededRng,
} from '../core/generator';
import { CATEGORY_MANIFEST, PARTS_BY_CATEGORY } from '../registry/catalogRegistry';
import {
  getArtEngineDescriptor,
  isPartAllowedForEngine,
  isPartCompatibleWithCharacter,
  isStyleSupportedForEngine,
} from '../registry/engineRegistry';
import { EMOTION_MACRO_MAP } from '../renderers/editorial/headParts';
import type {
  ArtEngineDescriptor,
  ArtEngineId,
  BodyPoseId,
  BodySilhouetteId,
  CategoryId,
  CharacterColorMap,
  EmotionMacroId,
  FigureCharacter,
  PartDefinition,
  RegionGroupId,
  RegionId,
  StyleId,
} from '../types';
import { isPartMatchingStyle, isPartNativeToRegion } from './styleApplicator';

export interface RegionRollTarget {
  group?: RegionGroupId;
  subRegionId?: RegionId | 'all' | null;
  styleId?: StyleId | null;
  /** 可选确定性生成种子 */
  seed?: string;
}

const WARDROBE_STYLE_CATEGORIES: ReadonlySet<CategoryId> = new Set([
  'innerTop',
  'outerwear',
  'bottoms',
  'socks',
  'shoes',
  'eyewear',
  'headwear',
  'neckBag',
  'prop',
]);

const DEFAULT_CHANCES: Partial<Record<CategoryId, number>> = {
  outerwear: 0.58,
  socks: 0.35,
  eyewear: 0.32,
  headwear: 0.26,
  neckBag: 0.42,
  prop: 0.38,
  cheek: 0.44,
};

function getNativeHarmoniesForEngine(engineSpec: ArtEngineDescriptor): RegionColorHarmony[] | null {
  switch (engineSpec.nativeColorMode) {
    case 'anime-cel':
      return ANIME_CEL_HARMONIES;
    case 'ink-bw':
      return INK_BW_HARMONIES;
    case 'ligne-claire':
      return LIGNE_CLAIRE_HARMONIES;
    case 'flat-modern':
      return FLAT_MODERN_HARMONIES;
    case 'citypop':
      return CITYPOP_HARMONIES;
    case 'regional':
    default:
      return null;
  }
}

function pickWeightedPart(
  candidates: readonly PartDefinition[],
  region: RegionDefinition,
  styleDef: StyleDefinition | null,
  engineSpec: ArtEngineDescriptor,
  rng: SeededRng
): PartDefinition {
  const nativeBoost = region.randomProfile.nativeWeightMultiplier ?? 2.6;
  const styleBoost = styleDef?.styleWeightMultiplier ?? 4.2;

  return pickWeightedWithRng(
    candidates,
    (part) => {
      const baseWeight = part.weight ?? 1;
      let multiplier = 1;
      if (styleDef) {
        multiplier = isPartMatchingStyle(part, styleDef.id) ? styleBoost : 1;
        if (engineSpec.supportsRegionSelector && isPartNativeToRegion(part, region.id)) {
          multiplier *= 1.25;
        }
      } else if (engineSpec.supportsRegionSelector && isPartNativeToRegion(part, region.id)) {
        multiplier = nativeBoost;
      }
      return Math.max(0.05, baseWeight * multiplier);
    },
    rng
  );
}

function getEligibleNonEmptyParts(
  category: CategoryId,
  region: RegionDefinition,
  styleDef: StyleDefinition | null,
  engineSpec: ArtEngineDescriptor
): PartDefinition[] {
  const engineId: ArtEngineId = engineSpec.id;
  const engineAllowed = PARTS_BY_CATEGORY[category].filter(
    (p) => !p.isNone && isPartAllowedForEngine(p, engineId)
  );
  const allNonEmpty =
    engineAllowed.length > 0
      ? engineAllowed
      : PARTS_BY_CATEGORY[category].filter((p) => !p.isNone);

  const isWardrobe = WARDROBE_STYLE_CATEGORIES.has(category);

  if (styleDef && isWardrobe) {
    const styleMatched = allNonEmpty.filter((p) => isPartMatchingStyle(p, styleDef.id));
    if (styleMatched.length > 0) {
      return styleMatched;
    }
    return allNonEmpty;
  }

  if (engineSpec.supportsRegionSelector) {
    const excluded = new Set(region.randomProfile.excludeInRandom?.[category] ?? []);
    const filtered = allNonEmpty.filter((p) => !excluded.has(p.id));
    return filtered.length > 0 ? filtered : allNonEmpty;
  }

  return allNonEmpty;
}

function rollPartId(
  category: CategoryId,
  region: RegionDefinition,
  styleDef: StyleDefinition | null,
  engineSpec: ArtEngineDescriptor,
  rng: SeededRng
): string {
  const isWardrobe = WARDROBE_STYLE_CATEGORIES.has(category);
  const chance =
    (styleDef && isWardrobe ? styleDef.partChances[category] : undefined) ??
    (engineSpec.supportsRegionSelector ? region.randomProfile.partChances[category] : undefined) ??
    DEFAULT_CHANCES[category];

  if (chance !== undefined) {
    if (rng() > chance) return 'none';
    const candidates = getEligibleNonEmptyParts(category, region, styleDef, engineSpec);
    return candidates.length > 0
      ? pickWeightedPart(candidates, region, styleDef, engineSpec, rng).id
      : 'none';
  }

  const all = PARTS_BY_CATEGORY[category].filter((p) => isPartAllowedForEngine(p, engineSpec.id));
  const poolBase = all.length > 0 ? all : PARTS_BY_CATEGORY[category];

  if (styleDef && isWardrobe) {
    const styleMatched = poolBase.filter((p) => !p.isNone && isPartMatchingStyle(p, styleDef.id));
    const pool = styleMatched.length > 0 ? styleMatched : poolBase.filter((p) => !p.isNone);
    return pickWeightedPart(pool.length > 0 ? pool : poolBase, region, styleDef, engineSpec, rng).id;
  }

  if (engineSpec.supportsRegionSelector) {
    const excluded = new Set(region.randomProfile.excludeInRandom?.[category] ?? []);
    const filtered = poolBase.filter((p) => !excluded.has(p.id));
    const pool = filtered.length > 0 ? filtered : poolBase;
    return pickWeightedPart(pool, region, null, engineSpec, rng).id;
  }

  return pickWeightedPart(poolBase, region, null, engineSpec, rng).id;
}

function rollCharacterColors(
  current: CharacterColorMap,
  locked: ReadonlySet<CategoryId>,
  region: RegionDefinition,
  styleDef: StyleDefinition | null,
  engineSpec: ArtEngineDescriptor,
  rng: SeededRng
): CharacterColorMap {
  const next = { ...current };
  const { randomProfile } = region;

  if (engineSpec.nativeColorMode === 'ink-bw') {
    if (!locked.has('silhouette') && !locked.has('headShape')) {
      next.skin = '#FAF9F5';
    }
    if (!locked.has('hair')) next.hair = '#141416';
    if (!locked.has('eyes')) next.iris = '#141416';
    if (!locked.has('mouth')) next.lips = '#141416';
  } else if (engineSpec.nativeColorMode === 'anime-cel') {
    if (!locked.has('silhouette') && !locked.has('headShape')) {
      next.skin = pickWithRng(ANIME_SKIN_TONES, rng);
    }
    if (!locked.has('hair')) next.hair = pickWithRng(ANIME_HAIR_TONES, rng);
    if (!locked.has('eyes')) next.iris = pickWithRng(ANIME_IRIS_TONES, rng);
    if (!locked.has('mouth')) next.lips = '#E88B92';
  } else {
    if (!locked.has('silhouette') && !locked.has('headShape')) {
      next.skin = pickWithRng(
        engineSpec.supportsRegionSelector && randomProfile.skinTones.length > 0
          ? randomProfile.skinTones
          : COLOR_SWATCH_LIBRARY.skin,
        rng
      );
    }
    if (!locked.has('hair')) {
      next.hair = pickWithRng(
        engineSpec.supportsRegionSelector && randomProfile.hairTones.length > 0
          ? randomProfile.hairTones
          : COLOR_SWATCH_LIBRARY.hair,
        rng
      );
    }
    if (!locked.has('eyes')) {
      next.iris =
        engineSpec.nativeColorMode === 'citypop' || engineSpec.nativeColorMode === 'ligne-claire'
          ? '#151412'
          : pickWithRng(
              engineSpec.supportsRegionSelector && randomProfile.irisTones.length > 0
                ? randomProfile.irisTones
                : COLOR_SWATCH_LIBRARY.iris,
              rng
            );
    }
    if (!locked.has('mouth')) {
      next.lips = pickWithRng(
        engineSpec.supportsRegionSelector && randomProfile.lipTones.length > 0
          ? randomProfile.lipTones
          : COLOR_SWATCH_LIBRARY.lips,
        rng
      );
    }
  }

  const engineHarmonies = getNativeHarmoniesForEngine(engineSpec);
  const harmonyPool =
    engineHarmonies && engineHarmonies.length > 0
      ? engineHarmonies
      : styleDef && styleDef.wardrobeHarmonies.length > 0
        ? styleDef.wardrobeHarmonies
        : randomProfile.wardrobeHarmonies;

  const harmony = harmonyPool.length > 0 ? pickWithRng(harmonyPool, rng) : null;

  if (harmony) {
    if (!locked.has('innerTop')) {
      next.topPrimary = harmony.topPrimary;
      next.topSecondary = harmony.topSecondary;
    }
    if (!locked.has('outerwear')) {
      next.outerPrimary = harmony.outerPrimary;
      next.outerSecondary = harmony.outerSecondary;
    }
    if (!locked.has('bottoms')) {
      next.bottomsPrimary = harmony.bottomsPrimary;
      next.bottomsSecondary = harmony.bottomsSecondary;
    }
    if (!locked.has('shoes')) {
      next.shoesPrimary = harmony.shoesPrimary;
      next.shoesSecondary = harmony.shoesSecondary;
    }
    if (
      !locked.has('eyewear') &&
      !locked.has('headwear') &&
      !locked.has('neckBag') &&
      !locked.has('prop')
    ) {
      next.accentPrimary = harmony.accentPrimary;
      next.accentSecondary = harmony.accentSecondary;
    }
  }

  return next;
}

function resolveTargetRegion(
  current: FigureCharacter,
  rng: SeededRng,
  target?: RegionRollTarget
): RegionDefinition {
  if (target?.subRegionId && target.subRegionId !== 'all') {
    return getRegionDefinition(target.subRegionId);
  }
  if (target?.subRegionId === 'all' || target?.group) {
    const group = target?.group ?? current.regionGroup;
    const subs = getSubRegionsForGroup(group);
    return subs.length > 0 ? pickWithRng(subs, rng) : getRegionDefinition(current.regionId);
  }
  return getRegionDefinition(current.regionId);
}

/**
 * 确定性智能角色生成引擎（Seed × ArtEngine × Region × Style）。
 */
export function smartRandomizeCharacter(
  current: FigureCharacter,
  locked: ReadonlySet<CategoryId> = new Set(),
  target?: RegionRollTarget
): FigureCharacter {
  const engineSpec = getArtEngineDescriptor(current.artEngine);
  const seedPrefix = engineSpec.supportsRegionSelector
    ? (target?.group ?? current.regionGroup).slice(0, 2)
    : engineSpec.id.slice(0, 2);
  const seed = (target?.seed?.trim() || generateSeedToken(seedPrefix)).slice(0, 32);

  const requestedStyle: StyleId =
    target?.styleId !== undefined && target.styleId !== null
      ? target.styleId
      : current.styleId ?? 'all';
  const resolvedStyleId: StyleId = isStyleSupportedForEngine(engineSpec.id, requestedStyle)
    ? requestedStyle
    : 'all';

  const rng = createSeededRng(
    `${engineSpec.id}|${seed}|${target?.group ?? current.regionGroup}|${resolvedStyleId}`
  );
  const region = resolveTargetRegion(current, rng, target);
  const contract = getEngineCapabilityContract(engineSpec.id);
  const styleDef = getStyleDefinition(resolvedStyleId);
  const parts = { ...current.parts };

  if (!locked.has('silhouette')) {
    parts.silhouette = rollPartId('silhouette', region, null, engineSpec, rng) as BodySilhouetteId;
  }
  if (!locked.has('pose')) {
    parts.pose = rollPartId('pose', region, null, engineSpec, rng) as BodyPoseId;
  } else {
    parts.pose = resolveSafePoseForEngine(engineSpec.id, parts.pose, parts.prop !== 'none');
  }
  if (!locked.has('headShape')) {
    parts.headShape = rollPartId('headShape', region, null, engineSpec, rng);
  }
  if (!locked.has('emotion')) {
    const emo = rollPartId('emotion', region, null, engineSpec, rng) as EmotionMacroId;
    const macro = EMOTION_MACRO_MAP[emo];
    parts.emotion = emo;
    if (!locked.has('eyes')) parts.eyes = macro.eyes;
    if (!locked.has('brows')) parts.brows = macro.brows;
    if (!locked.has('mouth')) parts.mouth = macro.mouth;
  } else {
    if (!locked.has('eyes')) parts.eyes = rollPartId('eyes', region, null, engineSpec, rng);
    if (!locked.has('brows')) parts.brows = rollPartId('brows', region, null, engineSpec, rng);
    if (!locked.has('mouth')) parts.mouth = rollPartId('mouth', region, null, engineSpec, rng);
  }
  if (!locked.has('nose')) parts.nose = rollPartId('nose', region, null, engineSpec, rng);
  if (!locked.has('hair')) parts.hair = rollPartId('hair', region, null, engineSpec, rng);

  if (!locked.has('innerTop')) parts.innerTop = rollPartId('innerTop', region, styleDef, engineSpec, rng);
  if (!locked.has('outerwear')) parts.outerwear = rollPartId('outerwear', region, styleDef, engineSpec, rng);
  if (!locked.has('bottoms')) parts.bottoms = rollPartId('bottoms', region, styleDef, engineSpec, rng);
  if (!locked.has('socks')) parts.socks = rollPartId('socks', region, styleDef, engineSpec, rng);
  if (!locked.has('shoes')) parts.shoes = rollPartId('shoes', region, styleDef, engineSpec, rng);
  if (!locked.has('eyewear')) parts.eyewear = rollPartId('eyewear', region, styleDef, engineSpec, rng);
  if (!locked.has('headwear')) parts.headwear = rollPartId('headwear', region, styleDef, engineSpec, rng);
  if (!locked.has('neckBag')) parts.neckBag = rollPartId('neckBag', region, styleDef, engineSpec, rng);

  if (!locked.has('cheek')) {
    const allowFacialHair =
      engineSpec.id !== 'anime-cel' && isFacialHairAllowedForParts(parts);
    const rolledCheek = rollPartId('cheek', region, null, engineSpec, rng);
    if (!allowFacialHair && isFacialHairPart(rolledCheek)) {
      const nonBeardCandidates = getEligibleNonEmptyParts('cheek', region, null, engineSpec).filter(
        (p) => !isFacialHairPart(p.id)
      );
      parts.cheek =
        nonBeardCandidates.length > 0 && rng() < 0.55
          ? pickWeightedPart(nonBeardCandidates, region, null, engineSpec, rng).id
          : 'none';
    } else {
      parts.cheek = rolledCheek;
    }
  } else if (isFacialHairPart(parts.cheek) && !isFacialHairAllowedForParts(parts)) {
    parts.cheek = 'none';
  }

  if (!locked.has('prop')) {
    if (!isPoseCompatibleWithProp(parts.pose)) {
      parts.prop = 'none';
    } else {
      parts.prop = rollPartId('prop', region, styleDef, engineSpec, rng);
    }
  }

  return {
    ...current,
    seed,
    regionGroup: region.group,
    regionId: region.id,
    styleId: styleDef ? styleDef.id : 'all',
    updatedAt: new Date().toISOString(),
    customPose:
      contract.supportsCustomPoseRig && locked.has('pose') ? (current.customPose ?? null) : null,
    parts,
    colors: rollCharacterColors(current.colors, locked, region, styleDef, engineSpec, rng),
  };
}

export function generateCharacterFromSeed(
  current: FigureCharacter,
  seed: string,
  locked: ReadonlySet<CategoryId> = new Set(),
  target?: Omit<RegionRollTarget, 'seed'>
): FigureCharacter {
  return smartRandomizeCharacter(current, locked, {
    ...target,
    seed,
  });
}

export function randomizeSingleCategory(
  current: FigureCharacter,
  category: CategoryId
): FigureCharacter {
  const rng = Math.random;
  const engineSpec = getArtEngineDescriptor(current.artEngine);
  const region = getRegionDefinition(current.regionId);
  const effectiveStyleId: StyleId = isStyleSupportedForEngine(engineSpec.id, current.styleId)
    ? current.styleId
    : 'all';
  const styleDef = WARDROBE_STYLE_CATEGORIES.has(category)
    ? getStyleDefinition(effectiveStyleId)
    : null;
  const parts = { ...current.parts };
  const colors = { ...current.colors };

  const rawList = PARTS_BY_CATEGORY[category].filter(
    (p) => isPartAllowedForEngine(p, engineSpec.id) && isPartAllowedForPose(p, parts.pose)
  );
  const compatibleList = rawList.filter((p) => isPartCompatibleWithCharacter(p, current, engineSpec.id));
  const effectiveList = compatibleList.length > 0 ? compatibleList : rawList;
  const list = effectiveList.length > 0 ? effectiveList : PARTS_BY_CATEGORY[category];
  const currentId = parts[category];

  let pool: PartDefinition[];
  if (styleDef) {
    const styleOthers = list.filter((p) => p.id !== currentId && isPartMatchingStyle(p, styleDef.id));
    pool = styleOthers.length > 0 ? styleOthers : list.filter((p) => p.id !== currentId);
  } else if (engineSpec.supportsRegionSelector) {
    const excluded = new Set(region.randomProfile.excludeInRandom?.[category] ?? []);
    const regionalOthers = list.filter((p) => p.id !== currentId && !excluded.has(p.id));
    pool = regionalOthers.length > 0 ? regionalOthers : list.filter((p) => p.id !== currentId);
  } else {
    pool = list.filter((p) => p.id !== currentId);
  }

  if (
    category === 'cheek' &&
    (engineSpec.id === 'anime-cel' || !isFacialHairAllowedForParts(parts))
  ) {
    const filtered = pool.filter((p) => !isFacialHairPart(p.id));
    if (filtered.length > 0) {
      pool = filtered;
    }
  }

  const picked =
    pool.length > 0 ? pickWeightedPart(pool, region, styleDef, engineSpec, rng) : list[0];

  if (category === 'emotion') {
    const macro = EMOTION_MACRO_MAP[picked.id as EmotionMacroId];
    parts.emotion = macro.id;
    parts.eyes = macro.eyes;
    parts.brows = macro.brows;
    parts.mouth = macro.mouth;
  } else {
    (parts as Record<string, string>)[category] = picked.id;
  }

  if (isFacialHairPart(parts.cheek) && !isFacialHairAllowedForParts(parts)) {
    parts.cheek = 'none';
  }

  const meta = CATEGORY_MANIFEST[category];
  const engineHarmonies = getNativeHarmoniesForEngine(engineSpec);
  const harmonySource =
    engineHarmonies && engineHarmonies.length > 0
      ? engineHarmonies
      : styleDef && styleDef.wardrobeHarmonies.length > 0
        ? styleDef.wardrobeHarmonies
        : null;
  const pickedHarmony = harmonySource ? pickWithRng(harmonySource, rng) : null;

  for (const slotDef of meta.colorSlots) {
    if (slotDef.slot === 'skin') continue;
    if (engineSpec.nativeColorMode === 'ink-bw') {
      if (slotDef.slot === 'hair' || slotDef.slot === 'iris' || slotDef.slot === 'lips') {
        colors[slotDef.slot] = '#141416';
      } else if (pickedHarmony && slotDef.slot in pickedHarmony) {
        colors[slotDef.slot] = pickedHarmony[slotDef.slot as keyof RegionColorHarmony];
      }
      continue;
    }

    if (slotDef.slot === 'hair' && region.randomProfile.hairTones.length > 0) {
      colors.hair = pickWithRng(region.randomProfile.hairTones, rng);
    } else if (slotDef.slot === 'iris') {
      colors.iris =
        engineSpec.nativeColorMode === 'citypop' || engineSpec.nativeColorMode === 'ligne-claire'
          ? '#151412'
          : pickWithRng(
              region.randomProfile.irisTones.length > 0
                ? region.randomProfile.irisTones
                : COLOR_SWATCH_LIBRARY.iris,
              rng
            );
    } else if (slotDef.slot === 'lips' && region.randomProfile.lipTones.length > 0) {
      colors.lips = pickWithRng(region.randomProfile.lipTones, rng);
    } else if (pickedHarmony && slotDef.slot in pickedHarmony) {
      colors[slotDef.slot] = pickedHarmony[slotDef.slot as keyof RegionColorHarmony];
    } else {
      colors[slotDef.slot] = pickWithRng(COLOR_SWATCH_LIBRARY[slotDef.slot], rng);
    }
  }

  return {
    ...current,
    updatedAt: new Date().toISOString(),
    ...(category === 'pose' ? { customPose: null } : {}),
    parts,
    colors,
  };
}
