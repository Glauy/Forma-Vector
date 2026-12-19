import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../../core/layerManager';
import { shouldKeepInnerSleeveBehindVest } from '../../core/capabilities';
import {
  renderHmArm,
  renderHmGroundAndBlob,
  renderHmGuides,
  renderHmHand,
  renderHmLegs,
  renderHmTorsoAndNeck,
  type HmRenderContext,
} from './hmAnatomy';
import {
  renderHmEyewear,
  renderHmHeadwear,
  renderHmNeckBag,
  renderHmProp,
} from './hmAccessories';
import { resolveFlatModernPalette } from './hmColorizer';
import {
  renderHmBrows,
  renderHmCheek,
  renderHmEyes,
  renderHmHairBack,
  renderHmHairFront,
  renderHmHeadBase,
  renderHmMouth,
  renderHmNose,
} from './hmHead';
import { solveFlatModernRig } from './hmRig';
import {
  renderHmBottoms,
  renderHmInnerTopBody,
  renderHmInnerTopSleeve,
  renderHmOuterwearBack,
  renderHmOuterwearFront,
  renderHmOuterwearSleeve,
  renderHmShoes,
  renderHmSocks,
} from './hmWardrobe';
import type {
  CategoryId,
  ComposedFigureOutput,
  EyeGazeOffset,
  FigureCharacter,
} from '../../types';

export interface FlatModernComposeOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  interactive?: boolean;
  highlightedCategory?: CategoryId | null;
}

function buildHmHighlightOverlay(category: CategoryId, ctx: HmRenderContext): string {
  const { rig, clipPrefix } = ctx;
  const hlCtx: HmRenderContext = { ...ctx, clipPrefix: `${clipPrefix}-hmhl` };
  const chunks: string[] = [];
  const headWrap = (m: string) =>
    m.trim() ? (rig.headTransformAttr ? `<g${rig.headTransformAttr}>${m}</g>` : m) : '';

  switch (category) {
    case 'silhouette':
      chunks.push(renderHmLegs(hlCtx), renderHmTorsoAndNeck(hlCtx));
      break;
    case 'pose':
      chunks.push(renderHmArm('left', hlCtx), renderHmArm('right', hlCtx));
      break;
    case 'emotion':
      chunks.push(
        headWrap(renderHmEyes(hlCtx)),
        headWrap(renderHmBrows(hlCtx)),
        headWrap(renderHmMouth(hlCtx))
      );
      break;
    case 'headShape':
      chunks.push(headWrap(renderHmHeadBase(hlCtx)));
      break;
    case 'eyes':
      chunks.push(headWrap(renderHmEyes(hlCtx)));
      break;
    case 'brows':
      chunks.push(headWrap(renderHmBrows(hlCtx)));
      break;
    case 'nose':
      chunks.push(headWrap(renderHmNose(hlCtx)));
      break;
    case 'mouth':
      chunks.push(headWrap(renderHmMouth(hlCtx)));
      break;
    case 'cheek':
      chunks.push(headWrap(renderHmCheek(hlCtx)));
      break;
    case 'hair':
      chunks.push(headWrap(renderHmHairBack(hlCtx)), headWrap(renderHmHairFront(hlCtx)));
      break;
    case 'innerTop':
      chunks.push(
        renderHmInnerTopSleeve('left', hlCtx),
        renderHmInnerTopSleeve('right', hlCtx),
        renderHmInnerTopBody(hlCtx)
      );
      break;
    case 'outerwear':
      chunks.push(
        renderHmOuterwearBack(hlCtx),
        renderHmOuterwearSleeve('left', hlCtx),
        renderHmOuterwearSleeve('right', hlCtx),
        renderHmOuterwearFront(hlCtx)
      );
      break;
    case 'bottoms':
      chunks.push(renderHmBottoms(hlCtx));
      break;
    case 'socks':
      chunks.push(renderHmSocks(hlCtx));
      break;
    case 'shoes':
      chunks.push(renderHmShoes(hlCtx));
      break;
    case 'eyewear':
      chunks.push(headWrap(renderHmEyewear(hlCtx)));
      break;
    case 'headwear':
      chunks.push(headWrap(renderHmHeadwear(hlCtx)));
      break;
    case 'neckBag':
      chunks.push(renderHmNeckBag(hlCtx));
      break;
    case 'prop':
      chunks.push(renderHmProp(hlCtx));
      break;
  }

  return buildContourHighlightOverlay(chunks, `${clipPrefix}-hmhl-tint`, 2.0);
}

/**
 * Full-Body Modern Flat Vector Multi-Plane Compositor.
 * Powered by the unified 2.5D Layer Manager (engine/core/layerManager.ts).
 */
export function composeFlatModernFigure(
  character: FigureCharacter,
  options: FlatModernComposeOptions = {}
): ComposedFigureOutput {
  const rig = solveFlatModernRig(character);
  const palette = resolveFlatModernPalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: HmRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'hm',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderHmGroundAndBlob(ctx, Boolean(options.backdropColor)));

  layers.push('outerwearBack', renderHmOuterwearBack(ctx), 'outerwear');
  layers.push('hairBack', renderHmHairBack(ctx), 'hair', true);

  layers.push('legsBase', renderHmLegs(ctx), 'silhouette');
  layers.push('socks', renderHmSocks(ctx), 'socks');
  layers.push('torsoBase', renderHmTorsoAndNeck(ctx), 'silhouette');

  if (!rig.leftArmFront) {
    layers.push('armLeftBack', renderHmArm('left', ctx, false), 'pose');
    layers.push('armLeftBack', renderHmInnerTopSleeve('left', ctx), 'innerTop');
    layers.push('armLeftBack', renderHmOuterwearSleeve('left', ctx), 'outerwear');
  }
  if (!rig.rightArmFront) {
    layers.push('armRightBack', renderHmArm('right', ctx, false), 'pose');
    layers.push('armRightBack', renderHmInnerTopSleeve('right', ctx), 'innerTop');
    layers.push('armRightBack', renderHmOuterwearSleeve('right', ctx), 'outerwear');
  }

  const keepShortSleeveBehindVest = shouldKeepInnerSleeveBehindVest(
    character.parts.innerTop,
    character.parts.outerwear
  );

  layers.push('bottoms', renderHmBottoms(ctx), 'bottoms');
  layers.push('shoesFront', renderHmShoes(ctx), 'shoes');
  layers.push('innerTop', renderHmInnerTopBody(ctx), 'innerTop');
  if (keepShortSleeveBehindVest && rig.leftArmFront) {
    layers.push('innerTop', renderHmInnerTopSleeve('left', ctx), 'innerTop');
  }
  if (keepShortSleeveBehindVest && rig.rightArmFront) {
    layers.push('innerTop', renderHmInnerTopSleeve('right', ctx), 'innerTop');
  }
  layers.push('outerwearFront', renderHmOuterwearFront(ctx), 'outerwear');

  if (rig.leftArmFront) {
    layers.push('armLeftFront', renderHmArm('left', ctx, false), 'pose');
    if (!keepShortSleeveBehindVest) {
      layers.push('innerLeftSleeveFront', renderHmInnerTopSleeve('left', ctx), 'innerTop');
    }
    layers.push('outerLeftSleeveFront', renderHmOuterwearSleeve('left', ctx), 'outerwear');
  }
  const leftHandMode = rig.leftHandMode === 'grip' ? 'grip-back' : rig.leftHandMode;
  layers.push('handLeftFront', renderHmHand('left', rig.leftWrist, leftHandMode, ctx), 'pose');

  if (rig.rightArmFront) {
    layers.push('armRightFront', renderHmArm('right', ctx, false), 'pose');
    if (!keepShortSleeveBehindVest) {
      layers.push('innerRightSleeveFront', renderHmInnerTopSleeve('right', ctx), 'innerTop');
    }
    layers.push('outerRightSleeveFront', renderHmOuterwearSleeve('right', ctx), 'outerwear');
  }
  const rightHandMode = rig.rightHandMode === 'grip' ? 'grip-back' : rig.rightHandMode;
  layers.push('handRightFront', renderHmHand('right', rig.rightWrist, rightHandMode, ctx), 'pose');

  layers.push('neckBag', renderHmNeckBag(ctx), 'neckBag');

  layers.push('headBase', renderHmHeadBase(ctx), 'headShape', true);
  layers.push('faceFeatures', renderHmCheek(ctx), 'cheek', true);
  layers.push('faceFeatures', renderHmEyes(ctx), 'eyes', true);
  layers.push('faceFeatures', renderHmBrows(ctx), 'brows', true);
  layers.push('faceFeatures', renderHmNose(ctx), 'nose', true);
  layers.push('faceFeatures', renderHmMouth(ctx), 'mouth', true);
  layers.push('eyewear', renderHmEyewear(ctx), 'eyewear', true);
  layers.push('hairFront', renderHmHairFront(ctx), 'hair', true);
  layers.push('headwear', renderHmHeadwear(ctx), 'headwear', true);

  if (character.parts.prop !== 'none') {
    layers.push('prop', renderHmProp(ctx), 'prop');
    if (rig.rightHandMode === 'grip') {
      layers.push(
        'handRightOverlay',
        renderHmHand('right', rig.rightWrist, 'grip-front', ctx),
        'prop'
      );
    }
  }

  if (options.showGuides) {
    layers.push('guides', renderHmGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildHmHighlightOverlay(options.highlightedCategory, ctx)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}
