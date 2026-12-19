import {
  EAR_JEWELRY_COMPONENTS,
  EYEWEAR_COMPONENTS as BASE_EYEWEAR_COMPONENTS,
  HAND_PROP_COMPONENTS as BASE_HAND_PROP_COMPONENTS,
  HEADWEAR_COMPONENTS,
  NECKWEAR_COMPONENTS,
} from '../../data/portrait/accessories';
import {
  EXTENDED_EYEWEAR_COMPONENTS,
  EXTENDED_HAND_PROP_COMPONENTS,
} from '../../data/portrait/accessoriesExtended';
import { resolveBodyMetrics } from '../../data/portrait/bodyMetrics';
import {
  BLUSH_COMPONENTS,
  BROWS_COMPONENTS,
  EYES_COMPONENTS,
  HEAD_SHAPE_COMPONENTS,
  MOUTH_COMPONENTS,
  NOSE_COMPONENTS,
} from '../../data/portrait/faceAndMakeup';
import {
  HAIR_BACK_COMPONENTS as BASE_HAIR_BACK_COMPONENTS,
  HAIR_FRONT_COMPONENTS,
} from '../../data/portrait/hairstyles';
import { EXTENDED_HAIR_BACK_COMPONENTS } from '../../data/portrait/hairstylesExtended';
import { POSE_COMPONENTS as BASE_POSE_COMPONENTS } from '../../data/portrait/poses';
import { EXTENDED_POSE_COMPONENTS } from '../../data/portrait/posesExtended';
import {
  FOOTWEAR_COMPONENTS,
  GARMENT_COMPONENTS as BASE_GARMENT_COMPONENTS,
} from '../../data/portrait/wardrobe';
import { EXTENDED_GARMENT_COMPONENTS } from '../../data/portrait/wardrobeExtended';
import { assembleVectorBlueprint, VectorRegistry } from '../../lib/vector-core/assembler';
import type {
  PortraitDnaRecord,
  PortraitFraming,
  PortraitPalette,
  PortraitRenderMode,
  PortraitStagePaper,
} from '../../types/portrait';
import type { AssembledVectorDocument, AssemblyBlueprint, ViewBoxSpec } from '../../types/vector-core';

export const ALL_POSE_COMPONENTS = [...BASE_POSE_COMPONENTS, ...EXTENDED_POSE_COMPONENTS];
export const ALL_HAIR_BACK_COMPONENTS = [
  ...BASE_HAIR_BACK_COMPONENTS,
  ...EXTENDED_HAIR_BACK_COMPONENTS,
];
export const ALL_GARMENT_COMPONENTS = [
  ...BASE_GARMENT_COMPONENTS,
  ...EXTENDED_GARMENT_COMPONENTS,
];
export const ALL_EYEWEAR_COMPONENTS = [
  ...BASE_EYEWEAR_COMPONENTS,
  ...EXTENDED_EYEWEAR_COMPONENTS,
];
export const ALL_HAND_PROP_COMPONENTS = [
  ...BASE_HAND_PROP_COMPONENTS,
  ...EXTENDED_HAND_PROP_COMPONENTS,
];

export const PORTRAIT_SLOT_ORDER: string[] = [
  'bg-aura',
  'pose-back-arm',
  'headwear-back',
  'hair-back',
  'body-legs',
  'footwear',
  'body-torso',
  'garment-base',
  'head-base',
  'face-features',
  'garment-collar',
  'accessory-neck',
  'accessory-ear',
  'accessory-eyewear',
  'hair-front',
  'accessory-headwear',
  'hand-prop-back',
  'pose-front-arm',
  'hand-prop-front',
];

export const PORTRAIT_REGISTRY = new VectorRegistry().registerMany([
  ...ALL_POSE_COMPONENTS,
  ...HEAD_SHAPE_COMPONENTS,
  ...EYES_COMPONENTS,
  ...BROWS_COMPONENTS,
  ...NOSE_COMPONENTS,
  ...MOUTH_COMPONENTS,
  ...BLUSH_COMPONENTS,
  ...ALL_HAIR_BACK_COMPONENTS,
  ...HAIR_FRONT_COMPONENTS,
  ...ALL_GARMENT_COMPONENTS,
  ...FOOTWEAR_COMPONENTS,
  ...ALL_EYEWEAR_COMPONENTS,
  ...HEADWEAR_COMPONENTS,
  ...EAR_JEWELRY_COMPONENTS,
  ...NECKWEAR_COMPONENTS,
  ...ALL_HAND_PROP_COMPONENTS,
]);

export function getViewBoxForFraming(framing: PortraitFraming): ViewBoxSpec {
  switch (framing) {
    case 'headshot':
      return { minX: 76, minY: 40, width: 248, height: 274 };
    case 'three-quarter':
      return { minX: 16, minY: 18, width: 368, height: 442 };
    case 'full-body':
      return { minX: -52, minY: 14, width: 504, height: 676 };
    case 'bust':
    default:
      return { minX: 44, minY: 24, width: 312, height: 416 };
  }
}

export function getPaperBackgroundHex(paper: PortraitStagePaper, tint: string): string {
  switch (paper) {
    case 'archival':
      return tint;
    case 'ivory':
      return '#FBF8F1';
    case 'blueprint':
      return '#E5ECF4';
    case 'stark':
      return '#FFFFFF';
  }
}

export function resolvePaletteForRenderMode(
  palette: PortraitPalette,
  renderMode: PortraitRenderMode = 'archival-color'
): PortraitPalette {
  if (renderMode === 'clay-mono') {
    return {
      ...palette,
      skinBase: '#F3F0EA',
      skinShadow: '#DDD7CC',
      inkColor: '#292724',
      hairBase: '#DED8CE',
      hairHighlight: '#EEECE6',
      garmentPrimary: '#E7E2D8',
      garmentSecondary: '#F8F6F2',
      accentColor: '#C5BDB0',
      backdropTint: '#EFECE6',
    };
  }
  if (renderMode === 'line-sketch') {
    return {
      ...palette,
      skinBase: '#FFFFFF',
      skinShadow: '#F4F4F5',
      inkColor: '#141418',
      hairBase: '#FFFFFF',
      hairHighlight: '#E4E4E7',
      garmentPrimary: '#FFFFFF',
      garmentSecondary: '#FFFFFF',
      accentColor: '#141418',
      backdropTint: '#FFFFFF',
    };
  }
  return palette;
}

export function buildPortraitBlueprint(record: PortraitDnaRecord): AssemblyBlueprint {
  const { selections, palette, parameters } = record;
  const renderMode: PortraitRenderMode = parameters.renderMode ?? 'archival-color';
  const resolvedPalette = resolvePaletteForRenderMode(palette, renderMode);
  const neckwearId = selections.neckwearId || 'neckwear-none';
  const footwearId = selections.footwearId || 'shoes-minimal-sneakers';
  const bodyMetrics = resolveBodyMetrics(parameters.bodyBuild);
  const bodyTransform =
    bodyMetrics.torsoScaleX === 1
      ? undefined
      : {
          x: 200 * (1 - bodyMetrics.torsoScaleX),
          y: 0,
          scaleX: bodyMetrics.torsoScaleX,
          scaleY: 1,
        };

  return {
    id: `blueprint-${record.id}`,
    title: record.name,
    domain: 'portrait-dna',
    viewBox: record.viewBox ?? getViewBoxForFraming(parameters.framing),
    slotOrder: PORTRAIT_SLOT_ORDER,
    backgroundColor: getPaperBackgroundHex(parameters.paperStock, resolvedPalette.backdropTint),
    globalParameters: {
      renderMode,
      bodyBuild: bodyMetrics.id,
      inkWeight: parameters.inkWeight,
      expressionWarmth: parameters.expressionWarmth,
      shadeContrast: renderMode === 'line-sketch' ? 0 : parameters.shadeContrast,
      hairVolume: parameters.hairVolume,
      skinBase: resolvedPalette.skinBase,
      skinShadow: resolvedPalette.skinShadow,
      inkColor: resolvedPalette.inkColor,
      hairBase: resolvedPalette.hairBase,
      hairHighlight: resolvedPalette.hairHighlight,
      garmentPrimary: resolvedPalette.garmentPrimary,
      garmentSecondary: resolvedPalette.garmentSecondary,
      accentColor: resolvedPalette.accentColor,
    },
    instances: [
      {
        instanceId: 'pose-root',
        componentId: selections.poseId,
        label: 'Body Pose & Limbs',
        visible: true,
        localTransform: bodyTransform,
      },
      {
        instanceId: 'footwear-layer',
        componentId: footwearId,
        label: 'Footwear',
        visible: true,
        localTransform: bodyTransform,
      },
      {
        instanceId: 'garment-torso',
        componentId: selections.garmentId,
        label: 'Garment & Lapels',
        visible: true,
        localTransform: bodyTransform,
      },
      {
        instanceId: 'neckwear-layer',
        componentId: neckwearId,
        label: 'Neckwear & Brooches',
        visible: neckwearId !== 'neckwear-none',
        parentInstanceId: 'pose-root',
        parentAnchorId: 'neck-collar',
        selfAnchorId: 'collar',
      },
      {
        instanceId: 'head-root',
        componentId: selections.headShapeId,
        label: 'Head & Ears',
        visible: true,
        parentInstanceId: 'pose-root',
        parentAnchorId: 'neck-pivot',
        selfAnchorId: 'neck-socket',
        localTransform: {
          rotation: parameters.headTilt,
        },
      },
      {
        instanceId: 'hair-back-layer',
        componentId: selections.hairBackId,
        label: 'Hair Back Silhouette',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'head-center',
        selfAnchorId: 'head-center',
      },
      {
        instanceId: 'blush-layer',
        componentId: selections.blushId,
        label: 'Makeup & Cheek Detail',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'head-center',
        selfAnchorId: 'center',
      },
      {
        instanceId: 'eyes-layer',
        componentId: selections.eyesId,
        label: 'Eyes',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'eye-bridge',
        selfAnchorId: 'bridge',
      },
      {
        instanceId: 'brows-layer',
        componentId: selections.browsId,
        label: 'Eyebrows',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'eye-bridge',
        selfAnchorId: 'bridge',
      },
      {
        instanceId: 'nose-layer',
        componentId: selections.noseId,
        label: 'Nose',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'nose-anchor',
        selfAnchorId: 'bridge',
      },
      {
        instanceId: 'mouth-layer',
        componentId: selections.mouthId,
        label: 'Mouth',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'mouth-anchor',
        selfAnchorId: 'center',
      },
      {
        instanceId: 'ear-jewelry-layer',
        componentId: selections.earJewelryId,
        label: 'Ear Jewelry',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'head-center',
        selfAnchorId: 'head-center',
      },
      {
        instanceId: 'eyewear-layer',
        componentId: selections.eyewearId,
        label: 'Eyewear',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'eye-bridge',
        selfAnchorId: 'bridge',
      },
      {
        instanceId: 'hair-front-layer',
        componentId: selections.hairFrontId,
        label: 'Hair Front Fringe',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'head-center',
        selfAnchorId: 'head-center',
      },
      {
        instanceId: 'headwear-layer',
        componentId: selections.headwearId,
        label: 'Headwear & Hairpins',
        visible: true,
        parentInstanceId: 'head-root',
        parentAnchorId: 'head-center',
        selfAnchorId: 'head-center',
      },
      {
        instanceId: 'hand-prop-layer',
        componentId: selections.handPropId,
        label: 'Hand Prop',
        visible: selections.handPropId !== 'prop-none',
        parentInstanceId: 'pose-root',
        parentAnchorId: 'hand-grip',
        selfAnchorId: 'grip',
      },
    ],
  };
}

export function assemblePortraitDocument(record: PortraitDnaRecord): AssembledVectorDocument {
  const blueprint = buildPortraitBlueprint(record);
  return assembleVectorBlueprint(blueprint, PORTRAIT_REGISTRY);
}
