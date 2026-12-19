import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../../core/layerManager';
import {
  renderAnEyewear,
  renderAnHeadwear,
  renderAnNeckBag,
  renderAnProp,
} from './anAccessories';
import {
  renderAnArm,
  renderAnGroundShadow,
  renderAnGuides,
  renderAnHand,
  renderAnLegs,
  renderAnTorsoAndNeck,
  type AnimeRenderContext,
} from './anAnatomy';
import { resolveAnimeCelPalette } from './anColorizer';
import {
  renderAnBrows,
  renderAnCheek,
  renderAnEyes,
  renderAnHairBack,
  renderAnHairFront,
  renderAnHeadBase,
  renderAnMouth,
  renderAnNose,
} from './anHead';
import { solveAnimeCelRig } from './anRig';
import {
  renderAnBottoms,
  renderAnInnerTopMerged,
  renderAnInnerTopSleeve,
  renderAnOuterwearBack,
  renderAnOuterwearMergedFront,
  renderAnOuterwearSleeve,
  renderAnShoes,
  renderAnSocks,
} from './anWardrobe';
import type {
  CategoryId,
  ComposedFigureOutput,
  EyeGazeOffset,
  FigureCharacter,
} from '../../types';

export interface AnimeCelComposeOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  interactive?: boolean;
  highlightedCategory?: CategoryId | null;
}

function buildAnHighlightOverlay(category: CategoryId, ctx: AnimeRenderContext): string {
  const { rig, clipPrefix } = ctx;
  const hlCtx: AnimeRenderContext = { ...ctx, clipPrefix: `${clipPrefix}-anhl` };
  const chunks: string[] = [];
  const headWrap = (m: string) =>
    m.trim() ? (rig.headTransformAttr ? `<g${rig.headTransformAttr}>${m}</g>` : m) : '';

  switch (category) {
    case 'silhouette':
      chunks.push(renderAnLegs(hlCtx), renderAnTorsoAndNeck(hlCtx));
      break;
    case 'pose':
      chunks.push(renderAnArm('left', hlCtx), renderAnArm('right', hlCtx));
      break;
    case 'emotion':
      chunks.push(
        headWrap(renderAnEyes(hlCtx)),
        headWrap(renderAnBrows(hlCtx)),
        headWrap(renderAnMouth(hlCtx))
      );
      break;
    case 'headShape':
      chunks.push(headWrap(renderAnHeadBase(hlCtx)));
      break;
    case 'eyes':
      chunks.push(headWrap(renderAnEyes(hlCtx)));
      break;
    case 'brows':
      chunks.push(headWrap(renderAnBrows(hlCtx)));
      break;
    case 'nose':
      chunks.push(headWrap(renderAnNose(hlCtx)));
      break;
    case 'mouth':
      chunks.push(headWrap(renderAnMouth(hlCtx)));
      break;
    case 'cheek':
      chunks.push(headWrap(renderAnCheek(hlCtx)));
      break;
    case 'hair':
      chunks.push(headWrap(renderAnHairBack(hlCtx)), headWrap(renderAnHairFront(hlCtx)));
      break;
    case 'innerTop':
      chunks.push(renderAnInnerTopMerged(hlCtx));
      if (rig.leftArmFront) chunks.push(renderAnInnerTopSleeve('left', hlCtx));
      if (rig.rightArmFront) chunks.push(renderAnInnerTopSleeve('right', hlCtx));
      break;
    case 'outerwear':
      chunks.push(renderAnOuterwearBack(hlCtx), renderAnOuterwearMergedFront(hlCtx));
      if (rig.leftArmFront) chunks.push(renderAnOuterwearSleeve('left', hlCtx));
      if (rig.rightArmFront) chunks.push(renderAnOuterwearSleeve('right', hlCtx));
      break;
    case 'bottoms':
      chunks.push(renderAnBottoms(hlCtx));
      break;
    case 'socks':
      chunks.push(renderAnSocks(hlCtx));
      break;
    case 'shoes':
      chunks.push(renderAnShoes(hlCtx));
      break;
    case 'eyewear':
      chunks.push(headWrap(renderAnEyewear(hlCtx)));
      break;
    case 'headwear':
      chunks.push(headWrap(renderAnHeadwear(hlCtx)));
      break;
    case 'neckBag':
      chunks.push(renderAnNeckBag(hlCtx));
      break;
    case 'prop':
      chunks.push(renderAnProp(hlCtx));
      break;
  }

  return buildContourHighlightOverlay(chunks, `${clipPrefix}-anhl-tint`, 1.7);
}

/**
 * Full-Body Anime Cel-Illustration Compositor (精致二次元立绘 · 6.5H 赛璐璐素体).
 * Powered by the unified 2.5D Paper-Doll Layer Manager (engine/core/layerManager.ts).
 */
export function composeAnimeCelFigure(
  character: FigureCharacter,
  options: AnimeCelComposeOptions = {}
): ComposedFigureOutput {
  const rig = solveAnimeCelRig(character);
  const palette = resolveAnimeCelPalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: AnimeRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'an',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderAnGroundShadow(ctx));

  layers.push('outerwearBack', renderAnOuterwearBack(ctx), 'outerwear');
  layers.push('hairBack', renderAnHairBack(ctx), 'hair', true);

  layers.push('legsBase', renderAnLegs(ctx), 'silhouette');
  layers.push('socks', renderAnSocks(ctx), 'socks');
  layers.push('torsoBase', renderAnTorsoAndNeck(ctx), 'silhouette');

  // 统一 Z-Plane 手掌契约：背侧手臂素体不含手掌，其袖片并入 innerTop / outerwearFront 熔合；
  // 双手统一渲染于 handLeftFront / handRightFront 平面，确保抚发/扶颈/持物手掌永远位于袖口之前、绝不被袖口吞噬。
  if (!rig.leftArmFront) {
    layers.push('armLeftBack', renderAnArm('left', ctx, false), 'pose');
  }
  if (!rig.rightArmFront) {
    layers.push('armRightBack', renderAnArm('right', ctx, false), 'pose');
  }

  layers.push('bottoms', renderAnBottoms(ctx), 'bottoms');
  layers.push('shoesFront', renderAnShoes(ctx), 'shoes');
  layers.push('innerTop', renderAnInnerTopMerged(ctx), 'innerTop');
  layers.push('outerwearFront', renderAnOuterwearMergedFront(ctx), 'outerwear');

  if (rig.leftArmFront) {
    layers.push('armLeftFront', renderAnArm('left', ctx, false), 'pose');
    layers.push('innerLeftSleeveFront', renderAnInnerTopSleeve('left', ctx), 'innerTop');
    layers.push('outerLeftSleeveFront', renderAnOuterwearSleeve('left', ctx), 'outerwear');
  }
  layers.push('handLeftFront', renderAnHand('left', rig.leftWrist, rig.leftHandMode, ctx), 'pose');

  if (rig.rightArmFront) {
    layers.push('armRightFront', renderAnArm('right', ctx, false), 'pose');
    layers.push('innerRightSleeveFront', renderAnInnerTopSleeve('right', ctx), 'innerTop');
    layers.push('outerRightSleeveFront', renderAnOuterwearSleeve('right', ctx), 'outerwear');
  }
  layers.push(
    'handRightFront',
    renderAnHand('right', rig.rightWrist, rig.rightHandMode, ctx),
    'pose'
  );

  layers.push('neckBag', renderAnNeckBag(ctx), 'neckBag');

  layers.push('headBase', renderAnHeadBase(ctx), 'headShape', true);
  layers.push('faceFeatures', renderAnCheek(ctx), 'cheek', true);
  layers.push('faceFeatures', renderAnEyes(ctx), 'eyes', true);
  layers.push('faceFeatures', renderAnNose(ctx), 'nose', true);
  layers.push('faceFeatures', renderAnMouth(ctx), 'mouth', true);
  layers.push('eyewear', renderAnEyewear(ctx), 'eyewear', true);
  layers.push('hairFront', renderAnHairFront(ctx), 'hair', true);
  // Render anime eyebrows delicately above front bangs at reduced opacity (authentic anime illustration convention)
  layers.push('hairFront', `<g opacity="0.82">${renderAnBrows(ctx)}</g>`, 'brows', true);
  layers.push('headwear', renderAnHeadwear(ctx), 'headwear', true);

  if (character.parts.prop !== 'none') {
    layers.push('prop', renderAnProp(ctx), 'prop');
    if (rig.rightHandMode === 'grip') {
      layers.push(
        'handRightOverlay',
        renderAnHand('right', rig.rightWrist, 'grip-front', ctx),
        'prop'
      );
    }
  }

  if (options.showGuides) {
    layers.push('guides', renderAnGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildAnHighlightOverlay(options.highlightedCategory, ctx)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}
