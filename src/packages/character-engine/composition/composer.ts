import { resolvePalette } from '../core/colorizer';
import { applyPreviewCompatibility } from '../core/compatibility';
import {
  buildContourHighlightOverlay,
  createLayerCollector,
  finalizeComposedSvg,
} from '../core/layerManager';
import { solveAnatomyRig } from '../core/rig';
import { findPart } from '../registry/catalogRegistry';
import { resolveArtEngineId } from '../registry/engineRegistry';
import { composeAnimeCelFigure } from '../renderers/anime-cel/anComposer';
import { composeCityPopFigure } from '../renderers/citypop-editorial/cpComposer';
import {
  renderAnatomyArm,
  renderAnatomyLegs,
  renderAnatomyTorsoAndNeck,
  renderGroundShadow,
  renderHandShape,
  renderProportionGuides,
} from '../renderers/editorial/anatomyParts';
import { EMOTION_MACRO_MAP } from '../renderers/editorial/headParts';
import { composeFlatModernFigure } from '../renderers/flat-modern/hmComposer';
import { composeInkComicFigure } from '../renderers/ink-comic/ikComposer';
import { composeLigneClaireFigure } from '../renderers/ligne-claire/lcComposer';
import type {
  BodyPoseId,
  BodySilhouetteId,
  CategoryId,
  ComposedFigureOutput,
  EmotionMacroId,
  EyeGazeOffset,
  FigureCharacter,
  LayerPlaneId,
  LayerRenderContext,
} from '../types';

export interface ComposeFigureOptions {
  backdropColor?: string | null;
  showGuides?: boolean;
  gaze?: EyeGazeOffset;
  clipPrefix?: string;
  /** 开启后为每个切片挂载 data-layer-cat，支持画布直接悬停与点选联动 */
  interactive?: boolean;
  /** 为指定类目叠加半透明朱红轮廓高亮 */
  highlightedCategory?: CategoryId | null;
}

const SLICE_CATEGORIES: CategoryId[] = [
  'headShape',
  'eyes',
  'brows',
  'nose',
  'mouth',
  'cheek',
  'hair',
  'innerTop',
  'outerwear',
  'bottoms',
  'socks',
  'shoes',
  'eyewear',
  'headwear',
  'neckBag',
  'prop',
];

function buildHighlightOverlay(category: CategoryId, ctx: LayerRenderContext): string {
  const { character, rig, clipPrefix } = ctx;
  const slicesMarkup: string[] = [];

  if (category === 'silhouette') {
    slicesMarkup.push(renderAnatomyLegs(ctx), renderAnatomyTorsoAndNeck(ctx));
  } else if (category === 'pose') {
    slicesMarkup.push(renderAnatomyArm('left', ctx), renderAnatomyArm('right', ctx));
  } else if (category === 'emotion') {
    for (const faceCat of ['eyes', 'brows', 'mouth'] as CategoryId[]) {
      const part = findPart(faceCat, character.parts[faceCat]);
      if (!part) continue;
      for (const slice of part.slices) {
        const raw = slice.render({ ...ctx, clipPrefix: `${clipPrefix}-hl` });
        if (raw.trim()) {
          slicesMarkup.push(
            slice.headAttached && rig.headTransformAttr
              ? `<g${rig.headTransformAttr}>${raw}</g>`
              : raw
          );
        }
      }
    }
  } else {
    const part = findPart(category, character.parts[category]);
    if (part) {
      for (const slice of part.slices) {
        const raw = slice.render({ ...ctx, clipPrefix: `${clipPrefix}-hl` });
        if (raw.trim()) {
          slicesMarkup.push(
            slice.headAttached && rig.headTransformAttr
              ? `<g${rig.headTransformAttr}>${raw}</g>`
              : raw
          );
        }
      }
    }
  }

  return buildContourHighlightOverlay(slicesMarkup, `${clipPrefix}-hl-tint`, 1.8);
}

/**
 * 统一角色引擎渲染入口（Unified Composer Dispatcher）：
 * 根据 `character.artEngine` 将角色分发至对应的独立画风渲染器，
 * 所有画风共享统一的 2.5D Z-Plane 图层管理器与标准输出结构。
 */
export function composeFigure(
  character: FigureCharacter,
  options: ComposeFigureOptions = {}
): ComposedFigureOutput {
  switch (resolveArtEngineId(character.artEngine)) {
    case 'anime-cel':
      return composeAnimeCelFigure(character, options);
    case 'ink-comic':
      return composeInkComicFigure(character, options);
    case 'ligne-claire':
      return composeLigneClaireFigure(character, options);
    case 'flat-modern':
      return composeFlatModernFigure(character, options);
    case 'citypop-editorial':
      return composeCityPopFigure(character, options);
    case 'editorial-fashion':
    default:
      break;
  }

  const rig = solveAnatomyRig(character);
  const palette = resolvePalette(character.colors);
  const interactive = Boolean(options.interactive);
  const ctx: LayerRenderContext = {
    character,
    rig,
    palette,
    gaze: options.gaze ?? { dx: 0, dy: 0 },
    clipPrefix: options.clipPrefix ?? 'fc',
  };

  const layers = createLayerCollector(rig, interactive);

  if (options.backdropColor) {
    layers.push(
      'backdrop',
      `<rect x="0" y="0" width="320" height="680" fill="${options.backdropColor}"/>`
    );
  }
  layers.push('shadow', renderGroundShadow(ctx));

  layers.push('legsBase', renderAnatomyLegs(ctx), 'silhouette');
  layers.push('torsoBase', renderAnatomyTorsoAndNeck(ctx), 'silhouette');

  const leftArmPlane: LayerPlaneId = rig.leftArmFront ? 'armLeftFront' : 'armLeftBack';
  const rightArmPlane: LayerPlaneId = rig.rightArmFront ? 'armRightFront' : 'armRightBack';

  // 统一 Z-Plane 手掌契约：无论手臂处于 back 还是 front 平面，裸臂管均不含手掌（includeHand = false），
  // 双手一律渲染于 handLeftFront / handRightFront 平面（位于 fused 背侧袖口与前景袖口之后），
  // 彻底消除“外套袖口吞噬背侧抬起手掌”与“体侧持物手掌被下装/衣摆遮挡”的层级穿帮。
  layers.push(leftArmPlane, renderAnatomyArm('left', ctx, false), 'pose');
  layers.push(rightArmPlane, renderAnatomyArm('right', ctx, false), 'pose');

  const leftHandMode = rig.leftHandMode === 'grip' ? 'grip-back' : rig.leftHandMode;
  const rightHandMode = rig.rightHandMode === 'grip' ? 'grip-back' : rig.rightHandMode;
  layers.push('handLeftFront', renderHandShape('left', rig.leftWrist, leftHandMode, ctx), 'pose');
  layers.push('handRightFront', renderHandShape('right', rig.rightWrist, rightHandMode, ctx), 'pose');

  for (const cat of SLICE_CATEGORIES) {
    const selectedId = character.parts[cat];
    const part = findPart(cat, selectedId);
    if (!part) continue;
    for (const slice of part.slices) {
      layers.push(slice.plane, slice.render(ctx), cat, slice.headAttached);
    }
  }

  if (rig.rightHandMode === 'grip' && character.parts.prop !== 'none') {
    layers.push(
      'handRightOverlay',
      renderHandShape('right', rig.rightWrist, 'grip-front', ctx),
      'prop'
    );
  }

  if (options.showGuides) {
    layers.push('guides', renderProportionGuides(ctx));
  }

  const highlightOverlay = options.highlightedCategory
    ? buildHighlightOverlay(options.highlightedCategory, ctx)
    : undefined;

  return finalizeComposedSvg(layers.buildPlaneGroups(), rig, highlightOverlay);
}

/**
 * 构建部件缩略图预览角色：仅替换目标类目部位，并通过兼容性引擎修正遮挡视角。
 */
export function buildThumbnailPreviewCharacter(
  base: FigureCharacter,
  category: CategoryId,
  partId: string
): FigureCharacter {
  let nextParts = { ...base.parts };

  if (category === 'silhouette') {
    nextParts.silhouette = partId as BodySilhouetteId;
  } else if (category === 'pose') {
    nextParts.pose = partId as BodyPoseId;
  } else if (category === 'emotion') {
    const macro = EMOTION_MACRO_MAP[partId as EmotionMacroId];
    if (macro) {
      nextParts.emotion = macro.id;
      nextParts.eyes = macro.eyes;
      nextParts.brows = macro.brows;
      nextParts.mouth = macro.mouth;
    }
  } else {
    (nextParts as Record<string, string>)[category] = partId;
  }

  nextParts = applyPreviewCompatibility(nextParts, category, partId);

  return {
    ...base,
    headScale: 1,
    headTilt: 0,
    ...(category === 'pose' ? { customPose: null } : {}),
    parts: nextParts,
  };
}
