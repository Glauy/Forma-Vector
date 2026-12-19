import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../../core/layerManager';
import {
  renderLcArm,
  renderLcGroundShadow,
  renderLcGuides,
  renderLcHand,
  renderLcLegs,
  renderLcTorsoAndNeck,
  type LcRenderContext,
} from './lcAnatomy';
import {
  renderLcEyewear,
  renderLcHeadwear,
  renderLcNeckBag,
  renderLcProp,
} from './lcAccessories';
import { resolveLigneClairePalette } from './lcColorizer';
import {
  renderLcBrows,
  renderLcCheek,
  renderLcEyes,
  renderLcHairBack,
  renderLcHairFront,
  renderLcHeadBase,
  renderLcMouth,
  renderLcNose,
} from './lcHead';
import { solveLigneClaireRig } from './lcRig';
import {
  renderLcBottoms,
  renderLcInnerTopMerged,
  renderLcInnerTopSleeve,
  renderLcOuterwearBack,
  renderLcOuterwearMergedFront,
  renderLcOuterwearSleeve,
  renderLcShoes,
  renderLcSocks,
} from './lcWardrobe';
import type {
  CategoryId,
  ComposedFigureOutput,
  EyeGazeOffset,
  FigureCharacter,
} from '../../types';

export interface LigneClaireComposeOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  interactive?: boolean;
  highlightedCategory?: CategoryId | null;
}

function buildLcHighlightOverlay(category: CategoryId, ctx: LcRenderContext): string {
  const { rig, clipPrefix } = ctx;
  const hlCtx: LcRenderContext = { ...ctx, clipPrefix: `${clipPrefix}-lchl` };
  const chunks: string[] = [];
  const headWrap = (m: string) =>
    m.trim() ? (rig.headTransformAttr ? `<g${rig.headTransformAttr}>${m}</g>` : m) : '';

  switch (category) {
    case 'silhouette':
      chunks.push(renderLcLegs(hlCtx), renderLcTorsoAndNeck(hlCtx));
      break;
    case 'pose':
      chunks.push(renderLcArm('left', hlCtx), renderLcArm('right', hlCtx));
      break;
    case 'emotion':
      chunks.push(
        headWrap(renderLcEyes(hlCtx)),
        headWrap(renderLcBrows(hlCtx)),
        headWrap(renderLcMouth(hlCtx))
      );
      break;
    case 'headShape':
      chunks.push(headWrap(renderLcHeadBase(hlCtx)));
      break;
    case 'eyes':
      chunks.push(headWrap(renderLcEyes(hlCtx)));
      break;
    case 'brows':
      chunks.push(headWrap(renderLcBrows(hlCtx)));
      break;
    case 'nose':
      chunks.push(headWrap(renderLcNose(hlCtx)));
      break;
    case 'mouth':
      chunks.push(headWrap(renderLcMouth(hlCtx)));
      break;
    case 'cheek':
      chunks.push(headWrap(renderLcCheek(hlCtx)));
      break;
    case 'hair':
      chunks.push(headWrap(renderLcHairBack(hlCtx)), headWrap(renderLcHairFront(hlCtx)));
      break;
    case 'innerTop':
      chunks.push(
        renderLcInnerTopMerged(hlCtx),
        rig.leftArmFront ? renderLcInnerTopSleeve('left', hlCtx) : '',
        rig.rightArmFront ? renderLcInnerTopSleeve('right', hlCtx) : ''
      );
      break;
    case 'outerwear':
      chunks.push(
        renderLcOuterwearBack(hlCtx),
        renderLcOuterwearMergedFront(hlCtx),
        rig.leftArmFront ? renderLcOuterwearSleeve('left', hlCtx) : '',
        rig.rightArmFront ? renderLcOuterwearSleeve('right', hlCtx) : ''
      );
      break;
    case 'bottoms':
      chunks.push(renderLcBottoms(hlCtx));
      break;
    case 'socks':
      chunks.push(renderLcSocks(hlCtx));
      break;
    case 'shoes':
      chunks.push(renderLcShoes(hlCtx));
      break;
    case 'eyewear':
      chunks.push(headWrap(renderLcEyewear(hlCtx)));
      break;
    case 'headwear':
      chunks.push(headWrap(renderLcHeadwear(hlCtx)));
      break;
    case 'neckBag':
      chunks.push(renderLcNeckBag(hlCtx));
      break;
    case 'prop':
      chunks.push(renderLcProp(hlCtx));
      break;
  }

  return buildContourHighlightOverlay(chunks, `${clipPrefix}-lchl-tint`, 1.9);
}

/**
 * Full-Body Urban Ligne Claire Compositor (都市清线漫画 · 6.5H 叙事素体).
 * Powered by the unified 2.5D Layer Manager (engine/core/layerManager.ts).
 */
export function composeLigneClaireFigure(
  character: FigureCharacter,
  options: LigneClaireComposeOptions = {}
): ComposedFigureOutput {
  const rig = solveLigneClaireRig(character);
  const palette = resolveLigneClairePalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: LcRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'lc',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderLcGroundShadow(ctx));

  layers.push('outerwearBack', renderLcOuterwearBack(ctx), 'outerwear');
  layers.push('hairBack', renderLcHairBack(ctx), 'hair', true);

  layers.push('legsBase', renderLcLegs(ctx), 'silhouette');
  layers.push('socks', renderLcSocks(ctx), 'socks');
  layers.push('torsoBase', renderLcTorsoAndNeck(ctx), 'silhouette');

  // 统一 Z-Plane 手掌契约：背侧裸臂不含手掌，双手始终落于袖口之后的 handLeftFront / handRightFront 平面
  if (!rig.leftArmFront) {
    layers.push('armLeftBack', renderLcArm('left', ctx, false), 'pose');
  }
  if (!rig.rightArmFront) {
    layers.push('armRightBack', renderLcArm('right', ctx, false), 'pose');
  }

  layers.push('bottoms', renderLcBottoms(ctx), 'bottoms');
  layers.push('shoesFront', renderLcShoes(ctx), 'shoes');
  layers.push('innerTop', renderLcInnerTopMerged(ctx), 'innerTop');
  layers.push('outerwearFront', renderLcOuterwearMergedFront(ctx), 'outerwear');

  if (rig.leftArmFront) {
    layers.push('armLeftFront', renderLcArm('left', ctx, false), 'pose');
    layers.push('innerLeftSleeveFront', renderLcInnerTopSleeve('left', ctx), 'innerTop');
    layers.push('outerLeftSleeveFront', renderLcOuterwearSleeve('left', ctx), 'outerwear');
  }
  const leftHandMode = rig.leftHandMode === 'grip' ? 'grip-back' : rig.leftHandMode;
  layers.push('handLeftFront', renderLcHand('left', rig.leftWrist, leftHandMode, ctx), 'pose');

  if (rig.rightArmFront) {
    layers.push('armRightFront', renderLcArm('right', ctx, false), 'pose');
    layers.push('innerRightSleeveFront', renderLcInnerTopSleeve('right', ctx), 'innerTop');
    layers.push('outerRightSleeveFront', renderLcOuterwearSleeve('right', ctx), 'outerwear');
  }
  const rightHandMode = rig.rightHandMode === 'grip' ? 'grip-back' : rig.rightHandMode;
  layers.push('handRightFront', renderLcHand('right', rig.rightWrist, rightHandMode, ctx), 'pose');

  layers.push('neckBag', renderLcNeckBag(ctx), 'neckBag');

  layers.push('headBase', renderLcHeadBase(ctx), 'headShape', true);
  layers.push('faceFeatures', renderLcCheek(ctx), 'cheek', true);
  layers.push('faceFeatures', renderLcEyes(ctx), 'eyes', true);
  layers.push('faceFeatures', renderLcBrows(ctx), 'brows', true);
  layers.push('faceFeatures', renderLcNose(ctx), 'nose', true);
  layers.push('faceFeatures', renderLcMouth(ctx), 'mouth', true);
  layers.push('eyewear', renderLcEyewear(ctx), 'eyewear', true);
  layers.push('hairFront', renderLcHairFront(ctx), 'hair', true);
  layers.push('headwear', renderLcHeadwear(ctx), 'headwear', true);

  if (character.parts.prop !== 'none') {
    layers.push('prop', renderLcProp(ctx), 'prop');
    if (rig.rightHandMode === 'grip') {
      layers.push(
        'handRightOverlay',
        renderLcHand('right', rig.rightWrist, 'grip-front', ctx),
        'prop'
      );
    }
  }

  if (options.showGuides) {
    layers.push('guides', renderLcGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildLcHighlightOverlay(options.highlightedCategory, ctx)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}
