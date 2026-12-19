import { createAvatar, type Style, type StyleOptions } from '@dicebear/core';
import * as lorelei from '@dicebear/lorelei';
import * as micah from '@dicebear/micah';
import * as notionists from '@dicebear/notionists';
import * as openPeeps from '@dicebear/open-peeps';
import { notionColorStyle } from './notionColorStyle';
import { scopeSvgIds } from '../vector-core/svgIdScope';
import { auditAndNormalizeSvg } from '../vector-core/svgNormalizer';
import type {
  AtelierPinConfig,
  ExternalTraitsMap,
  PortraitRenderMode,
  PortraitStyleId,
} from '../../types/portrait';
import type { SvgAuditReport } from '../../types/vector-core';

/**
 * Isolated external & DiceBear-compatible style boundary.
 * Only modules inside `src/lib/dicebear/*` are allowed to import `@dicebear/*`.
 * Domain layers, Studio Ink, and VectorCore stay 100% decoupled from DiceBear runtime internals.
 */

export type DiceBearStyleId =
  | 'notion-color'
  | 'notionists'
  | 'open-peeps'
  | 'micah'
  | 'lorelei';

export type ExternalTraitGroup = 'face' | 'hair' | 'wardrobe' | 'accessories';

export interface ExternalTraitDescriptor {
  key: string;
  kind: 'variant' | 'color';
  group: ExternalTraitGroup;
  isIdentityTrait: boolean;
  optionalProbabilityKey?: string;
  options: string[];
}

export interface DiceBearRenderOutput {
  svg: string;
  innerSvg: string;
  viewBox: string;
  resolvedTraits: Record<string, string | undefined>;
  audit: SvgAuditReport;
}

const STYLE_MAP: Record<DiceBearStyleId, Style<Record<string, unknown>>> = {
  'notion-color': notionColorStyle as unknown as Style<Record<string, unknown>>,
  notionists: notionists as unknown as Style<Record<string, unknown>>,
  'open-peeps': openPeeps as unknown as Style<Record<string, unknown>>,
  micah: micah as unknown as Style<Record<string, unknown>>,
  lorelei: lorelei as unknown as Style<Record<string, unknown>>,
};

export function isDiceBearStyleId(styleId?: PortraitStyleId): styleId is DiceBearStyleId {
  return (
    styleId === 'notion-color' ||
    styleId === 'notionists' ||
    styleId === 'open-peeps' ||
    styleId === 'micah' ||
    styleId === 'lorelei'
  );
}

interface TraitMetaRule {
  group: ExternalTraitGroup;
  isIdentityTrait: boolean;
  optionalProbabilityKey?: string;
}

const TRAIT_RULES: Record<DiceBearStyleId, Record<string, TraitMetaRule>> = {
  'notion-color': {
    eyes: { group: 'face', isIdentityTrait: true },
    brows: { group: 'face', isIdentityTrait: true },
    nose: { group: 'face', isIdentityTrait: true },
    mouth: { group: 'face', isIdentityTrait: true },
    cheek: { group: 'face', isIdentityTrait: true },
    skinColor: { group: 'face', isIdentityTrait: true },
    inkColor: { group: 'face', isIdentityTrait: true },
    hair: { group: 'hair', isIdentityTrait: false },
    hairColor: { group: 'hair', isIdentityTrait: false },
    clothing: { group: 'wardrobe', isIdentityTrait: false },
    clothingColor: { group: 'wardrobe', isIdentityTrait: false },
    glasses: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'glassesProbability',
    },
    glassesColor: { group: 'accessories', isIdentityTrait: false },
    accessories: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'accessoriesProbability',
    },
    accessoryColor: { group: 'accessories', isIdentityTrait: false },
  },
  notionists: {
    eyes: { group: 'face', isIdentityTrait: true },
    brows: { group: 'face', isIdentityTrait: true },
    nose: { group: 'face', isIdentityTrait: true },
    lips: { group: 'face', isIdentityTrait: true },
    beard: {
      group: 'face',
      isIdentityTrait: true,
      optionalProbabilityKey: 'beardProbability',
    },
    hair: { group: 'hair', isIdentityTrait: false },
    body: { group: 'wardrobe', isIdentityTrait: false },
    bodyIcon: {
      group: 'wardrobe',
      isIdentityTrait: false,
      optionalProbabilityKey: 'bodyIconProbability',
    },
    glasses: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'glassesProbability',
    },
    gesture: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'gestureProbability',
    },
  },
  'open-peeps': {
    face: { group: 'face', isIdentityTrait: true },
    facialHair: {
      group: 'face',
      isIdentityTrait: true,
      optionalProbabilityKey: 'facialHairProbability',
    },
    skinColor: { group: 'face', isIdentityTrait: true },
    head: { group: 'hair', isIdentityTrait: false },
    headContrastColor: { group: 'hair', isIdentityTrait: false },
    clothingColor: { group: 'wardrobe', isIdentityTrait: false },
    accessories: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'accessoriesProbability',
    },
    mask: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'maskProbability',
    },
  },
  micah: {
    baseColor: { group: 'face', isIdentityTrait: true },
    ears: { group: 'face', isIdentityTrait: true },
    eyes: { group: 'face', isIdentityTrait: true },
    eyebrows: { group: 'face', isIdentityTrait: true },
    eyeShadowColor: { group: 'face', isIdentityTrait: true },
    nose: { group: 'face', isIdentityTrait: true },
    mouth: { group: 'face', isIdentityTrait: true },
    facialHair: {
      group: 'face',
      isIdentityTrait: true,
      optionalProbabilityKey: 'facialHairProbability',
    },
    hair: {
      group: 'hair',
      isIdentityTrait: false,
      optionalProbabilityKey: 'hairProbability',
    },
    hairColor: { group: 'hair', isIdentityTrait: false },
    shirt: { group: 'wardrobe', isIdentityTrait: false },
    shirtColor: { group: 'wardrobe', isIdentityTrait: false },
    glasses: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'glassesProbability',
    },
    glassesColor: { group: 'accessories', isIdentityTrait: false },
    earrings: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'earringsProbability',
    },
    earringColor: { group: 'accessories', isIdentityTrait: false },
  },
  lorelei: {
    head: { group: 'face', isIdentityTrait: true },
    eyes: { group: 'face', isIdentityTrait: true },
    eyebrows: { group: 'face', isIdentityTrait: true },
    nose: { group: 'face', isIdentityTrait: true },
    mouth: { group: 'face', isIdentityTrait: true },
    freckles: { group: 'face', isIdentityTrait: true, optionalProbabilityKey: 'frecklesProbability' },
    beard: { group: 'face', isIdentityTrait: true, optionalProbabilityKey: 'beardProbability' },
    skinColor: { group: 'face', isIdentityTrait: true },
    hair: { group: 'hair', isIdentityTrait: false },
    hairColor: { group: 'hair', isIdentityTrait: false },
    hairAccessories: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'hairAccessoriesProbability',
    },
    glasses: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'glassesProbability',
    },
    earrings: {
      group: 'accessories',
      isIdentityTrait: false,
      optionalProbabilityKey: 'earringsProbability',
    },
  },
};

const CURATED_COLOR_FALLBACKS: Record<string, string[]> = {
  skinColor: ['f7e5d7', 'f2d3bc', 'e5b896', 'c68c64', '8d583b', 'ffffff'],
  baseColor: ['fdece2', 'f9c9b6', 'e8bba0', 'c99270', 'ac6651', '77311d'],
  hairColor: ['1c1b20', '3c2a21', '6e452e', '9a6b43', '4b5563', 'b84a39'],
  headContrastColor: ['1c1b20', '3c2a21', '724133', '4a6052', '294b8e', 'b84a39'],
  clothingColor: ['294b8e', '3b5946', 'b84a39', 'c47c32', '5a4a68', '2a2c34', 'd9d0c1'],
  shirtColor: ['2c4c3b', '1e3a8a', 'c2410c', '7c3aed', 'f4d150', 'fc909f', '18181b', 'ffffff'],
  glassesColor: ['18181b', '78350f', '1d4ed8', 'b91c1c', '57534e'],
  earringColor: ['f4d150', 'ffffff', '18181b', 'fc909f', '9287ff', '6bd9e9'],
};

const schemaCache = new Map<DiceBearStyleId, ExternalTraitDescriptor[]>();

export function getDiceBearStyleSchema(styleId: DiceBearStyleId): ExternalTraitDescriptor[] {
  const cached = schemaCache.get(styleId);
  if (cached) return cached;

  const style = STYLE_MAP[styleId];
  const rules = TRAIT_RULES[styleId];
  const properties = (style.schema?.properties ?? {}) as Record<
    string,
    {
      type?: string;
      items?: { type?: string; enum?: unknown[]; pattern?: string };
      default?: unknown;
    }
  >;

  const descriptors: ExternalTraitDescriptor[] = [];

  for (const [key, rule] of Object.entries(rules)) {
    const prop = properties[key];
    if (!prop) continue;

    if (prop.type === 'array' && Array.isArray(prop.items?.enum)) {
      descriptors.push({
        key,
        kind: 'variant',
        group: rule.group,
        isIdentityTrait: rule.isIdentityTrait,
        optionalProbabilityKey: rule.optionalProbabilityKey,
        options: prop.items.enum.map(String),
      });
    } else if (
      prop.type === 'array' &&
      typeof prop.items?.pattern === 'string' &&
      prop.items.pattern.includes('a-fA-F0-9')
    ) {
      const schemaDefaults = Array.isArray(prop.default)
        ? prop.default.map((c) => String(c).replace(/^#/, '')).filter((c) => c !== 'transparent')
        : [];
      const presets =
        key === 'baseColor'
          ? CURATED_COLOR_FALLBACKS.baseColor
          : schemaDefaults.length >= 3
            ? schemaDefaults
            : CURATED_COLOR_FALLBACKS[key] ?? schemaDefaults;
      descriptors.push({
        key,
        kind: 'color',
        group: rule.group,
        isIdentityTrait: rule.isIdentityTrait,
        options: presets,
      });
    }
  }

  schemaCache.set(styleId, descriptors);
  return descriptors;
}

function normalizeHexNoHash(hex: string): string {
  return hex.replace(/^#/, '').trim();
}

function applyRenderModeToSvg(svg: string, renderMode: PortraitRenderMode): string {
  if (renderMode === 'archival-color') return svg;
  if (renderMode === 'clay-mono') {
    return svg.replace(
      /<svg\b([^>]*)>/i,
      '<svg$1><g style="filter: saturate(0.08) brightness(1.04) contrast(0.95);">'
    ).replace(/<\/svg>\s*$/i, '</g></svg>');
  }
  return svg.replace(
    /<svg\b([^>]*)>/i,
    '<svg$1><g style="filter: grayscale(1) contrast(1.45) brightness(1.12);">'
  ).replace(/<\/svg>\s*$/i, '</g></svg>');
}

export function renderDiceBearPortrait(params: {
  styleId: DiceBearStyleId;
  seed: string;
  traits?: ExternalTraitsMap;
  backgroundColor?: string;
  headTilt?: number;
  renderMode?: PortraitRenderMode;
}): DiceBearRenderOutput {
  const {
    styleId,
    seed,
    traits = {},
    backgroundColor,
    headTilt = 0,
    renderMode = 'archival-color',
  } = params;

  const style = STYLE_MAP[styleId];
  const defaultScale =
    styleId === 'notion-color'
      ? 100
      : styleId === 'open-peeps'
        ? 92
        : styleId === 'micah'
          ? 94
          : 96;

  const options: Record<string, unknown> = {
    seed,
    rotate: headTilt,
    scale: defaultScale,
    randomizeIds: false,
  };

  if (backgroundColor && backgroundColor !== 'transparent') {
    options.backgroundColor = [normalizeHexNoHash(backgroundColor)];
  }

  for (const [key, value] of Object.entries(traits)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    options[key] = value;
  }

  const avatar = createAvatar(style, options as StyleOptions<Record<string, unknown>>);
  const json = avatar.toJson();
  const styledRawSvg = applyRenderModeToSvg(json.svg, renderMode);

  // Deterministic scope hash prevents `#viewboxMask` & internal mask collisions across styles/cards
  let hash = 2166136261;
  const scopeInput = `${styleId}:${seed}:${renderMode}`;
  for (let i = 0; i < scopeInput.length; i++) {
    hash ^= scopeInput.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const styledSvg = scopeSvgIds(styledRawSvg, `db_${(hash >>> 0).toString(36)}`);

  // Route external SVG through our own domain-agnostic VectorCore SvgNormalizer
  const audit = auditAndNormalizeSvg(styledSvg);

  const viewBoxMatch = styledSvg.match(/viewBox="([^"]+)"/i);
  const viewBox = viewBoxMatch?.[1] ?? '0 0 600 600';
  const innerSvg = styledSvg
    .replace(/^[\s\S]*?<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/i, '');

  const resolvedTraits: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(json.extra)) {
    if (typeof v === 'string') {
      resolvedTraits[k] = v.replace(/^#/, '');
    } else if (v === undefined) {
      resolvedTraits[k] = undefined;
    }
  }

  return {
    svg: styledSvg,
    innerSvg,
    viewBox,
    resolvedTraits,
    audit,
  };
}

function pickRandomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * LEVEL 3 for External Engine Styles:
 * Keeps all Identity/Face traits fixed (via the original Seed + preserved face overrides)
 * and randomizes ONLY mutable styling traits (hair, wardrobe color, accessories),
 * respecting opt-in AtelierPinConfig.
 */
export function varyDiceBearStylingTraits(
  styleId: DiceBearStyleId,
  currentTraits: ExternalTraitsMap = {},
  pins: AtelierPinConfig
): ExternalTraitsMap {
  const descriptors = getDiceBearStyleSchema(styleId);
  const next: ExternalTraitsMap = { ...currentTraits };

  for (const desc of descriptors) {
    if (desc.isIdentityTrait) continue;

    if (desc.group === 'hair' && pins.pinHair) continue;
    if (desc.group === 'wardrobe' && (pins.pinWardrobe || pins.pinColorway)) continue;
    if (desc.group === 'accessories' && pins.pinAccessories) continue;

    if (desc.kind === 'variant' && desc.options.length > 0) {
      if (desc.optionalProbabilityKey) {
        // Optional trait probability: keep hair almost always present, accessories balanced
        const appearChance =
          desc.key === 'hair'
            ? 0.96
            : desc.key === 'mask'
              ? 0.08
              : desc.key === 'gesture'
                ? 0.34
                : 0.42;
        if (Math.random() < appearChance) {
          next[desc.key] = [pickRandomItem(desc.options)];
          next[desc.optionalProbabilityKey] = 100;
        } else {
          delete next[desc.key];
          next[desc.optionalProbabilityKey] = 0;
        }
      } else {
        next[desc.key] = [pickRandomItem(desc.options)];
      }
    } else if (desc.kind === 'color' && desc.options.length > 0) {
      // Preserve natural hair color when varying parameters unless explicitly re-colored
      if (desc.key === 'hairColor') continue;
      next[desc.key] = [pickRandomItem(desc.options)];
    }
  }

  return next;
}

export interface OpenPeepsHeadBundleParams {
  head: string;
  face: string;
  facialHair?: string;
  accessories?: string;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  inkColor: string;
}

export interface OpenPeepsHeadBundleOutput {
  headSvg: string;
  faceSvg: string;
  facialHairSvg: string;
  accessoriesSvg: string;
}

const VALID_OP_HEADS = new Set<string>(
  ((openPeeps.schema?.properties?.head as { items?: { enum?: string[] } } | undefined)?.items?.enum) ?? []
);
const VALID_OP_FACES = new Set<string>(
  ((openPeeps.schema?.properties?.face as { items?: { enum?: string[] } } | undefined)?.items?.enum) ?? []
);
const VALID_OP_FACIAL_HAIR = new Set<string>(
  ((openPeeps.schema?.properties?.facialHair as { items?: { enum?: string[] } } | undefined)?.items?.enum) ?? []
);
const VALID_OP_ACCESSORIES = new Set<string>(
  ((openPeeps.schema?.properties?.accessories as { items?: { enum?: string[] } } | undefined)?.items?.enum) ?? []
);

const GRAY_CONTRAST_HEADS = new Set(['grayBun', 'grayMedium', 'grayShort']);

/**
 * Extracts official Pablo Stanley Open Peeps SVG layers (head/hair silhouette, face, facialHair,
 * accessories) in canonical 704x704 coordinates without the DiceBear fixed bust body.
 * Keeps each layer separate so hover-highlight & direct layer clicking stay 100% intact.
 */
export function renderOpenPeepsHeadBundle(
  params: OpenPeepsHeadBundleParams
): OpenPeepsHeadBundleOutput {
  const safeHead = VALID_OP_HEADS.has(params.head) ? params.head : 'short1';
  const safeFace = VALID_OP_FACES.has(params.face) ? params.face : 'calm';
  const hasFacialHair = Boolean(params.facialHair && VALID_OP_FACIAL_HAIR.has(params.facialHair));
  const hasAccessories = Boolean(params.accessories && VALID_OP_ACCESSORIES.has(params.accessories));

  const skinHex = normalizeHexNoHash(params.skinColor || 'ffffff');
  const rawHairHex = normalizeHexNoHash(params.hairColor || '111111');
  const inkHex = normalizeHexNoHash(params.inkColor || '111111');
  const clothHex = normalizeHexNoHash(params.clothingColor || '213B34');

  // Preserve subtle two-tone hair contrast on gray* / bangs / cornrows when hair is near-black
  const isNearBlackHair = rawHairHex.toLowerCase() === '111111' || rawHairHex.toLowerCase() === '000000';
  const contrastHex = GRAY_CONTRAST_HEADS.has(safeHead)
    ? isNearBlackHair
      ? '9CA3AF'
      : rawHairHex
    : isNearBlackHair
      ? '2C1B18'
      : rawHairHex;

  const rawSvg = createAvatar(openPeeps as Style<Record<string, unknown>>, {
    seed: `op-${safeHead}-${safeFace}`,
    head: [safeHead],
    face: [safeFace],
    facialHair: hasFacialHair ? [params.facialHair!] : ['chin'],
    facialHairProbability: hasFacialHair ? 100 : 0,
    accessories: hasAccessories ? [params.accessories!] : ['glasses'],
    accessoriesProbability: hasAccessories ? 100 : 0,
    maskProbability: 0,
    skinColor: [skinHex],
    headContrastColor: [contrastHex],
    clothingColor: [clothHex],
    randomizeIds: false,
  } as StyleOptions<Record<string, unknown>>).toString();

  const idxHead = rawSvg.indexOf('<g transform="matrix(.99789 0 0 1 156 62)">');
  const idxFace = rawSvg.indexOf('<g transform="translate(315 248)">');
  const idxFacial = rawSvg.indexOf('<g transform="translate(279 400)">');
  const idxMask = rawSvg.indexOf('<g transform="translate(179 343)">');
  const idxAcc = rawSvg.indexOf('<g transform="translate(203 303)">');
  const idxEnd = rawSvg.lastIndexOf('</g></svg>');

  const inkTarget = `#${inkHex}`;
  const facialTarget = isNearBlackHair ? inkTarget : `#${rawHairHex}`;

  const recolorInk = (markup: string, target: string) =>
    markup
      .replace(/fill="#000(?:000)?"/gi, `fill="${target}"`)
      .replace(/fill="#231f20"/gi, `fill="${target}"`);

  const headSvg =
    idxHead !== -1 && idxFace > idxHead
      ? recolorInk(rawSvg.slice(idxHead, idxFace), inkTarget)
      : '';
  const faceSvg =
    idxFace !== -1 && idxFacial > idxFace
      ? recolorInk(rawSvg.slice(idxFace, idxFacial), inkTarget)
      : '';
  const facialHairSvg =
    hasFacialHair && idxFacial !== -1 && idxMask > idxFacial
      ? recolorInk(rawSvg.slice(idxFacial, idxMask), facialTarget)
      : '';
  const accessoriesSvg =
    hasAccessories && idxAcc !== -1 && idxEnd > idxAcc
      ? recolorInk(rawSvg.slice(idxAcc, idxEnd), inkTarget)
      : '';

  return {
    headSvg,
    faceSvg,
    facialHairSvg,
    accessoriesSvg,
  };
}

