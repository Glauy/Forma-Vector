import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../../core/layerManager';
import {
  renderCpArm,
  renderCpGroundShadow,
  renderCpGuides,
  renderCpHand,
  renderCpLegs,
  renderCpTorsoAndNeck,
  type CpRenderContext,
} from './cpAnatomy';
import {
  renderCpEyewear,
  renderCpHeadwear,
  renderCpNeckBag,
  renderCpProp,
} from './cpAccessories';
import { resolveCityPopPalette } from './cpColorizer';
import {
  renderCpBrows,
  renderCpCheek,
  renderCpEyes,
  renderCpHairBack,
  renderCpHairFront,
  renderCpHeadBase,
  renderCpMouth,
  renderCpNose,
} from './cpHead';
import { solveCityPopRig } from './cpRig';
import {
  renderCpBottoms,
  renderCpInnerTopMerged,
  renderCpInnerTopSleeve,
  renderCpOuterwearBack,
  renderCpOuterwearMergedFront,
  renderCpOuterwearSleeve,
  renderCpShoes,
  renderCpSocks,
} from './cpWardrobe';
import type {
  CategoryId,
  ComposedFigureOutput,
  EyeGazeOffset,
  FigureCharacter,
} from '../../types';

export interface CityPopComposeOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  interactive?: boolean;
  highlightedCategory?: CategoryId | null;
}

function buildCpHighlightOverlay(category: CategoryId, ctx: CpRenderContext): string {
  const { rig, clipPrefix } = ctx;
  const hlCtx: CpRenderContext = { ...ctx, clipPrefix: `${clipPrefix}-cphl` };
  const chunks: string[] = [];
  const headWrap = (m: string) =>
    m.trim() ? (rig.headTransformAttr ? `<g${rig.headTransformAttr}>${m}</g>` : m) : '';

  switch (category) {
    case 'silhouette':
      chunks.push(renderCpLegs(hlCtx), renderCpTorsoAndNeck(hlCtx));
      break;
    case 'pose':
      chunks.push(renderCpArm('left', hlCtx), renderCpArm('right', hlCtx));
      break;
    case 'emotion':
      chunks.push(
        headWrap(renderCpEyes(hlCtx)),
        headWrap(renderCpBrows(hlCtx)),
        headWrap(renderCpMouth(hlCtx))
      );
      break;
    case 'headShape':
      chunks.push(headWrap(renderCpHeadBase(hlCtx)));
      break;
    case 'eyes':
      chunks.push(headWrap(renderCpEyes(hlCtx)));
      break;
    case 'brows':
      chunks.push(headWrap(renderCpBrows(hlCtx)));
      break;
    case 'nose':
      chunks.push(headWrap(renderCpNose(hlCtx)));
      break;
    case 'mouth':
      chunks.push(headWrap(renderCpMouth(hlCtx)));
      break;
    case 'cheek':
      chunks.push(headWrap(renderCpCheek(hlCtx)));
      break;
    case 'hair':
      chunks.push(headWrap(renderCpHairBack(hlCtx)), headWrap(renderCpHairFront(hlCtx)));
      break;
    case 'innerTop':
      chunks.push(
        renderCpInnerTopMerged(hlCtx),
        rig.leftArmFront ? renderCpInnerTopSleeve('left', hlCtx) : '',
        rig.rightArmFront ? renderCpInnerTopSleeve('right', hlCtx) : ''
      );
      break;
    case 'outerwear':
      chunks.push(
        renderCpOuterwearBack(hlCtx),
        renderCpOuterwearMergedFront(hlCtx),
        rig.leftArmFront ? renderCpOuterwearSleeve('left', hlCtx) : '',
        rig.rightArmFront ? renderCpOuterwearSleeve('right', hlCtx) : ''
      );
      break;
    case 'bottoms':
      chunks.push(renderCpBottoms(hlCtx));
      break;
    case 'socks':
      chunks.push(renderCpSocks(hlCtx));
      break;
    case 'shoes':
      chunks.push(renderCpShoes(hlCtx));
      break;
    case 'eyewear':
      chunks.push(headWrap(renderCpEyewear(hlCtx)));
      break;
    case 'headwear':
      chunks.push(headWrap(renderCpHeadwear(hlCtx)));
      break;
    case 'neckBag':
      chunks.push(renderCpNeckBag(hlCtx));
      break;
    case 'prop':
      chunks.push(renderCpProp(hlCtx));
      break;
  }

  return buildContourHighlightOverlay(chunks, `${clipPrefix}-cphl-tint`, 1.9);
}

/**
 * Full-Body City-Pop Editorial Compositor (都市漫志清线 · 6.0H 松弛落肩素体).
 * Powered by the unified 2.5D Layer Manager (engine/core/layerManager.ts).
 */
export function composeCityPopFigure(
  character: FigureCharacter,
  options: CityPopComposeOptions = {}
): ComposedFigureOutput {
  const rig = solveCityPopRig(character);
  const palette = resolveCityPopPalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: CpRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'cp',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderCpGroundShadow(ctx));

  layers.push('outerwearBack', renderCpOuterwearBack(ctx), 'outerwear');
  layers.push('hairBack', renderCpHairBack(ctx), 'hair', true);

  layers.push('legsBase', renderCpLegs(ctx), 'silhouette');
  layers.push('socks', renderCpSocks(ctx), 'socks');
  layers.push('torsoBase', renderCpTorsoAndNeck(ctx), 'silhouette');

  // 统一 Z-Plane 手掌契约：背侧裸臂不含手掌，双手始终落于袖口之后的 handLeftFront / handRightFront 平面
  if (!rig.leftArmFront) {
    layers.push('armLeftBack', renderCpArm('left', ctx, false), 'pose');
  }
  if (!rig.rightArmFront) {
    layers.push('armRightBack', renderCpArm('right', ctx, false), 'pose');
  }

  layers.push('bottoms', renderCpBottoms(ctx), 'bottoms');
  layers.push('shoesFront', renderCpShoes(ctx), 'shoes');
  layers.push('innerTop', renderCpInnerTopMerged(ctx), 'innerTop');
  layers.push('outerwearFront', renderCpOuterwearMergedFront(ctx), 'outerwear');

  if (rig.leftArmFront) {
    layers.push('armLeftFront', renderCpArm('left', ctx, false), 'pose');
    layers.push('innerLeftSleeveFront', renderCpInnerTopSleeve('left', ctx), 'innerTop');
    layers.push('outerLeftSleeveFront', renderCpOuterwearSleeve('left', ctx), 'outerwear');
  }
  const leftHandMode = rig.leftHandMode === 'grip' ? 'grip-back' : rig.leftHandMode;
  layers.push('handLeftFront', renderCpHand('left', rig.leftWrist, leftHandMode, ctx), 'pose');

  if (rig.rightArmFront) {
    layers.push('armRightFront', renderCpArm('right', ctx, false), 'pose');
    layers.push('innerRightSleeveFront', renderCpInnerTopSleeve('right', ctx), 'innerTop');
    layers.push('outerRightSleeveFront', renderCpOuterwearSleeve('right', ctx), 'outerwear');
  }
  const rightHandMode = rig.rightHandMode === 'grip' ? 'grip-back' : rig.rightHandMode;
  layers.push('handRightFront', renderCpHand('right', rig.rightWrist, rightHandMode, ctx), 'pose');

  layers.push('neckBag', renderCpNeckBag(ctx), 'neckBag');

  layers.push('headBase', renderCpHeadBase(ctx), 'headShape', true);
  layers.push('faceFeatures', renderCpCheek(ctx), 'cheek', true);
  layers.push('faceFeatures', renderCpEyes(ctx), 'eyes', true);
  layers.push('faceFeatures', renderCpBrows(ctx), 'brows', true);
  layers.push('faceFeatures', renderCpNose(ctx), 'nose', true);
  layers.push('faceFeatures', renderCpMouth(ctx), 'mouth', true);
  layers.push('eyewear', renderCpEyewear(ctx), 'eyewear', true);
  layers.push('hairFront', renderCpHairFront(ctx), 'hair', true);
  layers.push('headwear', renderCpHeadwear(ctx), 'headwear', true);

  if (character.parts.prop !== 'none') {
    layers.push('prop', renderCpProp(ctx), 'prop');
    if (rig.rightHandMode === 'grip') {
      layers.push(
        'handRightOverlay',
        renderCpHand('right', rig.rightWrist, 'grip-front', ctx),
        'prop'
      );
    }
  }

  if (options.showGuides) {
    layers.push('guides', renderCpGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildCpHighlightOverlay(options.highlightedCategory, ctx)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}
