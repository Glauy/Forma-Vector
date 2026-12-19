import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../../core/layerManager';
import {
  renderIkArm,
  renderIkGroundShadow,
  renderIkGuides,
  renderIkHand,
  renderIkLegs,
  renderIkTorsoAndNeck,
  type IkRenderContext,
} from './ikAnatomy';
import {
  renderIkEyewear,
  renderIkHeadwear,
  renderIkNeckBag,
  renderIkProp,
} from './ikAccessories';
import { resolveInkComicPalette } from './ikColorizer';
import {
  renderIkBrows,
  renderIkCheek,
  renderIkEyes,
  renderIkHairBack,
  renderIkHairFront,
  renderIkHeadBase,
  renderIkMouth,
  renderIkNose,
} from './ikHead';
import { solveInkComicRig } from './ikRig';
import {
  renderIkBottoms,
  renderIkInnerTopMerged,
  renderIkInnerTopSleeve,
  renderIkOuterwearBack,
  renderIkOuterwearMergedFront,
  renderIkOuterwearSleeve,
  renderIkShoes,
  renderIkSocks,
} from './ikWardrobe';
import { resolveInkPoseTemplateLayers, shouldUseInkPoseTemplate } from './templates/templateResolver';
import type {
  CategoryId,
  ComposedFigureOutput,
  EyeGazeOffset,
  FigureCharacter,
} from '../../types';

export interface InkComicComposeOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  interactive?: boolean;
  highlightedCategory?: CategoryId | null;
}

function buildIkHighlightOverlay(
  category: CategoryId,
  ctx: IkRenderContext,
  useTemplate: boolean
): string {
  const { rig, clipPrefix } = ctx;
  const hlCtx: IkRenderContext = { ...ctx, clipPrefix: `${clipPrefix}-ikhl` };
  const chunks: string[] = [];
  const headWrap = (m: string) =>
    m.trim() ? (rig.headTransformAttr ? `<g${rig.headTransformAttr}>${m}</g>` : m) : '';

  const templateHighlightable =
    useTemplate &&
    (category === 'silhouette' ||
      category === 'pose' ||
      category === 'innerTop' ||
      category === 'outerwear' ||
      category === 'bottoms' ||
      category === 'socks' ||
      category === 'shoes');

  if (templateHighlightable) {
    const tpl = resolveInkPoseTemplateLayers(hlCtx);
    const tplChunks = tpl.highlightByCategory[category] ?? [];
    chunks.push(...tplChunks);
  } else {
    switch (category) {
      case 'silhouette':
        chunks.push(renderIkLegs(hlCtx), renderIkTorsoAndNeck(hlCtx));
        break;
      case 'pose':
        chunks.push(renderIkArm('left', hlCtx), renderIkArm('right', hlCtx));
        break;
      case 'emotion':
        chunks.push(
          headWrap(renderIkEyes(hlCtx)),
          headWrap(renderIkBrows(hlCtx)),
          headWrap(renderIkMouth(hlCtx))
        );
        break;
      case 'headShape':
        chunks.push(headWrap(renderIkHeadBase(hlCtx)));
        break;
      case 'eyes':
        chunks.push(headWrap(renderIkEyes(hlCtx)));
        break;
      case 'brows':
        chunks.push(headWrap(renderIkBrows(hlCtx)));
        break;
      case 'nose':
        chunks.push(headWrap(renderIkNose(hlCtx)));
        break;
      case 'mouth':
        chunks.push(headWrap(renderIkMouth(hlCtx)));
        break;
      case 'cheek':
        chunks.push(headWrap(renderIkCheek(hlCtx)));
        break;
      case 'hair':
        chunks.push(headWrap(renderIkHairBack(hlCtx)), headWrap(renderIkHairFront(hlCtx)));
        break;
      case 'innerTop':
        chunks.push(
          rig.leftArmFront ? renderIkInnerTopSleeve('left', hlCtx) : '',
          rig.rightArmFront ? renderIkInnerTopSleeve('right', hlCtx) : '',
          renderIkInnerTopMerged(hlCtx)
        );
        break;
      case 'outerwear':
        chunks.push(
          renderIkOuterwearBack(hlCtx),
          rig.leftArmFront ? renderIkOuterwearSleeve('left', hlCtx) : '',
          rig.rightArmFront ? renderIkOuterwearSleeve('right', hlCtx) : '',
          renderIkOuterwearMergedFront(hlCtx)
        );
        break;
      case 'bottoms':
        chunks.push(renderIkBottoms(hlCtx));
        break;
      case 'socks':
        chunks.push(renderIkSocks(hlCtx));
        break;
      case 'shoes':
        chunks.push(renderIkShoes(hlCtx));
        break;
      case 'eyewear':
        chunks.push(headWrap(renderIkEyewear(hlCtx)));
        break;
      case 'headwear':
        chunks.push(headWrap(renderIkHeadwear(hlCtx)));
        break;
      case 'neckBag':
        chunks.push(renderIkNeckBag(hlCtx));
        break;
      case 'prop':
        chunks.push(renderIkProp(hlCtx));
        break;
    }
  }

  return buildContourHighlightOverlay(chunks, `${clipPrefix}-ikhl-tint`, 2.0);
}

/**
 * 黑白手绘墨线多平面合成器（Dual-Mode Architecture）：
 * - 预设姿势：使用 Open Peeps 姿势绑定整身插画模板引擎，消除分离管状拼接、实现真实抱臂/插兜与深色高反差衣褶；
 * - 自定义/参考图提姿：平稳切换为肩袖无缝融合的 2D 动态骨骼兜底渲染，完整兼容 AI 提姿与关节滑块。
 */
export function composeInkComicFigure(
  character: FigureCharacter,
  options: InkComicComposeOptions = {}
): ComposedFigureOutput {
  const rig = solveInkComicRig(character);
  const palette = resolveInkComicPalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: IkRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'ik',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderIkGroundShadow(ctx));

  const useTemplate = shouldUseInkPoseTemplate(character);

  if (useTemplate) {
    const tpl = resolveInkPoseTemplateLayers(ctx);
    layers.push('outerwearBack', tpl.outerwearBack, 'outerwear');
    layers.push('hairBack', renderIkHairBack(ctx), 'hair', true);

    layers.push('legsBase', tpl.legsBase, 'silhouette');
    layers.push('socks', tpl.socks, 'socks');
    layers.push('torsoBase', tpl.torsoBase, 'silhouette');

    layers.push('armLeftBack', tpl.armLeftBack, 'pose');
    layers.push('armRightBack', tpl.armRightBack, 'pose');

    layers.push('bottoms', tpl.bottoms, 'bottoms');
    layers.push('shoesFront', tpl.shoesFront, 'shoes');
    layers.push('innerTop', tpl.innerTop, 'innerTop');
    layers.push('outerwearFront', tpl.outerwearFront, 'outerwear');

    layers.push('armLeftFront', tpl.armLeftFront, 'pose');
    layers.push('innerLeftSleeveFront', tpl.innerLeftSleeveFront, 'innerTop');
    layers.push('outerLeftSleeveFront', tpl.outerLeftSleeveFront, 'outerwear');
    layers.push('handLeftFront', tpl.handLeftFront, 'pose');

    layers.push('armRightFront', tpl.armRightFront, 'pose');
    layers.push('innerRightSleeveFront', tpl.innerRightSleeveFront, 'innerTop');
    layers.push('outerRightSleeveFront', tpl.outerRightSleeveFront, 'outerwear');
    layers.push('handRightFront', tpl.handRightFront, 'pose');
  } else {
    layers.push('outerwearBack', renderIkOuterwearBack(ctx), 'outerwear');
    layers.push('hairBack', renderIkHairBack(ctx), 'hair', true);

    layers.push('legsBase', renderIkLegs(ctx), 'silhouette');
    layers.push('socks', renderIkSocks(ctx), 'socks');
    layers.push('torsoBase', renderIkTorsoAndNeck(ctx), 'silhouette');

    // 统一 Z-Plane 手掌契约：背侧裸臂不含手掌，双手统一渲染于袖口之后的 handLeftFront / handRightFront 平面
    if (!rig.leftArmFront) {
      layers.push('armLeftBack', renderIkArm('left', ctx, false), 'pose');
    }
    if (!rig.rightArmFront) {
      layers.push('armRightBack', renderIkArm('right', ctx, false), 'pose');
    }

    layers.push('bottoms', renderIkBottoms(ctx), 'bottoms');
    layers.push('shoesFront', renderIkShoes(ctx), 'shoes');
    layers.push('innerTop', renderIkInnerTopMerged(ctx), 'innerTop');
    layers.push('outerwearFront', renderIkOuterwearMergedFront(ctx), 'outerwear');

    if (rig.leftArmFront) {
      layers.push('armLeftFront', renderIkArm('left', ctx, false), 'pose');
      layers.push('innerLeftSleeveFront', renderIkInnerTopSleeve('left', ctx), 'innerTop');
      layers.push('outerLeftSleeveFront', renderIkOuterwearSleeve('left', ctx), 'outerwear');
    }
    const leftHandMode = rig.leftHandMode === 'grip' ? 'grip-back' : rig.leftHandMode;
    layers.push('handLeftFront', renderIkHand('left', rig.leftWrist, leftHandMode, ctx), 'pose');

    if (rig.rightArmFront) {
      layers.push('armRightFront', renderIkArm('right', ctx, false), 'pose');
      layers.push('innerRightSleeveFront', renderIkInnerTopSleeve('right', ctx), 'innerTop');
      layers.push('outerRightSleeveFront', renderIkOuterwearSleeve('right', ctx), 'outerwear');
    }
    const rightHandMode = rig.rightHandMode === 'grip' ? 'grip-back' : rig.rightHandMode;
    layers.push(
      'handRightFront',
      renderIkHand('right', rig.rightWrist, rightHandMode, ctx),
      'pose'
    );
  }

  layers.push('neckBag', renderIkNeckBag(ctx), 'neckBag');

  layers.push('headBase', renderIkHeadBase(ctx), 'headShape', true);
  layers.push('faceFeatures', renderIkCheek(ctx), 'cheek', true);
  layers.push('faceFeatures', renderIkEyes(ctx), 'eyes', true);
  layers.push('faceFeatures', renderIkBrows(ctx), 'brows', true);
  layers.push('faceFeatures', renderIkNose(ctx), 'nose', true);
  layers.push('faceFeatures', renderIkMouth(ctx), 'mouth', true);
  layers.push('eyewear', renderIkEyewear(ctx), 'eyewear', true);
  layers.push('hairFront', renderIkHairFront(ctx), 'hair', true);
  layers.push('headwear', renderIkHeadwear(ctx), 'headwear', true);

  if (character.parts.prop !== 'none') {
    layers.push('prop', renderIkProp(ctx), 'prop');
    if (rig.rightHandMode === 'grip') {
      layers.push(
        'handRightOverlay',
        renderIkHand('right', rig.rightWrist, 'grip-front', ctx),
        'prop'
      );
    }
  }

  if (options.showGuides) {
    layers.push('guides', renderIkGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildIkHighlightOverlay(options.highlightedCategory, ctx, useTemplate)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}
