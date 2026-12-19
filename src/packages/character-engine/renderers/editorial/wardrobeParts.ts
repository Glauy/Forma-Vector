import {
  clampSkirtHemFlare,
  renderEditorialModelShoe,
  renderModelFootSock,
} from '../../geometry/footGeometry';
import {
  buildFusedTorsoGarmentPath,
  buildTailoredSleevePaths,
  computeArmElevation,
  computeSleeveCuffPoint,
  renderSeamlessFrontLimb,
  renderTwoPassFusedGarment,
  solveDynamicShoulderSide,
  solveOpenPanelShoulderSide,
} from '../../geometry/garmentFusion';
import {
  hasSleevedOuterwear,
  isSleevelessVestOuterwear,
  shouldKeepInnerSleeveBehindVest,
} from '../../core/capabilities';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type {
  FootStanceMode,
  LayerRenderContext,
  PartDefinition,
  PartSlice,
  Point2D,
} from '../../types';

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

interface SleeveGeometryResult {
  path: string;
  openStrokePath: string;
  cuffAccent?: string;
  clipOverlayMarkup?: string;
}

/**
 * 构建贴合肩线坡度的袖片几何与袖口点缀。
 * 委托 `garmentFusion` 计算非膨胀肩冠与像素级回退袖口，避免屈肘短缩或垫肩突兀。
 */
function buildStandardSleeveResult(
  side: 'left' | 'right',
  length: 'short' | 'threeQuarter' | 'long',
  extraWidth: number,
  ctx: LayerRenderContext,
  options?: { isPuffed?: boolean; cuffTrimColor?: string; isOuterwear?: boolean }
): SleeveGeometryResult {
  const { rig, character, palette, clipPrefix } = ctx;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isUnderVest =
    !options?.isOuterwear && isSleevelessVestOuterwear(character.parts.outerwear);
  const keepBehindVest =
    !options?.isOuterwear &&
    shouldKeepInnerSleeveBehindVest(character.parts.innerTop, character.parts.outerwear);
  const effectiveIsFront = isFront && !keepBehindVest;

  const rShoulder = (rig.armWidth * 0.7 + extraWidth) * (isUnderVest ? 0.9 : 1);
  const rElbow = rig.armWidth * 0.59 + extraWidth * 0.84;
  const rWrist = rig.armWidth * 0.46 + extraWidth * 0.72;

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderOutset = options?.isOuterwear ? 2.6 : 0.4;
  const shoulderTopTarget: Point2D = {
    x: shoulder.x + dir * shoulderOutset - dir * elev.liftRatio * 2.8,
    y: shoulder.y + 2.0 - elev.liftRatio * 3.8,
  };

  const { fillPath: path, openStrokePath } = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length,
    rShoulder,
    rElbow,
    rWrist,
    isPuffed: options?.isPuffed && !isUnderVest,
    isFront: effectiveIsFront,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
    underVest: isUnderVest,
  });

  let cuffAccent = '';
  if (options?.cuffTrimColor && length !== 'short') {
    const end = computeSleeveCuffPoint(shoulder, elbow, wrist, length);
    cuffAccent = `<circle cx="${end.x.toFixed(1)}" cy="${end.y.toFixed(1)}" r="1.5" fill="${options.cuffTrimColor}" opacity="0.65"/>`;
  }

  // 前景海魂条纹袖与衣身共用 `rig.shoulderY + 12 + idx * 15` 网格，消除横纹错位
  let clipOverlayMarkup = '';
  if (isFront && !options?.isOuterwear && character.parts.innerTop === 'bretonStriped' && length !== 'short') {
    const clipId = `${clipPrefix}-ed-breton-sleeve-${side}`;
    const minX = Math.min(shoulder.x, elbow.x, wrist.x) - 34;
    const stripes = Array.from({ length: 18 }, (_, idx) => {
      const y = rig.shoulderY + 12 + idx * 15;
      return `<rect x="${minX.toFixed(1)}" y="${y.toFixed(1)}" width="130" height="5.5" fill="${palette.topSecondary.base}" opacity="0.88"/>`;
    }).join('');
    clipOverlayMarkup = `
      <defs><clipPath id="${clipId}"><path d="${path}"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${stripes}</g>
    `;
  }

  return { path, openStrokePath, cuffAccent, clipOverlayMarkup };
}

function renderFrontSleeveResult(
  res: SleeveGeometryResult,
  fill: string,
  ctx: LayerRenderContext
): string {
  if (!res.path) return '';
  const { palette } = ctx;
  return renderSeamlessFrontLimb({
    fillPath: res.path,
    openStrokePath: res.openStrokePath,
    fill,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
    interiorMarkup: res.clipOverlayMarkup,
    foregroundMarkup: res.cuffAccent,
  });
}

/**
 * 多平面内搭合成器：
 * - 当外层已穿着有袖外套/西装/风衣时，自动隐藏内搭袖片，杜绝内袖刺出外衣肩袖；
 * - 手臂处于躯干前方（`armFront === true`）时：置入 `inner*SleeveFront` 独立前层；
 * - 手臂处于躯干后方（`armFront === false`）时：将袖片路径传入 `renderMergedBody` 进行双遍无缝合并。
 */
function buildSleevedInnerTopSlices(
  getSleeveResult: (side: 'left' | 'right', ctx: LayerRenderContext) => SleeveGeometryResult,
  renderMergedBody: (
    ctx: LayerRenderContext,
    backSleevePaths: string[],
    backSleeveDetailsMarkup: string
  ) => string
): PartSlice[] {
  return [
    {
      plane: 'innerTop',
      render: (ctx) => {
        const sleevedCoat = hasSleevedOuterwear(ctx.character.parts.outerwear);
        const keepBehindVest = shouldKeepInnerSleeveBehindVest(
          ctx.character.parts.innerTop,
          ctx.character.parts.outerwear
        );
        const backPaths: string[] = [];
        const backDetails: string[] = [];
        if (!sleevedCoat && (!ctx.rig.leftArmFront || keepBehindVest)) {
          const left = getSleeveResult('left', ctx);
          if (left.path) backPaths.push(left.path);
          if (left.cuffAccent) backDetails.push(left.cuffAccent);
        }
        if (!sleevedCoat && (!ctx.rig.rightArmFront || keepBehindVest)) {
          const right = getSleeveResult('right', ctx);
          if (right.path) backPaths.push(right.path);
          if (right.cuffAccent) backDetails.push(right.cuffAccent);
        }
        return renderMergedBody(ctx, backPaths, backDetails.join(''));
      },
    },
    {
      plane: 'innerLeftSleeveFront',
      render: (ctx) =>
        !hasSleevedOuterwear(ctx.character.parts.outerwear) &&
        !shouldKeepInnerSleeveBehindVest(ctx.character.parts.innerTop, ctx.character.parts.outerwear) &&
        ctx.rig.leftArmFront
          ? renderFrontSleeveResult(getSleeveResult('left', ctx), ctx.palette.topPrimary.base, ctx)
          : '',
    },
    {
      plane: 'innerRightSleeveFront',
      render: (ctx) =>
        !hasSleevedOuterwear(ctx.character.parts.outerwear) &&
        !shouldKeepInnerSleeveBehindVest(ctx.character.parts.innerTop, ctx.character.parts.outerwear) &&
        ctx.rig.rightArmFront
          ? renderFrontSleeveResult(getSleeveResult('right', ctx), ctx.palette.topPrimary.base, ctx)
          : '',
    },
  ];
}

/**
 * 多平面外套合成器：背侧袖片并入 `outerwearFront` 双遍无痕合并，前侧袖片置于 `outer*SleeveFront`。
 */
function buildSleevedOuterwearSlices(
  renderBack: ((ctx: LayerRenderContext) => string) | null,
  getSleeveResult: ((side: 'left' | 'right', ctx: LayerRenderContext) => SleeveGeometryResult) | null,
  renderMergedFront: (
    ctx: LayerRenderContext,
    backSleevePaths: string[],
    backSleeveDetailsMarkup: string
  ) => string
): PartSlice[] {
  const slices: PartSlice[] = [];
  if (renderBack) {
    slices.push({ plane: 'outerwearBack', render: renderBack });
  }
  slices.push({
    plane: 'outerwearFront',
    render: (ctx) => {
      const backPaths: string[] = [];
      const backDetails: string[] = [];
      if (getSleeveResult && !ctx.rig.leftArmFront) {
        const left = getSleeveResult('left', ctx);
        if (left.path) backPaths.push(left.path);
        if (left.cuffAccent) backDetails.push(left.cuffAccent);
      }
      if (getSleeveResult && !ctx.rig.rightArmFront) {
        const right = getSleeveResult('right', ctx);
        if (right.path) backPaths.push(right.path);
        if (right.cuffAccent) backDetails.push(right.cuffAccent);
      }
      return renderMergedFront(ctx, backPaths, backDetails.join(''));
    },
  });
  if (getSleeveResult) {
    slices.push(
      {
        plane: 'outerLeftSleeveFront',
        render: (ctx) =>
          ctx.rig.leftArmFront
            ? renderFrontSleeveResult(getSleeveResult('left', ctx), ctx.palette.outerPrimary.base, ctx)
            : '',
      },
      {
        plane: 'outerRightSleeveFront',
        render: (ctx) =>
          ctx.rig.rightArmFront
            ? renderFrontSleeveResult(getSleeveResult('right', ctx), ctx.palette.outerPrimary.base, ctx)
            : '',
      }
    );
  }
  return slices;
}

/**
 * Perspective-Curved Cylindrical Stand Collar Helper.
 * Replaces flat horizontal rectangles with an organic collar hugging the neck curve and trapezius.
 */
function renderCurvedStandCollar(
  ctx: LayerRenderContext,
  options: {
    fill: string;
    topY?: number;
    bottomY?: number;
    extraHalfW?: number;
    hasCenterNotch?: boolean;
    trimColor?: string;
  }
): string {
  const { rig, palette } = ctx;
  const { cx, neckBaseY, neckHalfW } = rig;
  const sw = palette.strokeWidth * 0.94;
  const topY = options.topY ?? neckBaseY - 7;
  const botY = options.bottomY ?? neckBaseY + 4.5;
  const hw = neckHalfW + (options.extraHalfW ?? 2.4);

  const collarBody = `
    M ${(cx - hw).toFixed(1)} ${topY.toFixed(1)}
    Q ${cx.toFixed(1)} ${(topY + 3.2).toFixed(1)} ${(cx + hw).toFixed(1)} ${topY.toFixed(1)}
    C ${(cx + hw + 1.2).toFixed(1)} ${((topY + botY) * 0.5).toFixed(1)},
      ${(cx + hw + 1.8).toFixed(1)} ${(botY - 1).toFixed(1)},
      ${(cx + hw + 1.4).toFixed(1)} ${botY.toFixed(1)}
    Q ${cx.toFixed(1)} ${(botY + 5.2).toFixed(1)} ${(cx - hw - 1.4).toFixed(1)} ${botY.toFixed(1)}
    C ${(cx - hw - 1.8).toFixed(1)} ${(botY - 1).toFixed(1)},
      ${(cx - hw - 1.2).toFixed(1)} ${((topY + botY) * 0.5).toFixed(1)},
      ${(cx - hw).toFixed(1)} ${topY.toFixed(1)} Z
  `;

  const trimLine = options.trimColor
    ? `<path d="M ${(cx - hw + 0.5).toFixed(1)} ${(topY + 1.2).toFixed(1)} Q ${cx.toFixed(1)} ${(topY + 4.2).toFixed(1)} ${(cx + hw - 0.5).toFixed(1)} ${(topY + 1.2).toFixed(1)}" fill="none" stroke="${options.trimColor}" stroke-width="1.5" stroke-linecap="round"/>`
    : '';

  const centerNotch = options.hasCenterNotch
    ? `<path d="M ${(cx - 1.5).toFixed(1)} ${(topY + 1.8).toFixed(1)} L ${cx.toFixed(1)} ${(topY + 5.2).toFixed(1)} L ${(cx + 1.5).toFixed(1)} ${(topY + 1.8).toFixed(1)}" fill="${palette.skin.base}" stroke="${palette.ink}" stroke-width="${palette.detailStrokeWidth}" stroke-linejoin="round"/>`
    : '';

  return `
    <g data-detail="curved-stand-collar">
      <path d="${collarBody}" fill="${options.fill}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${trimLine}
      ${centerNotch}
    </g>
  `;
}

/**
 * 统一标准融合上衣渲染器：封装动态肩线解算 + 侧光影 + 双遍背袖轮廓融合。
 */
function renderEditorialStandardInnerTop(params: {
  ctx: LayerRenderContext;
  partTag: string;
  backSleevePaths: string[];
  backSleeveDetailsMarkup: string;
  hemOffset: number;
  flare: number;
  renderInterior?: (torsoPath: string, backSleevePaths: string[]) => string;
  renderForeground?: () => string;
}): string {
  const {
    ctx,
    partTag,
    backSleevePaths,
    backSleeveDetailsMarkup,
    hemOffset,
    flare,
    renderInterior,
    renderForeground,
  } = params;
  const { rig, palette } = ctx;
  const torso = buildFusedTorsoGarmentPath({
    cx: rig.cx,
    neckBaseY: rig.neckBaseY,
    shoulderY: rig.shoulderY,
    chestY: rig.chestY,
    waistY: rig.waistY,
    hipY: rig.hipY,
    neckHalfW: rig.neckHalfW,
    chestHalfW: rig.chestHalfW,
    waistHalfW: rig.waistHalfW,
    hipHalfW: rig.hipHalfW,
    pelvisShiftX: rig.pelvisShiftX,
    shoulderTiltY: rig.shoulderTiltY,
    hipTiltY: rig.hipTiltY,
    leftShoulder: rig.leftShoulder,
    rightShoulder: rig.rightShoulder,
    leftElbow: rig.leftElbow,
    rightElbow: rig.rightElbow,
    leftArmFront: rig.leftArmFront,
    rightArmFront: rig.rightArmFront,
    hemOffset,
    flare,
    shoulderOutset: 0.4,
  });

  const interior = `${renderInterior ? renderInterior(torso.path, backSleevePaths) : ''}${renderTorsoSideShade(
    ctx,
    palette.topPrimary.dark,
    hemOffset,
    torso.rightShoulderResult.armpitPivot
  )}`;

  return `
    <g data-part="${partTag}">
      ${renderTwoPassFusedGarment({
        backSleevePaths,
        torsoPaths: [torso.path],
        fill: palette.topPrimary.base,
        ink: palette.ink,
        strokeWidth: palette.strokeWidth,
        detailStrokeWidth: palette.detailStrokeWidth,
        underarmCreasePaths: torso.underarmCreasePaths,
        interiorOverlayMarkup: interior,
        foregroundDetailsMarkup: `${renderForeground ? renderForeground() : ''}${backSleeveDetailsMarkup}`,
      })}
    </g>
  `;
}

/** Subtle editorial side-drape shadow on the shaded right side of tops */
function renderTorsoSideShade(
  ctx: LayerRenderContext,
  fill: string,
  hemOffset = 8,
  rightArmpitPivot?: Point2D
): string {
  const { rig } = ctx;
  const { cx, shoulderY, chestY, waistY, hipY, pelvisShiftX: px, shoulderTiltY: sTilt } = rig;
  const waistCx = cx + px * 0.58;
  const hipCx = cx + px;
  const rShY = shoulderY + 2 + sTilt * 0.5;
  const hemY = hipY + hemOffset;
  const topX = rightArmpitPivot ? rightArmpitPivot.x - 1 : rig.rightShoulder.x - 1;
  const topY = rightArmpitPivot ? rightArmpitPivot.y + 1 : rShY + 18;
  return `
    <path d="M ${topX.toFixed(1)} ${topY.toFixed(1)}
      C ${(cx + rig.chestHalfW + 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)},
        ${(waistCx + rig.waistHalfW + 3).toFixed(1)} ${(waistY - 4).toFixed(1)},
        ${(hipCx + rig.hipHalfW + 1).toFixed(1)} ${hemY.toFixed(1)}
      L ${(hipCx + rig.hipHalfW - 8).toFixed(1)} ${(hemY + 2).toFixed(1)}
      C ${(waistCx + rig.waistHalfW - 5).toFixed(1)} ${waistY.toFixed(1)},
        ${(cx + rig.chestHalfW - 7 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)},
        ${(topX - 7).toFixed(1)} ${(topY + 4).toFixed(1)} Z"
      fill="${fill}" opacity="0.24"/>
  `;
}

// ---------------------------------------------------------------------------
// INNER TOPS (Dual-channel: topPrimary + topSecondary)
// ---------------------------------------------------------------------------
export const INNER_TOP_PARTS: PartDefinition[] = [
  {
    id: 'crewTee',
    category: 'innerTop',
    label: { en: 'Crewneck Tee', zh: '极简圆领 T 恤' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'short', 2.4, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-crewTee',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 4,
          flare: 1,
          renderForeground: () => {
            const { rig, palette } = ctx;
            return `
              <path d="M ${(rig.cx - rig.neckHalfW - 3).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)} Q ${rig.cx} ${(rig.neckBaseY + 20).toFixed(1)} ${(rig.cx + rig.neckHalfW + 3).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="3" stroke-linecap="round"/>
              <path d="M ${(rig.cx - rig.neckHalfW - 3).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)} Q ${rig.cx} ${(rig.neckBaseY + 20).toFixed(1)} ${(rig.cx + rig.neckHalfW + 3).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.15" stroke-linecap="round"/>
            `;
          },
        })
    ),
  },
  {
    id: 'ribbedTurtleneck',
    category: 'innerTop',
    label: { en: 'Ribbed Turtleneck', zh: '高领针织打底' },
    styleTags: ['urban-commute', 'euro-vintage', 'campus-minimal'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'long', 1.7, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-turtleneck',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 6,
          flare: 0,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chinY } = rig;
            return `
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topPrimary.dark,
                topY: chinY + 9,
                bottomY: neckBaseY + 5,
                extraHalfW: 2.2,
              })}
              <line x1="${(cx - 5).toFixed(1)}" y1="${(chinY + 13).toFixed(1)}" x2="${(cx - 5.5).toFixed(1)}" y2="${(neckBaseY + 7).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="0.9" opacity="0.5"/>
              <line x1="${(cx + 5).toFixed(1)}" y1="${(chinY + 13).toFixed(1)}" x2="${(cx + 5.5).toFixed(1)}" y2="${(neckBaseY + 7).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="0.9" opacity="0.5"/>
            `;
          },
        })
    ),
  },
  {
    id: 'buttonShirt',
    category: 'innerTop',
    label: { en: 'Oxford Shirt', zh: '翻领牛津衬衫' },
    styleTags: ['urban-commute', 'campus-minimal', 'euro-vintage'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'long', 2.4, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-oxford',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 8,
          flare: 2,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, hipY, neckHalfW, pelvisShiftX: px } = rig;
            const midX = cx + px * 0.45;
            return `
              <path d="M ${(cx - 3.2).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} L ${(midX - 3.2).toFixed(1)} ${(hipY + 8).toFixed(1)} L ${(midX + 3.2).toFixed(1)} ${(hipY + 8).toFixed(1)} L ${(cx + 3.2).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} Z" fill="${palette.topPrimary.dark}" opacity="0.28"/>
              <line x1="${cx.toFixed(1)}" y1="${(neckBaseY + 14).toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(hipY + 8).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.15"/>
              <path d="M ${(cx - neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 14).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} L ${cx} ${(neckBaseY + 14).toFixed(1)} L ${(cx + 14).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} L ${(cx + neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Q ${cx} ${(neckBaseY + 10).toFixed(1)} ${(cx - neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Z" fill="${palette.topSecondary.lighter}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
              <circle cx="${(cx + px * 0.1).toFixed(1)}" cy="${(neckBaseY + 34).toFixed(1)}" r="1.5" fill="${palette.topSecondary.dark}"/>
              <circle cx="${(cx + px * 0.2).toFixed(1)}" cy="${(neckBaseY + 62).toFixed(1)}" r="1.5" fill="${palette.topSecondary.dark}"/>
              <circle cx="${(cx + px * 0.3).toFixed(1)}" cy="${(neckBaseY + 90).toFixed(1)}" r="1.5" fill="${palette.topSecondary.dark}"/>
              <circle cx="${(cx + px * 0.38).toFixed(1)}" cy="${(neckBaseY + 118).toFixed(1)}" r="1.5" fill="${palette.topSecondary.dark}"/>
            `;
          },
        })
    ),
  },
  {
    id: 'bretonStriped',
    category: 'innerTop',
    label: { en: 'Breton Striped Top', zh: '海魂条纹长袖' },
    styleTags: ['euro-vintage', 'campus-minimal', 'street-tech'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'threeQuarter', 2.2, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-breton',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 6,
          flare: 1.5,
          renderInterior: (torsoPath, backPaths) => {
            const { rig, palette, clipPrefix } = ctx;
            const clipId = `${clipPrefix}-breton-clip`;
            const stripes = Array.from({ length: 16 }, (_, idx) => {
              const y = rig.shoulderY + 12 + idx * 15;
              return `<rect x="${(rig.cx - 115).toFixed(1)}" y="${y.toFixed(1)}" width="230" height="5.5" fill="${palette.topSecondary.base}" opacity="0.88"/>`;
            }).join('');
            const clipPaths = [torsoPath, ...backPaths]
              .filter((d) => d.trim().length > 0)
              .map((d) => `<path d="${d}"/>`)
              .join('');
            return `
              <defs><clipPath id="${clipId}">${clipPaths}</clipPath></defs>
              <g clip-path="url(#${clipId})">${stripes}</g>
            `;
          },
        })
    ),
  },
  {
    id: 'relaxedHoodie',
    category: 'innerTop',
    label: { en: 'Relaxed Hoodie', zh: '抽绳连帽卫衣' },
    styleTags: ['street-tech'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.4, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-hoodie',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 14,
          flare: 5,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, waistY, hipY, pelvisShiftX: px } = rig;
            const wCx = cx + px * 0.65;
            return `
              <path d="M ${(cx - 24).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Q ${cx} ${(neckBaseY + 24).toFixed(1)} ${(cx + 24).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} C ${(cx + 28).toFixed(1)} ${(neckBaseY + 18).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(neckBaseY + 31).toFixed(1)}, ${cx} ${(neckBaseY + 29).toFixed(1)} C ${(cx - 14).toFixed(1)} ${(neckBaseY + 31).toFixed(1)}, ${(cx - 28).toFixed(1)} ${(neckBaseY + 18).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Z" fill="${palette.topPrimary.dark}" stroke="${palette.ink}" stroke-width="1.35"/>
              <line x1="${(cx - 5).toFixed(1)}" y1="${(neckBaseY + 22).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(neckBaseY + 52).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="${(cx + 5).toFixed(1)}" y1="${(neckBaseY + 22).toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${(neckBaseY + 52).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="1.8" stroke-linecap="round"/>
              <path d="M ${(wCx - 22).toFixed(1)} ${(waistY + 12).toFixed(1)} L ${(wCx + 22).toFixed(1)} ${(waistY + 12).toFixed(1)} L ${(wCx + 28).toFixed(1)} ${(hipY + 8).toFixed(1)} L ${(wCx - 28).toFixed(1)} ${(hipY + 8).toFixed(1)} Z" fill="${palette.topPrimary.dark}" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
            `;
          },
        })
    ),
  },
  {
    id: 'knitTank',
    category: 'innerTop',
    label: { en: 'Tailored Tank', zh: '极简针织背心' },
    styleTags: ['campus-minimal', 'street-tech', 'urban-commute'],
    sleeveType: 'sleeveless',
    slices: [
      {
        plane: 'innerTop',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, neckBaseY, shoulderY, chestY, waistY, hipY, pelvisShiftX: px, shoulderTiltY: sTilt } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const lShY = shoulderY - sTilt * 0.4;
          const rShY = shoulderY + sTilt * 0.4;
          const tankPath = `
            M ${(cx - rig.neckHalfW - 8).toFixed(1)} ${(lShY - 1).toFixed(1)}
            L ${(cx - rig.shoulderHalfW + 8).toFixed(1)} ${(lShY + 3).toFixed(1)}
            Q ${(cx - rig.chestHalfW - 2 + px * 0.2).toFixed(1)} ${(lShY + 34).toFixed(1)} ${(cx - rig.chestHalfW - 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)}
            C ${(wCx - rig.waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}, ${(hCx - rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)}, ${(hCx - rig.hipHalfW).toFixed(1)} ${(hipY + 5).toFixed(1)}
            Q ${hCx.toFixed(1)} ${(hipY + 10).toFixed(1)} ${(hCx + rig.hipHalfW).toFixed(1)} ${(hipY + 5).toFixed(1)}
            C ${(hCx + rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)}, ${(wCx + rig.waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)}, ${(cx + rig.chestHalfW + 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)}
            Q ${(cx + rig.chestHalfW + 2 + px * 0.2).toFixed(1)} ${(rShY + 34).toFixed(1)} ${(cx + rig.shoulderHalfW - 8).toFixed(1)} ${(rShY + 3).toFixed(1)}
            L ${(cx + rig.neckHalfW + 8).toFixed(1)} ${(rShY - 1).toFixed(1)}
            Q ${cx} ${(neckBaseY + 28).toFixed(1)} ${(cx - rig.neckHalfW - 8).toFixed(1)} ${(lShY - 1).toFixed(1)} Z
          `;
          return `
            <g data-part="top-tank">
              <path d="${tankPath}" fill="${palette.topPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <path d="M ${(cx - rig.neckHalfW - 7).toFixed(1)} ${(lShY + 2).toFixed(1)} Q ${cx} ${(neckBaseY + 31).toFixed(1)} ${(cx + rig.neckHalfW + 7).toFixed(1)} ${(rShY + 2).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="2.2" stroke-linecap="round"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'mandarinCollarTop',
    category: 'innerTop',
    label: { en: 'Mandarin Collar Shirt', zh: '新中式立领盘扣衫' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-southwest'],
    styleTags: ['new-chinese'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'threeQuarter', 2.8, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-mandarin',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 10,
          flare: 2.5,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chestY } = rig;
            return `
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topPrimary.dark,
                topY: neckBaseY - 7,
                bottomY: neckBaseY + 4.5,
                extraHalfW: 2.4,
                hasCenterNotch: true,
                trimColor: palette.topSecondary.base,
              })}
              <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7).toFixed(1)} Q ${(cx + 15).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} ${(cx + 17).toFixed(1)} ${(chestY + 28).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7).toFixed(1)} Q ${(cx + 15).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} ${(cx + 17).toFixed(1)} ${(chestY + 28).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1" stroke-linecap="round"/>
              <line x1="${(cx + 4).toFixed(1)}" y1="${(neckBaseY + 14).toFixed(1)}" x2="${(cx + 12).toFixed(1)}" y2="${(neckBaseY + 14).toFixed(1)}" stroke="${palette.topSecondary.darker}" stroke-width="1.9" stroke-linecap="round"/>
              <line x1="${(cx + 10).toFixed(1)}" y1="${(neckBaseY + 25).toFixed(1)}" x2="${(cx + 18).toFixed(1)}" y2="${(neckBaseY + 25).toFixed(1)}" stroke="${palette.topSecondary.darker}" stroke-width="1.9" stroke-linecap="round"/>
              <line x1="${(cx + 13).toFixed(1)}" y1="${(neckBaseY + 37).toFixed(1)}" x2="${(cx + 21).toFixed(1)}" y2="${(neckBaseY + 37).toFixed(1)}" stroke="${palette.topSecondary.darker}" stroke-width="1.9" stroke-linecap="round"/>
            `;
          },
        })
    ),
  },
  {
    id: 'poloKnit',
    category: 'innerTop',
    label: { en: 'Minimal Knit Polo', zh: '极简针织 Polo' },
    regionTags: ['cn-lingnan', 'cn-north', 'cn-southwest', 'global-eastasia'],
    styleTags: ['campus-minimal', 'urban-commute'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'short', 2.4, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-polo',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 5,
          flare: 1,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, neckHalfW } = rig;
            return `
              <path d="M ${(cx - neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 12).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} L ${cx.toFixed(1)} ${(neckBaseY + 12).toFixed(1)} L ${(cx + 12).toFixed(1)} ${(neckBaseY + 20).toFixed(1)} L ${(cx + neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Z" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
              <line x1="${cx.toFixed(1)}" y1="${(neckBaseY + 12).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(neckBaseY + 36).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.25" stroke-linecap="round"/>
            `;
          },
        })
    ),
  },
  {
    id: 'qipaoStandTop',
    category: 'innerTop',
    label: { en: 'Modern Qipao Blouse', zh: '新中式改良旗袍衫' },
    regionTags: ['cn-jiangnan', 'cn-lingnan', 'cn-north'],
    styleTags: ['new-chinese'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'short', 1.4, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) => {
        const { rig, palette } = ctx;
        const {
          cx,
          neckBaseY,
          shoulderY,
          chestY,
          waistY,
          hipY,
          neckHalfW,
          pelvisShiftX: px,
          shoulderTiltY: sTilt,
        } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const lShY = shoulderY + 2 - sTilt * 0.5;
        const rShY = shoulderY + 2 + sTilt * 0.5;
        const hemY = hipY + 4;
        const leftNeck = { x: cx - neckHalfW - 3, y: neckBaseY + 2 };
        const rightNeck = { x: cx + neckHalfW + 3, y: neckBaseY + 2 };
        const leftSide = solveDynamicShoulderSide({
          side: 'left',
          neckEdge: leftNeck,
          shoulder: rig.leftShoulder,
          baseShoulderY: lShY,
          chestEdgeX: cx - rig.chestHalfW - 1.5 + px * 0.2,
          chestY,
          elevation: computeArmElevation(rig.leftShoulder, rig.leftElbow, 'left'),
          shoulderOutset: 0.2,
        });
        const rightSide = solveDynamicShoulderSide({
          side: 'right',
          neckEdge: rightNeck,
          shoulder: rig.rightShoulder,
          baseShoulderY: rShY,
          chestEdgeX: cx + rig.chestHalfW + 1.5 + px * 0.2,
          chestY,
          elevation: computeArmElevation(rig.rightShoulder, rig.rightElbow, 'right'),
          shoulderOutset: 0.2,
        });
        const torsoQipao = `
          M ${leftNeck.x.toFixed(1)} ${leftNeck.y.toFixed(1)}
          C ${leftSide.trapeziusCtrl.x.toFixed(1)} ${leftSide.trapeziusCtrl.y.toFixed(1)},
            ${leftSide.shoulderTop.x.toFixed(1)} ${leftSide.shoulderTop.y.toFixed(1)},
            ${leftSide.armpitPivot.x.toFixed(1)} ${leftSide.armpitPivot.y.toFixed(1)}
          C ${leftSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
            ${(wCx - rig.waistHalfW - 2).toFixed(1)} ${(waistY - 4).toFixed(1)},
            ${(hCx - rig.hipHalfW - 1).toFixed(1)} ${hemY.toFixed(1)}
          Q ${(hCx - rig.hipHalfW * 0.45).toFixed(1)} ${(hemY + 6).toFixed(1)} ${hCx.toFixed(1)} ${(hemY + 5).toFixed(1)}
          Q ${(hCx + rig.hipHalfW * 0.45).toFixed(1)} ${(hemY + 6).toFixed(1)} ${(hCx + rig.hipHalfW + 1).toFixed(1)} ${hemY.toFixed(1)}
          C ${(wCx + rig.waistHalfW + 2).toFixed(1)} ${(waistY - 4).toFixed(1)},
            ${rightSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
            ${rightSide.armpitPivot.x.toFixed(1)} ${rightSide.armpitPivot.y.toFixed(1)}
          C ${rightSide.shoulderTop.x.toFixed(1)} ${rightSide.shoulderTop.y.toFixed(1)},
            ${rightSide.trapeziusCtrl.x.toFixed(1)} ${rightSide.trapeziusCtrl.y.toFixed(1)},
            ${rightNeck.x.toFixed(1)} ${rightNeck.y.toFixed(1)} Z
        `;
        const underarmCreasePaths: string[] = [];
        if (!rig.leftArmFront) underarmCreasePaths.push(leftSide.armpitCreasePath);
        if (!rig.rightArmFront) underarmCreasePaths.push(rightSide.armpitCreasePath);
        const fg = `
          <path d="M ${(cx + 1).toFixed(1)} ${(neckBaseY + 7).toFixed(1)} C ${(cx + 18).toFixed(1)} ${(neckBaseY + 13).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(chestY + 8).toFixed(1)}, ${(wCx + 19).toFixed(1)} ${(waistY + 4).toFixed(1)} L ${(hCx + 21).toFixed(1)} ${(hemY + 2).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M ${(cx + 1).toFixed(1)} ${(neckBaseY + 7).toFixed(1)} C ${(cx + 18).toFixed(1)} ${(neckBaseY + 13).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(chestY + 8).toFixed(1)}, ${(wCx + 19).toFixed(1)} ${(waistY + 4).toFixed(1)} L ${(hCx + 21).toFixed(1)} ${(hemY + 2).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1" stroke-linecap="round"/>
          ${renderCurvedStandCollar(ctx, {
            fill: palette.topPrimary.dark,
            topY: neckBaseY - 7,
            bottomY: neckBaseY + 4,
            extraHalfW: 2.3,
            hasCenterNotch: true,
            trimColor: palette.topSecondary.base,
          })}
          <ellipse cx="${cx.toFixed(1)}" cy="${(neckBaseY + 15).toFixed(1)}" rx="3.8" ry="5" fill="${palette.skin.base}" stroke="${palette.topSecondary.base}" stroke-width="1.6"/>
          <ellipse cx="${cx.toFixed(1)}" cy="${(neckBaseY + 15).toFixed(1)}" rx="3.8" ry="5" fill="none" stroke="${palette.ink}" stroke-width="0.95"/>
          <circle cx="${(cx + 11).toFixed(1)}" cy="${(neckBaseY + 13).toFixed(1)}" r="1.9" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="0.85"/>
          <circle cx="${(cx + 18).toFixed(1)}" cy="${(chestY - 1).toFixed(1)}" r="1.9" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="0.85"/>
          ${backSleeveDetailsMarkup}
        `;
        return `
          <g data-part="top-qipao">
            ${renderTwoPassFusedGarment({
              backSleevePaths,
              torsoPaths: [torsoQipao],
              fill: palette.topPrimary.base,
              ink: palette.ink,
              strokeWidth: palette.strokeWidth,
              detailStrokeWidth: palette.detailStrokeWidth,
              underarmCreasePaths,
              interiorOverlayMarkup: renderTorsoSideShade(
                ctx,
                palette.topPrimary.dark,
                4,
                rightSide.armpitPivot
              ),
              foregroundDetailsMarkup: fg,
            })}
          </g>
        `;
      }
    ),
  },
  {
    id: 'songCrossCollarTop',
    category: 'innerTop',
    label: { en: 'Song Cross-Collar Top', zh: '宋制交领飞机袖衫' },
    regionTags: ['cn-jiangnan', 'cn-southwest', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'threeQuarter', 4.6, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-song-cross',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 11,
          flare: 3.5,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chestY, waistY, pelvisShiftX: px } = rig;
            const wCx = cx + px * 0.58;
            return `
              <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx + 10).toFixed(1)} ${(chestY + 14).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="6.2" stroke-linecap="round"/>
              <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx + 10).toFixed(1)} ${(chestY + 14).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.15" stroke-linecap="round"/>
              <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 2).toFixed(1)} ${(chestY + 5).toFixed(1)}" fill="none" stroke="${palette.topSecondary.dark}" stroke-width="5.8" stroke-linecap="round"/>
              <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 2).toFixed(1)} ${(chestY + 5).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.15" stroke-linecap="round"/>
              <path d="M ${(wCx + rig.waistHalfW + 1).toFixed(1)} ${(waistY - 2).toFixed(1)} Q ${(wCx + rig.waistHalfW + 12).toFixed(1)} ${(waistY + 12).toFixed(1)} ${(wCx + rig.waistHalfW + 8).toFixed(1)} ${(waistY + 34).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M ${(wCx + rig.waistHalfW + 1).toFixed(1)} ${(waistY - 2).toFixed(1)} Q ${(wCx + rig.waistHalfW + 4).toFixed(1)} ${(waistY + 14).toFixed(1)} ${(wCx + rig.waistHalfW - 1).toFixed(1)} ${(waistY + 30).toFixed(1)}" fill="none" stroke="${palette.topSecondary.darker}" stroke-width="2.1" stroke-linecap="round"/>
            `;
          },
        })
    ),
  },
  {
    id: 'zhongshanShirt',
    category: 'innerTop',
    label: { en: 'Linen Zen Tunic', zh: '禅意立领对襟男衫' },
    regionTags: ['cn-north', 'cn-jiangnan', 'cn-lingnan', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.1, ctx),
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-zhongshan',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 13,
          flare: 2,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chestY, waistY, hipY, pelvisShiftX: px } = rig;
            const midX = cx + px * 0.45;
            return `
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topPrimary.dark,
                topY: neckBaseY - 7,
                bottomY: neckBaseY + 4.5,
                extraHalfW: 2.4,
                hasCenterNotch: true,
              })}
              <line x1="${cx.toFixed(1)}" y1="${(neckBaseY + 7.5).toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(hipY + 12).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.2"/>
              <line x1="${(cx - 7).toFixed(1)}" y1="${(neckBaseY + 20).toFixed(1)}" x2="${(cx + 7).toFixed(1)}" y2="${(neckBaseY + 20).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
              <line x1="${(cx - 7 + px * 0.2).toFixed(1)}" y1="${(chestY + 4).toFixed(1)}" x2="${(cx + 7 + px * 0.2).toFixed(1)}" y2="${(chestY + 4).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
              <line x1="${(cx - 7 + px * 0.45).toFixed(1)}" y1="${(waistY - 4).toFixed(1)}" x2="${(cx + 7 + px * 0.45).toFixed(1)}" y2="${(waistY - 4).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
              <rect x="${(cx + 12 + px * 0.2).toFixed(1)}" y="${(chestY - 4).toFixed(1)}" width="13" height="14" rx="1.5" fill="${palette.topPrimary.dark}" opacity="0.42" stroke="${palette.ink}" stroke-width="1.1"/>
            `;
          },
        })
    ),
  },
  {
    id: 'pipaVestTop',
    category: 'innerTop',
    label: { en: 'Halter Silk Camisole', zh: '新中式挂脖立领坎肩' },
    regionTags: ['cn-lingnan', 'cn-jiangnan', 'cn-southwest'],
    styleTags: ['new-chinese'],
    sleeveType: 'sleeveless',
    slices: [
      {
        plane: 'innerTop',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, neckBaseY, shoulderY, chestY, waistY, hipY, neckHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const vestPath = `
            M ${(cx - neckHalfW - 1).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
            C ${(cx - neckHalfW - 6).toFixed(1)} ${(shoulderY + 18).toFixed(1)},
              ${(cx - rig.chestHalfW + px * 0.2).toFixed(1)} ${(chestY - 12).toFixed(1)},
              ${(cx - rig.chestHalfW - 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)}
            C ${(wCx - rig.waistHalfW - 2).toFixed(1)} ${waistY.toFixed(1)},
              ${(hCx - rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)},
              ${(hCx - rig.hipHalfW).toFixed(1)} ${(hipY + 4).toFixed(1)}
            Q ${hCx.toFixed(1)} ${(hipY + 10).toFixed(1)} ${(hCx + rig.hipHalfW).toFixed(1)} ${(hipY + 4).toFixed(1)}
            C ${(hCx + rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)},
              ${(wCx + rig.waistHalfW + 2).toFixed(1)} ${waistY.toFixed(1)},
              ${(cx + rig.chestHalfW + 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)}
            C ${(cx + rig.chestHalfW + px * 0.2).toFixed(1)} ${(chestY - 12).toFixed(1)},
              ${(cx + neckHalfW + 6).toFixed(1)} ${(shoulderY + 18).toFixed(1)},
              ${(cx + neckHalfW + 1).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} Z
          `;
          return `
            <g data-part="top-halter-chinese">
              <path d="${vestPath}" fill="${palette.topPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topSecondary.base,
                topY: neckBaseY - 7,
                bottomY: neckBaseY + 3.8,
                extraHalfW: 2.3,
                hasCenterNotch: true,
              })}
              <line x1="${cx.toFixed(1)}" y1="${(neckBaseY + 7).toFixed(1)}" x2="${wCx.toFixed(1)}" y2="${(waistY + 4).toFixed(1)}" stroke="${palette.topSecondary.base}" stroke-width="2.1" stroke-linecap="round"/>
              <circle cx="${cx.toFixed(1)}" cy="${(neckBaseY + 16).toFixed(1)}" r="1.9" fill="${palette.topSecondary.darker}"/>
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'mingAoShirt',
    category: 'innerTop',
    label: { en: 'Ming Pipa-Sleeve Ao', zh: '明制立领琵琶袖长袄' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-northwest'],
    styleTags: ['ming-hanfu'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => {
        const { rig, character } = ctx;
        const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
        const s = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
        const e = side === 'left' ? rig.leftElbow : rig.rightElbow;
        const w = side === 'left' ? rig.leftWrist : rig.rightWrist;
        const elev = computeArmElevation(s, e, side);
        const dir = side === 'left' ? -1 : 1;
        const isUnderVestFront = isSleevelessVestOuterwear(character.parts.outerwear) && isFront;

        // 抬臂或前侧手臂时自动退化为贴合肩线的琵琶分段袖，并用 openStrokePath 消除纸娃娃接缝
        if (isFront || elev.liftRatio >= 0.25) {
          const sleeve = buildTailoredSleevePaths({
            shoulder: s,
            elbow: e,
            wrist: w,
            length: 'long',
            rShoulder: rig.armWidth * 0.78 + 3.0,
            rElbow: rig.armWidth * 0.92 + 5.2,
            rWrist: rig.armWidth * 0.46 + 1.4,
            isFront,
            side,
            torsoCenterX: rig.cx,
            shoulderTopTarget: {
              x: s.x + dir * 0.4 - dir * elev.liftRatio * 2.8,
              y: rig.shoulderY + 3.5 + dir * rig.shoulderTiltY * 0.5 - elev.liftRatio * 3.8,
            },
            underVest: isUnderVestFront,
          });
          return {
            path: sleeve.fillPath,
            openStrokePath: sleeve.openStrokePath,
          };
        }

        const cuffEnd = computeSleeveCuffPoint(s, e, w, 'long');
        const r = rig.armWidth * 0.66;
        return {
          path: `
            M ${(s.x - dir * r * 0.25).toFixed(1)} ${(s.y - r * 0.74).toFixed(1)}
            Q ${(s.x + dir * r * 0.62).toFixed(1)} ${(s.y - r * 0.16).toFixed(1)} ${(e.x + dir * 5).toFixed(1)} ${(e.y - 4).toFixed(1)}
            L ${(cuffEnd.x + dir * 4.5).toFixed(1)} ${(cuffEnd.y - 4).toFixed(1)}
            Q ${cuffEnd.x.toFixed(1)} ${(cuffEnd.y + 4).toFixed(1)} ${(cuffEnd.x - dir * 5.5).toFixed(1)} ${(cuffEnd.y + 4).toFixed(1)}
            C ${(e.x - dir * 20).toFixed(1)} ${(e.y + 28).toFixed(1)},
              ${(s.x - dir * 16).toFixed(1)} ${(s.y + 42).toFixed(1)},
              ${(s.x - dir * 2).toFixed(1)} ${(s.y + 16).toFixed(1)} Z
          `,
          openStrokePath: '',
        };
      },
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-ming-ao',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 28,
          flare: 6,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chestY, waistY, pelvisShiftX: px } = rig;
            const wCx = cx + px * 0.58;
            return `
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topPrimary.dark,
                topY: neckBaseY - 7,
                bottomY: neckBaseY + 5,
                extraHalfW: 2.6,
                hasCenterNotch: false,
                trimColor: palette.topSecondary.base,
              })}
              <circle cx="${(cx - 2.3).toFixed(1)}" cy="${(neckBaseY + 0.5).toFixed(1)}" r="1.9" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="0.85"/>
              <circle cx="${(cx + 2.3).toFixed(1)}" cy="${(neckBaseY + 0.5).toFixed(1)}" r="1.9" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="0.85"/>
              <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7.5).toFixed(1)} Q ${(cx + 18).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} ${(cx + 20).toFixed(1)} ${(chestY + 34).toFixed(1)} L ${(wCx + 22).toFixed(1)} ${(waistY + 36).toFixed(1)}" fill="none" stroke="${palette.topSecondary.base}" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7.5).toFixed(1)} Q ${(cx + 18).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} ${(cx + 20).toFixed(1)} ${(chestY + 34).toFixed(1)} L ${(wCx + 22).toFixed(1)} ${(waistY + 36).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1"/>
            `;
          },
        })
    ),
  },
  {
    id: 'victorianLaceBlouse',
    category: 'innerTop',
    label: { en: 'Victorian Ruffle Blouse', zh: '欧式羊腿袖木耳领衬衫' },
    regionTags: ['global-west'],
    styleTags: ['euro-vintage'],
    slices: buildSleevedInnerTopSlices(
      (side, ctx) => {
        const { rig, character } = ctx;
        const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
        const s = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
        const e = side === 'left' ? rig.leftElbow : rig.rightElbow;
        const w = side === 'left' ? rig.leftWrist : rig.rightWrist;
        const elev = computeArmElevation(s, e, side);
        const dir = side === 'left' ? -1 : 1;
        const isUnderVestFront = isSleevelessVestOuterwear(character.parts.outerwear) && isFront;
        const sleeve = buildTailoredSleevePaths({
          shoulder: s,
          elbow: e,
          wrist: w,
          length: 'long',
          rShoulder: rig.armWidth * 0.94 + 4.8,
          rElbow: rig.armWidth * 0.65 + 2.8,
          rWrist: rig.armWidth * 0.45 + 1.2,
          isPuffed: true,
          isFront,
          side,
          torsoCenterX: rig.cx,
          shoulderTopTarget: {
            x: s.x + dir * 0.4 - dir * elev.liftRatio * 2.8,
            y: rig.shoulderY + 3.5 + dir * rig.shoulderTiltY * 0.5 - elev.liftRatio * 3.8,
          },
          underVest: isUnderVestFront,
        });
        return {
          path: sleeve.fillPath,
          openStrokePath: sleeve.openStrokePath,
        };
      },
      (ctx, backSleevePaths, backSleeveDetailsMarkup) =>
        renderEditorialStandardInnerTop({
          ctx,
          partTag: 'top-victorian-blouse',
          backSleevePaths,
          backSleeveDetailsMarkup,
          hemOffset: 8,
          flare: 2,
          renderForeground: () => {
            const { rig, palette } = ctx;
            const { cx, neckBaseY, chinY, chestY, hipY, pelvisShiftX: px } = rig;
            const midX = cx + px * 0.45;
            return `
              ${renderCurvedStandCollar(ctx, {
                fill: palette.topPrimary.light,
                topY: chinY + 10,
                bottomY: neckBaseY + 4.5,
                extraHalfW: 2.6,
                trimColor: palette.topSecondary.base,
              })}
              <path d="M ${(cx - 6).toFixed(1)} ${(neckBaseY + 7).toFixed(1)} L ${(cx + 6).toFixed(1)} ${(neckBaseY + 7).toFixed(1)} L ${(cx + 8).toFixed(1)} ${(chestY + 24).toFixed(1)} Q ${cx.toFixed(1)} ${(chestY + 30).toFixed(1)} ${(cx - 8).toFixed(1)} ${(chestY + 24).toFixed(1)} Z" fill="${palette.topPrimary.light}" stroke="${palette.ink}" stroke-width="1.15"/>
              <ellipse cx="${cx.toFixed(1)}" cy="${(neckBaseY + 12).toFixed(1)}" rx="4" ry="5" fill="${palette.topSecondary.base}" stroke="${palette.ink}" stroke-width="1.1"/>
              <line x1="${cx.toFixed(1)}" y1="${(chestY + 29).toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(hipY + 8).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1" opacity="0.6"/>
            `;
          },
        })
    ),
  },
];

// ---------------------------------------------------------------------------
// MULTI-SLICE OUTERWEAR (outerwearBack + outerwearFront + outerLeft/RightSleeveFront)
// ---------------------------------------------------------------------------
function renderOpenCoatPanels(
  ctx: LayerRenderContext,
  hemY: number,
  hemFlare: number,
  variant: 'blazer' | 'trench' | 'cardigan' | 'moto' | 'denim' | 'cape',
  backSleevePaths: string[] = [],
  extraDetailsMarkup = ''
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const { cx, neckBaseY, shoulderY, waistY, hipY, pelvisShiftX: px, shoulderTiltY: sTilt } = rig;
  const hCx = cx + px;
  const lShY = shoulderY + 2 - sTilt * 0.5;
  const rShY = shoulderY + 2 + sTilt * 0.5;

  // 外套开襟门襟解算：与背侧袖片实时共融肩点，避免吊臂/叉腰时出现腋下割裂线
  const leftRes = solveOpenPanelShoulderSide({
    side: 'left',
    neckEdge: { x: cx - rig.neckHalfW - 3, y: neckBaseY + 2 },
    shoulder: rig.leftShoulder,
    elbow: rig.leftElbow,
    baseShoulderTopY: lShY,
    chestEdgeX: cx - rig.chestHalfW - 2.5 + px * 0.2,
    chestY: rig.chestY,
    armFront: rig.leftArmFront,
    shoulderOutset: 2.6,
    baseArmpitDrop: 16,
  });
  const rightRes = solveOpenPanelShoulderSide({
    side: 'right',
    neckEdge: { x: cx + rig.neckHalfW + 3, y: neckBaseY + 2 },
    shoulder: rig.rightShoulder,
    elbow: rig.rightElbow,
    baseShoulderTopY: rShY,
    chestEdgeX: cx + rig.chestHalfW + 2.5 + px * 0.2,
    chestY: rig.chestY,
    armFront: rig.rightArmFront,
    shoulderOutset: 2.6,
    baseArmpitDrop: 16,
  });

  const leftPanel = `
    M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
    Q ${leftRes.shoulderCap.x.toFixed(1)} ${leftRes.shoulderCap.y.toFixed(1)},
      ${leftRes.shoulderApex.x.toFixed(1)} ${leftRes.shoulderApex.y.toFixed(1)}
    C ${leftRes.underarmEntry.x.toFixed(1)} ${leftRes.underarmEntry.y.toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${(leftRes.armpitPivot.y - 2).toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${leftRes.armpitPivot.y.toFixed(1)}
    C ${(leftRes.armpitPivot.x - 1).toFixed(1)} ${waistY.toFixed(1)},
      ${(hCx - rig.hipHalfW - hemFlare).toFixed(1)} ${(hemY - 40).toFixed(1)},
      ${(hCx - rig.hipHalfW - hemFlare).toFixed(1)} ${hemY.toFixed(1)}
    L ${(hCx - 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
    L ${(cx - 11).toFixed(1)} ${(neckBaseY + 46).toFixed(1)}
    Z
  `;
  const rightPanel = `
    M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
    Q ${rightRes.shoulderCap.x.toFixed(1)} ${rightRes.shoulderCap.y.toFixed(1)},
      ${rightRes.shoulderApex.x.toFixed(1)} ${rightRes.shoulderApex.y.toFixed(1)}
    C ${rightRes.underarmEntry.x.toFixed(1)} ${rightRes.underarmEntry.y.toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${(rightRes.armpitPivot.y - 2).toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${rightRes.armpitPivot.y.toFixed(1)}
    C ${(rightRes.armpitPivot.x + 1).toFixed(1)} ${waistY.toFixed(1)},
      ${(hCx + rig.hipHalfW + hemFlare).toFixed(1)} ${(hemY - 40).toFixed(1)},
      ${(hCx + rig.hipHalfW + hemFlare).toFixed(1)} ${hemY.toFixed(1)}
    L ${(hCx + 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
    L ${(cx + 11).toFixed(1)} ${(neckBaseY + 46).toFixed(1)}
    Z
  `;

  let details = '';
  if (variant === 'blazer' || variant === 'trench') {
    details = `
      <path d="M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 26).toFixed(1)} ${(neckBaseY + 44).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(neckBaseY + 52).toFixed(1)} Z" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx + 26).toFixed(1)} ${(neckBaseY + 44).toFixed(1)} L ${(cx + 11).toFixed(1)} ${(neckBaseY + 52).toFixed(1)} Z" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
      <line x1="${(hCx - 32).toFixed(1)}" y1="${(hipY - 8).toFixed(1)}" x2="${(hCx - 16).toFixed(1)}" y2="${(hipY - 8).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2" stroke-linecap="round"/>
      <line x1="${(hCx + 16).toFixed(1)}" y1="${(hipY - 8).toFixed(1)}" x2="${(hCx + 32).toFixed(1)}" y2="${(hipY - 8).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${(hCx - 16).toFixed(1)}" cy="${(waistY + 6).toFixed(1)}" r="2.1" fill="${palette.outerSecondary.base}"/>
      <circle cx="${(hCx + 16).toFixed(1)}" cy="${(waistY + 6).toFixed(1)}" r="2.1" fill="${palette.outerSecondary.base}"/>
    `;
  } else if (variant === 'moto') {
    details = `
      <path d="M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx - 30).toFixed(1)} ${(neckBaseY + 38).toFixed(1)} L ${(cx - 13).toFixed(1)} ${(neckBaseY + 48).toFixed(1)} Z" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx + 30).toFixed(1)} ${(neckBaseY + 38).toFixed(1)} L ${(cx + 13).toFixed(1)} ${(neckBaseY + 48).toFixed(1)} Z" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1.35" stroke-linejoin="round"/>
      <line x1="${(cx - 14).toFixed(1)}" y1="${(neckBaseY + 52).toFixed(1)}" x2="${(hCx - 14).toFixed(1)}" y2="${(hemY - 4).toFixed(1)}" stroke="${palette.outerSecondary.light}" stroke-width="1.7" stroke-dasharray="3 2"/>
      <line x1="${(cx + 14).toFixed(1)}" y1="${(neckBaseY + 52).toFixed(1)}" x2="${(hCx + 14).toFixed(1)}" y2="${(hemY - 4).toFixed(1)}" stroke="${palette.outerSecondary.light}" stroke-width="1.7" stroke-dasharray="3 2"/>
    `;
  } else if (variant === 'denim') {
    details = `
      <rect x="${(cx - 30).toFixed(1)}" y="${(rig.chestY - 8).toFixed(1)}" width="14" height="16" rx="1.5" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
      <rect x="${(cx + 16).toFixed(1)}" y="${(rig.chestY - 8).toFixed(1)}" width="14" height="16" rx="1.5" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
      <line x1="${(cx - 15).toFixed(1)}" y1="${(neckBaseY + 40).toFixed(1)}" x2="${(hCx - 15).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="1.1" stroke-dasharray="3 3"/>
      <line x1="${(cx + 15).toFixed(1)}" y1="${(neckBaseY + 40).toFixed(1)}" x2="${(hCx + 15).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="1.1" stroke-dasharray="3 3"/>
    `;
  } else if (variant === 'cardigan') {
    details = `
      <line x1="${(cx - 12).toFixed(1)}" y1="${(neckBaseY + 44).toFixed(1)}" x2="${(hCx - 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="3" stroke-linecap="round"/>
      <line x1="${(cx + 12).toFixed(1)}" y1="${(neckBaseY + 44).toFixed(1)}" x2="${(hCx + 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="3" stroke-linecap="round"/>
    `;
  }

  const underarmCreases = [leftRes.underarmCreasePath, rightRes.underarmCreasePath].filter(Boolean);

  return `
    <g data-part="outer-${variant}-front">
      ${renderTwoPassFusedGarment({
        backSleevePaths,
        torsoPaths: [leftPanel, rightPanel],
        fill: palette.outerPrimary.base,
        ink: palette.ink,
        strokeWidth: sw,
        detailStrokeWidth: palette.detailStrokeWidth,
        underarmCreasePaths: underarmCreases,
        foregroundDetailsMarkup: `${details}${extraDetailsMarkup}`,
      })}
    </g>
  `;
}

function renderCoatBackSlice(ctx: LayerRenderContext, hemY: number, hemFlare: number): string {
  const { rig, palette } = ctx;
  const { shoulderY, hipY, pelvisShiftX: px } = rig;
  const hCx = rig.cx + px;
  return `
    <path d="M ${(rig.leftShoulder.x - 3).toFixed(1)} ${(shoulderY + 8).toFixed(1)}
      L ${(hCx - rig.hipHalfW - hemFlare - 4).toFixed(1)} ${(hemY + 4).toFixed(1)}
      Q ${hCx.toFixed(1)} ${(hemY + 12).toFixed(1)} ${(hCx + rig.hipHalfW + hemFlare + 4).toFixed(1)} ${(hemY + 4).toFixed(1)}
      L ${(rig.rightShoulder.x + 3).toFixed(1)} ${(shoulderY + 8).toFixed(1)} Z"
      fill="${palette.outerPrimary.darker}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>
    <path d="M ${(hCx - rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)} L ${(hCx + rig.hipHalfW).toFixed(1)} ${hipY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="1.2" opacity="0.38"/>
  `;
}

export const OUTERWEAR_PARTS: PartDefinition[] = [
  {
    id: 'none',
    category: 'outerwear',
    label: { en: 'No Outerwear', zh: '单穿无外套' },
    isNone: true,
    slices: [],
  },
  {
    id: 'tailoredBlazer',
    category: 'outerwear',
    label: { en: 'Tailored Blazer', zh: '廓形西装外套' },
    styleTags: ['urban-commute', 'campus-minimal', 'euro-vintage'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.hipY + 34, 6),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.4, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) =>
        renderOpenCoatPanels(ctx, ctx.rig.hipY + 34, 6, 'blazer', backSleevePaths, backDetails)
    ),
  },
  {
    id: 'longTrench',
    category: 'outerwear',
    label: { en: 'Long Trench Coat', zh: '长款风衣' },
    styleTags: ['urban-commute', 'euro-vintage'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.kneeY + 34, 18),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 4.1, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) =>
        renderOpenCoatPanels(ctx, ctx.rig.kneeY + 34, 18, 'trench', backSleevePaths, backDetails)
    ),
  },
  {
    id: 'motoJacket',
    category: 'outerwear',
    label: { en: 'Moto Biker Jacket', zh: '机车皮衣夹克' },
    styleTags: ['street-tech'],
    slices: buildSleevedOuterwearSlices(
      null,
      (side, ctx) => buildStandardSleeveResult(side, 'long', 4.1, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) =>
        renderOpenCoatPanels(ctx, ctx.rig.hipY - 4, 4, 'moto', backSleevePaths, backDetails)
    ),
  },
  {
    id: 'knitCardigan',
    category: 'outerwear',
    label: { en: 'Knit Cardigan', zh: '宽松针织开衫' },
    styleTags: ['campus-minimal', 'euro-vintage', 'urban-commute'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.hipY + 46, 9),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.4, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) =>
        renderOpenCoatPanels(ctx, ctx.rig.hipY + 46, 9, 'cardigan', backSleevePaths, backDetails)
    ),
  },
  {
    id: 'denimJacket',
    category: 'outerwear',
    label: { en: 'Denim Overshirt', zh: '工装丹宁夹克' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: buildSleevedOuterwearSlices(
      null,
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.6, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) =>
        renderOpenCoatPanels(ctx, ctx.rig.hipY + 8, 5, 'denim', backSleevePaths, backDetails)
    ),
  },
  {
    id: 'capeCoat',
    category: 'outerwear',
    label: { en: 'Structured Cape', zh: '斗篷披肩大衣' },
    regionTags: ['cn-northwest', 'global-west'],
    styleTags: ['euro-vintage', 'urban-commute'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.kneeY + 12, 26),
      null,
      (ctx) => renderOpenCoatPanels(ctx, ctx.rig.hipY + 48, 22, 'cape')
    ),
  },
  {
    id: 'chineseWrapCoat',
    category: 'outerwear',
    label: { en: 'New-Chinese Long Coat', zh: '新中式对襟长衫' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-northwest'],
    styleTags: ['new-chinese'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.kneeY + 42, 16),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.6, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const { cx, neckBaseY, waistY, hipY, pelvisShiftX: px } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const collarAndButtons = `
          ${renderCurvedStandCollar(ctx, {
            fill: palette.outerPrimary.dark,
            topY: neckBaseY - 6,
            bottomY: neckBaseY + 4,
            extraHalfW: 2.8,
            hasCenterNotch: true,
          })}
          <line x1="${(cx - 10).toFixed(1)}" y1="${(neckBaseY + 48).toFixed(1)}" x2="${(cx + 10).toFixed(1)}" y2="${(neckBaseY + 48).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="${(wCx - 10).toFixed(1)}" y1="${waistY.toFixed(1)}" x2="${(wCx + 10).toFixed(1)}" y2="${waistY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="${(hCx - 10).toFixed(1)}" y1="${(hipY + 12).toFixed(1)}" x2="${(hCx + 10).toFixed(1)}" y2="${(hipY + 12).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          ${backDetails}
        `;
        return renderOpenCoatPanels(
          ctx,
          rig.kneeY + 42,
          16,
          'cardigan',
          backSleevePaths,
          collarAndButtons
        );
      }
    ),
  },
  {
    id: 'windbreakerParka',
    category: 'outerwear',
    label: { en: 'Urban Windbreaker', zh: '都市机能防风外套' },
    regionTags: ['cn-north', 'cn-lingnan', 'cn-southwest', 'cn-northwest'],
    styleTags: ['street-tech', 'urban-commute'],
    slices: buildSleevedOuterwearSlices(
      null,
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.9, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const { cx, neckBaseY, chestY } = rig;
        const parkaDetails = `
          ${renderCurvedStandCollar(ctx, {
            fill: palette.outerSecondary.base,
            topY: neckBaseY - 7.5,
            bottomY: neckBaseY + 5,
            extraHalfW: 3.4,
          })}
          <line x1="${(cx - 26).toFixed(1)}" y1="${(chestY + 14).toFixed(1)}" x2="${(cx - 15).toFixed(1)}" y2="${(chestY + 14).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="${(cx + 15).toFixed(1)}" y1="${(chestY + 14).toFixed(1)}" x2="${(cx + 26).toFixed(1)}" y2="${(chestY + 14).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          ${backDetails}
        `;
        return renderOpenCoatPanels(
          ctx,
          rig.hipY + 20,
          7,
          'denim',
          backSleevePaths,
          parkaDetails
        );
      }
    ),
  },
  {
    id: 'chineseBijiVest',
    category: 'outerwear',
    label: { en: 'Embroidered Biji Vest', zh: '新中式对襟比甲马甲' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-southwest', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    sleeveType: 'sleeveless',
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.hipY + 36, 8),
      null,
      (ctx) => {
        const { rig, palette } = ctx;
        const sw = palette.strokeWidth;
        const { cx, neckBaseY, shoulderY, chestY, waistY, hipY, pelvisShiftX: px, shoulderTiltY: sTilt } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const lShY = shoulderY + 3 - sTilt * 0.5;
        const rShY = shoulderY + 3 + sTilt * 0.5;
        const hemY = hipY + 36;
        // 无袖比甲收窄肩带至锁骨内侧（shoulderOutset: -3.4），自然贴合肩线并让内搭袖口无遮挡穿出
        const leftRes = solveOpenPanelShoulderSide({
          side: 'left',
          neckEdge: { x: cx - rig.neckHalfW - 3, y: neckBaseY + 2 },
          shoulder: rig.leftShoulder,
          elbow: rig.leftElbow,
          baseShoulderTopY: lShY,
          chestEdgeX: cx - rig.chestHalfW - 2 + px * 0.2,
          chestY,
          armFront: rig.leftArmFront,
          shoulderOutset: -1.0,
          baseArmpitDrop: 18,
        });
        const rightRes = solveOpenPanelShoulderSide({
          side: 'right',
          neckEdge: { x: cx + rig.neckHalfW + 3, y: neckBaseY + 2 },
          shoulder: rig.rightShoulder,
          elbow: rig.rightElbow,
          baseShoulderTopY: rShY,
          chestEdgeX: cx + rig.chestHalfW + 2 + px * 0.2,
          chestY,
          armFront: rig.rightArmFront,
          shoulderOutset: -1.0,
          baseArmpitDrop: 18,
        });
        const leftPanel = `
          M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
          Q ${leftRes.shoulderCap.x.toFixed(1)} ${leftRes.shoulderCap.y.toFixed(1)},
            ${leftRes.shoulderApex.x.toFixed(1)} ${leftRes.shoulderApex.y.toFixed(1)}
          C ${leftRes.underarmEntry.x.toFixed(1)} ${leftRes.underarmEntry.y.toFixed(1)},
            ${leftRes.armpitPivot.x.toFixed(1)} ${(leftRes.armpitPivot.y + 4).toFixed(1)},
            ${leftRes.armpitPivot.x.toFixed(1)} ${leftRes.armpitPivot.y.toFixed(1)}
          C ${(wCx - rig.waistHalfW - 4).toFixed(1)} ${waistY.toFixed(1)},
            ${(hCx - rig.hipHalfW - 7).toFixed(1)} ${(hemY - 12).toFixed(1)},
            ${(hCx - rig.hipHalfW - 7).toFixed(1)} ${hemY.toFixed(1)}
          L ${(hCx - 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
          L ${(cx - 10).toFixed(1)} ${(neckBaseY + 16).toFixed(1)} Z
        `;
        const rightPanel = `
          M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
          Q ${rightRes.shoulderCap.x.toFixed(1)} ${rightRes.shoulderCap.y.toFixed(1)},
            ${rightRes.shoulderApex.x.toFixed(1)} ${rightRes.shoulderApex.y.toFixed(1)}
          C ${rightRes.underarmEntry.x.toFixed(1)} ${rightRes.underarmEntry.y.toFixed(1)},
            ${rightRes.armpitPivot.x.toFixed(1)} ${(rightRes.armpitPivot.y + 4).toFixed(1)},
            ${rightRes.armpitPivot.x.toFixed(1)} ${rightRes.armpitPivot.y.toFixed(1)}
          C ${(wCx + rig.waistHalfW + 4).toFixed(1)} ${waistY.toFixed(1)},
            ${(hCx + rig.hipHalfW + 7).toFixed(1)} ${(hemY - 12).toFixed(1)},
            ${(hCx + rig.hipHalfW + 7).toFixed(1)} ${hemY.toFixed(1)}
          L ${(hCx + 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
          L ${(cx + 10).toFixed(1)} ${(neckBaseY + 16).toFixed(1)} Z
        `;
        return `
          <g data-part="outer-biji-vest">
            <path d="${leftPanel}" fill="${palette.outerPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <path d="${rightPanel}" fill="${palette.outerPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <line x1="${(cx - 10).toFixed(1)}" y1="${(neckBaseY + 16).toFixed(1)}" x2="${(hCx - 10).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="3.2" stroke-linecap="round"/>
            <line x1="${(cx + 10).toFixed(1)}" y1="${(neckBaseY + 16).toFixed(1)}" x2="${(hCx + 10).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M ${(cx - 9).toFixed(1)} ${(rig.chestY - 4).toFixed(1)} Q ${cx.toFixed(1)} ${(rig.chestY - 8).toFixed(1)} ${(cx + 9).toFixed(1)} ${(rig.chestY - 4).toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M ${(wCx - 9).toFixed(1)} ${(waistY - 2).toFixed(1)} Q ${wCx.toFixed(1)} ${(waistY - 6).toFixed(1)} ${(wCx + 9).toFixed(1)} ${(waistY - 2).toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="2.2" stroke-linecap="round"/>
          </g>
        `;
      }
    ),
  },
  {
    id: 'tangJacket',
    category: 'outerwear',
    label: { en: 'Neo-Tang Cropped Jacket', zh: '改良盘扣唐装夹克' },
    regionTags: ['cn-north', 'cn-southwest', 'cn-lingnan', 'cn-jiangnan'],
    styleTags: ['new-chinese'],
    slices: buildSleevedOuterwearSlices(
      null,
      (side, ctx) => buildStandardSleeveResult(side, 'long', 3.8, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const sw = palette.strokeWidth;
        const { cx, neckBaseY, chestY, waistY, hipY, pelvisShiftX: px } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const hemY = hipY + 10;
        const torso = buildFusedTorsoGarmentPath({
          cx: rig.cx,
          neckBaseY: rig.neckBaseY,
          shoulderY: rig.shoulderY,
          chestY: rig.chestY,
          waistY: rig.waistY,
          hipY: rig.hipY,
          neckHalfW: rig.neckHalfW + 1,
          chestHalfW: rig.chestHalfW + 2,
          waistHalfW: rig.waistHalfW + 4.5,
          hipHalfW: rig.hipHalfW,
          pelvisShiftX: rig.pelvisShiftX,
          shoulderTiltY: rig.shoulderTiltY,
          hipTiltY: rig.hipTiltY,
          leftShoulder: rig.leftShoulder,
          rightShoulder: rig.rightShoulder,
          leftElbow: rig.leftElbow,
          rightElbow: rig.rightElbow,
          leftArmFront: rig.leftArmFront,
          rightArmFront: rig.rightArmFront,
          hemOffset: 10,
          flare: 5,
          shoulderOutset: 2.2,
          armpitDrop: 16,
        });
        const details = `
          ${renderCurvedStandCollar(ctx, {
            fill: palette.outerPrimary.dark,
            topY: neckBaseY - 7,
            bottomY: neckBaseY + 4.5,
            extraHalfW: 3,
            hasCenterNotch: true,
          })}
          <line x1="${cx.toFixed(1)}" y1="${(neckBaseY + 7.5).toFixed(1)}" x2="${hCx.toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.ink}" stroke-width="1.3"/>
          <line x1="${(cx - 9).toFixed(1)}" y1="${(neckBaseY + 20).toFixed(1)}" x2="${(cx + 9).toFixed(1)}" y2="${(neckBaseY + 20).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="${(cx - 9 + px * 0.25).toFixed(1)}" y1="${(chestY + 8).toFixed(1)}" x2="${(cx + 9 + px * 0.25).toFixed(1)}" y2="${(chestY + 8).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="${(wCx - 9).toFixed(1)}" y1="${(waistY + 2).toFixed(1)}" x2="${(wCx + 9).toFixed(1)}" y2="${(waistY + 2).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="${(hCx - 31).toFixed(1)}" y="${(waistY + 12).toFixed(1)}" width="16" height="17" rx="2" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
          <rect x="${(hCx + 15).toFixed(1)}" y="${(waistY + 12).toFixed(1)}" width="16" height="17" rx="2" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
          ${backDetails}
        `;
        return `
          <g data-part="outer-tang-jacket">
            ${renderTwoPassFusedGarment({
              backSleevePaths,
              torsoPaths: [torso.path],
              fill: palette.outerPrimary.base,
              ink: palette.ink,
              strokeWidth: sw,
              detailStrokeWidth: palette.detailStrokeWidth,
              underarmCreasePaths: torso.underarmCreasePaths,
              foregroundDetailsMarkup: details,
            })}
          </g>
        `;
      }
    ),
  },
  {
    id: 'songBeizi',
    category: 'outerwear',
    label: { en: 'Flowing Song Beizi Robe', zh: '新中式长款飘逸褙子' },
    regionTags: ['cn-jiangnan', 'cn-northwest', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.ankleY - 40, 22),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 4.4, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const { cx, neckBaseY, ankleY, pelvisShiftX: px } = rig;
        const hCx = cx + px;
        const hemY = ankleY - 40;
        const trims = `
          <line x1="${(cx - 12).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx - 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="5" stroke-linecap="round"/>
          <line x1="${(cx + 12).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx + 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="5" stroke-linecap="round"/>
          <line x1="${(cx - 12).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx - 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1"/>
          <line x1="${(cx + 12).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx + 11).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1"/>
          ${backDetails}
        `;
        return `
          <g data-part="outer-song-beizi">
            ${renderOpenCoatPanels(ctx, hemY, 22, 'cardigan', backSleevePaths, trims)}
          </g>
        `;
      }
    ),
  },
  {
    id: 'quiltedChineseCoat',
    category: 'outerwear',
    label: { en: 'Quilted Frog-Button Ao', zh: '新中式斜襟盘扣棉袄' },
    regionTags: ['cn-north', 'cn-northwest', 'cn-jiangnan'],
    styleTags: ['new-chinese'],
    slices: buildSleevedOuterwearSlices(
      null,
      (side, ctx) => buildStandardSleeveResult(side, 'long', 4.8, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const sw = palette.strokeWidth;
        const { cx, neckBaseY, chestY, waistY, hipY, pelvisShiftX: px } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const hemY = hipY + 18;
        const torso = buildFusedTorsoGarmentPath({
          cx: rig.cx,
          neckBaseY: rig.neckBaseY,
          shoulderY: rig.shoulderY,
          chestY: rig.chestY,
          waistY: rig.waistY,
          hipY: rig.hipY,
          neckHalfW: rig.neckHalfW + 1,
          chestHalfW: rig.chestHalfW + 3,
          waistHalfW: rig.waistHalfW + 6,
          hipHalfW: rig.hipHalfW,
          pelvisShiftX: rig.pelvisShiftX,
          shoulderTiltY: rig.shoulderTiltY,
          hipTiltY: rig.hipTiltY,
          leftShoulder: rig.leftShoulder,
          rightShoulder: rig.rightShoulder,
          leftElbow: rig.leftElbow,
          rightElbow: rig.rightElbow,
          leftArmFront: rig.leftArmFront,
          rightArmFront: rig.rightArmFront,
          hemOffset: 18,
          flare: 9,
          shoulderOutset: 2.6,
          armpitDrop: 17,
        });
        const quiltedLines = `
          <line x1="${(cx - rig.chestHalfW - 3 + px * 0.2).toFixed(1)}" y1="${(chestY + 12).toFixed(1)}" x2="${(cx + rig.chestHalfW + 3 + px * 0.2).toFixed(1)}" y2="${(chestY + 12).toFixed(1)}" stroke="${palette.outerPrimary.dark}" stroke-width="1.1" opacity="0.62"/>
          <line x1="${(wCx - rig.waistHalfW - 6).toFixed(1)}" y1="${(waistY + 12).toFixed(1)}" x2="${(wCx + rig.waistHalfW + 6).toFixed(1)}" y2="${(waistY + 12).toFixed(1)}" stroke="${palette.outerPrimary.dark}" stroke-width="1.1" opacity="0.62"/>
        `;
        const frontFrogDetails = `
          ${renderCurvedStandCollar(ctx, {
            fill: palette.outerSecondary.base,
            topY: neckBaseY - 7.5,
            bottomY: neckBaseY + 5,
            extraHalfW: 3.4,
          })}
          <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7.5).toFixed(1)} Q ${(cx + 22).toFixed(1)} ${(neckBaseY + 28).toFixed(1)} ${(hCx + 22).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="3" stroke-linecap="round"/>
          <path d="M ${cx.toFixed(1)} ${(neckBaseY + 7.5).toFixed(1)} Q ${(cx + 22).toFixed(1)} ${(neckBaseY + 28).toFixed(1)} ${(hCx + 22).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.1" stroke-linecap="round"/>
          <line x1="${(cx + 8).toFixed(1)}" y1="${(neckBaseY + 16).toFixed(1)}" x2="${(cx + 18).toFixed(1)}" y2="${(neckBaseY + 16).toFixed(1)}" stroke="${palette.outerSecondary.darker}" stroke-width="2.1" stroke-linecap="round"/>
          <line x1="${(cx + 16 + px * 0.2).toFixed(1)}" y1="${(chestY + 12).toFixed(1)}" x2="${(cx + 26 + px * 0.2).toFixed(1)}" y2="${(chestY + 12).toFixed(1)}" stroke="${palette.outerSecondary.darker}" stroke-width="2.1" stroke-linecap="round"/>
          <line x1="${(wCx + 16).toFixed(1)}" y1="${(waistY + 12).toFixed(1)}" x2="${(wCx + 26).toFixed(1)}" y2="${(waistY + 12).toFixed(1)}" stroke="${palette.outerSecondary.darker}" stroke-width="2.1" stroke-linecap="round"/>
          ${backDetails}
        `;
        return `
          <g data-part="outer-quilted-ao">
            ${renderTwoPassFusedGarment({
              backSleevePaths,
              torsoPaths: [torso.path],
              fill: palette.outerPrimary.base,
              ink: palette.ink,
              strokeWidth: sw,
              detailStrokeWidth: palette.detailStrokeWidth,
              underarmCreasePaths: torso.underarmCreasePaths,
              interiorOverlayMarkup: quiltedLines,
              foregroundDetailsMarkup: frontFrogDetails,
            })}
          </g>
        `;
      }
    ),
  },
  {
    id: 'mingPifeng',
    category: 'outerwear',
    label: { en: 'Ming Pifeng Robe', zh: '明制大袖披风' },
    regionTags: ['cn-jiangnan', 'cn-northwest', 'cn-north'],
    styleTags: ['ming-hanfu'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.ankleY - 34, 24),
      (side, ctx) => {
        const { rig } = ctx;
        const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
        const s = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
        const e = side === 'left' ? rig.leftElbow : rig.rightElbow;
        const w = side === 'left' ? rig.leftWrist : rig.rightWrist;
        const elev = computeArmElevation(s, e, side);
        const dir = side === 'left' ? -1 : 1;

        if (isFront || elev.liftRatio >= 0.25) {
          const shoulderTopTarget: Point2D = {
            x: s.x + dir * 2.6 - dir * elev.liftRatio * 2.8,
            y: s.y + 2.0 - elev.liftRatio * 3.8,
          };
          const sleeve = buildTailoredSleevePaths({
            shoulder: s,
            elbow: e,
            wrist: w,
            length: 'long',
            rShoulder: rig.armWidth * 0.85 + 4.5,
            rElbow: rig.armWidth * 1.05 + 7.2,
            rWrist: rig.armWidth * 0.85 + 5.5,
            isFront,
            side,
            torsoCenterX: rig.cx,
            shoulderTopTarget,
          });
          return {
            path: sleeve.fillPath,
            openStrokePath: sleeve.openStrokePath,
          };
        }

        const cuffEnd = computeSleeveCuffPoint(s, e, w, 'long');
        return {
          path: `
            M ${(s.x + dir * 2).toFixed(1)} ${(s.y - 4).toFixed(1)}
            L ${(cuffEnd.x + dir * 3).toFixed(1)} ${(cuffEnd.y - 4).toFixed(1)}
            L ${(cuffEnd.x - dir * 10).toFixed(1)} ${(cuffEnd.y + 36).toFixed(1)}
            Q ${(e.x - dir * 18).toFixed(1)} ${(e.y + 42).toFixed(1)} ${(s.x - dir * 2).toFixed(1)} ${(s.y + 20).toFixed(1)} Z
          `,
          openStrokePath: '',
        };
      },
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const { cx, neckBaseY, chestY, ankleY, pelvisShiftX: px } = rig;
        const hCx = cx + px;
        const hemY = ankleY - 34;
        const trims = `
          <line x1="${(cx - 11.5).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx - 10.5).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="5.4" stroke-linecap="round"/>
          <line x1="${(cx + 11.5).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx + 10.5).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="5.4" stroke-linecap="round"/>
          <line x1="${(cx - 11.5).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx - 10.5).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1"/>
          <line x1="${(cx + 11.5).toFixed(1)}" y1="${(neckBaseY + 6).toFixed(1)}" x2="${(hCx + 10.5).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${palette.ink}" stroke-width="1.1"/>
          <path d="M ${(cx - 10).toFixed(1)} ${(chestY - 4).toFixed(1)} Q ${cx.toFixed(1)} ${(chestY - 9).toFixed(1)} ${(cx + 10).toFixed(1)} ${(chestY - 4).toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="${(cx - 2).toFixed(1)}" y1="${(chestY - 6).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(chestY + 24).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.1" stroke-linecap="round"/>
          <line x1="${(cx + 2).toFixed(1)}" y1="${(chestY - 6).toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${(chestY + 24).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2.1" stroke-linecap="round"/>
          ${backDetails}
        `;
        return `
          <g data-part="outer-ming-pifeng">
            ${renderOpenCoatPanels(ctx, hemY, 24, 'cape', backSleevePaths, trims)}
          </g>
        `;
      }
    ),
  },
  {
    id: 'mingBijiaLong',
    category: 'outerwear',
    label: { en: 'Ming Long Bijia Vest', zh: '明制长款对襟比甲' },
    regionTags: ['cn-jiangnan', 'cn-north', 'cn-southwest'],
    styleTags: ['ming-hanfu'],
    sleeveType: 'sleeveless',
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.kneeY + 38, 15),
      null,
      (ctx) => {
        const { rig, palette } = ctx;
        const sw = palette.strokeWidth;
        const { cx, neckBaseY, shoulderY, chestY, waistY, hipY, pelvisShiftX: px, shoulderTiltY: sTilt } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const lShY = shoulderY + 3 - sTilt * 0.5;
        const rShY = shoulderY + 3 + sTilt * 0.5;
        const hemY = rig.kneeY + 38;
        const leftRes = solveOpenPanelShoulderSide({
          side: 'left',
          neckEdge: { x: cx - rig.neckHalfW - 3, y: neckBaseY + 2 },
          shoulder: rig.leftShoulder,
          elbow: rig.leftElbow,
          baseShoulderTopY: lShY,
          chestEdgeX: cx - rig.chestHalfW - 2 + px * 0.2,
          chestY,
          armFront: rig.leftArmFront,
          shoulderOutset: -1.0,
          baseArmpitDrop: 19,
        });
        const rightRes = solveOpenPanelShoulderSide({
          side: 'right',
          neckEdge: { x: cx + rig.neckHalfW + 3, y: neckBaseY + 2 },
          shoulder: rig.rightShoulder,
          elbow: rig.rightElbow,
          baseShoulderTopY: rShY,
          chestEdgeX: cx + rig.chestHalfW + 2 + px * 0.2,
          chestY,
          armFront: rig.rightArmFront,
          shoulderOutset: -1.0,
          baseArmpitDrop: 19,
        });
        const leftPanel = `
          M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
          Q ${leftRes.shoulderCap.x.toFixed(1)} ${leftRes.shoulderCap.y.toFixed(1)},
            ${leftRes.shoulderApex.x.toFixed(1)} ${leftRes.shoulderApex.y.toFixed(1)}
          C ${leftRes.underarmEntry.x.toFixed(1)} ${leftRes.underarmEntry.y.toFixed(1)},
            ${leftRes.armpitPivot.x.toFixed(1)} ${(leftRes.armpitPivot.y + 4).toFixed(1)},
            ${leftRes.armpitPivot.x.toFixed(1)} ${leftRes.armpitPivot.y.toFixed(1)}
          C ${(wCx - rig.waistHalfW - 4).toFixed(1)} ${waistY.toFixed(1)},
            ${(hCx - rig.hipHalfW - 14).toFixed(1)} ${(hemY - 22).toFixed(1)},
            ${(hCx - rig.hipHalfW - 14).toFixed(1)} ${hemY.toFixed(1)}
          L ${(hCx - 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
          L ${(cx - 10).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} Z
        `;
        const rightPanel = `
          M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}
          Q ${rightRes.shoulderCap.x.toFixed(1)} ${rightRes.shoulderCap.y.toFixed(1)},
            ${rightRes.shoulderApex.x.toFixed(1)} ${rightRes.shoulderApex.y.toFixed(1)}
          C ${rightRes.underarmEntry.x.toFixed(1)} ${rightRes.underarmEntry.y.toFixed(1)},
            ${rightRes.armpitPivot.x.toFixed(1)} ${(rightRes.armpitPivot.y + 4).toFixed(1)},
            ${rightRes.armpitPivot.x.toFixed(1)} ${rightRes.armpitPivot.y.toFixed(1)}
          C ${(wCx + rig.waistHalfW + 4).toFixed(1)} ${waistY.toFixed(1)},
            ${(hCx + rig.hipHalfW + 14).toFixed(1)} ${(hemY - 22).toFixed(1)},
            ${(hCx + rig.hipHalfW + 14).toFixed(1)} ${hemY.toFixed(1)}
          L ${(hCx + 10).toFixed(1)} ${(hemY + 2).toFixed(1)}
          L ${(cx + 10).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} Z
        `;
        return `
          <g data-part="outer-ming-bijia">
            <path d="${leftPanel}" fill="${palette.outerPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <path d="${rightPanel}" fill="${palette.outerPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <line x1="${(cx - 10).toFixed(1)}" y1="${(neckBaseY + 14).toFixed(1)}" x2="${(hCx - 10).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="4.2" stroke-linecap="round"/>
            <line x1="${(cx + 10).toFixed(1)}" y1="${(neckBaseY + 14).toFixed(1)}" x2="${(hCx + 10).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="4.2" stroke-linecap="round"/>
            <path d="M ${(hCx - 9).toFixed(1)} ${(hipY - 8).toFixed(1)} Q ${hCx.toFixed(1)} ${(hipY - 13).toFixed(1)} ${(hCx + 9).toFixed(1)} ${(hipY - 8).toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="2.1" stroke-linecap="round"/>
            <line x1="${(hCx - 2).toFixed(1)}" y1="${(hipY - 10).toFixed(1)}" x2="${(hCx - 5).toFixed(1)}" y2="${(hipY + 14).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2" stroke-linecap="round"/>
            <line x1="${(hCx + 2).toFixed(1)}" y1="${(hipY - 10).toFixed(1)}" x2="${(hCx + 5).toFixed(1)}" y2="${(hipY + 14).toFixed(1)}" stroke="${palette.outerSecondary.base}" stroke-width="2" stroke-linecap="round"/>
          </g>
        `;
      }
    ),
  },
  {
    id: 'tweedHerringboneCoat',
    category: 'outerwear',
    label: { en: 'Double-Breasted Wool Coat', zh: '英伦双排扣毛呢大衣' },
    regionTags: ['global-west', 'cn-north'],
    styleTags: ['euro-vintage', 'urban-commute'],
    slices: buildSleevedOuterwearSlices(
      (ctx) => renderCoatBackSlice(ctx, ctx.rig.kneeY + 46, 16),
      (side, ctx) => buildStandardSleeveResult(side, 'long', 4.2, ctx, { isOuterwear: true }),
      (ctx, backSleevePaths, backDetails) => {
        const { rig, palette } = ctx;
        const { cx, neckBaseY, chestY, waistY, hipY, pelvisShiftX: px } = rig;
        const wCx = cx + px * 0.58;
        const hCx = cx + px;
        const woolDetails = `
          <circle cx="${(cx - 19).toFixed(1)}" cy="${(chestY + 18).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <circle cx="${(cx + 19).toFixed(1)}" cy="${(chestY + 18).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <circle cx="${(wCx - 19).toFixed(1)}" cy="${(waistY + 12).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <circle cx="${(wCx + 19).toFixed(1)}" cy="${(waistY + 12).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <circle cx="${(hCx - 19).toFixed(1)}" cy="${(hipY + 4).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <circle cx="${(hCx + 19).toFixed(1)}" cy="${(hipY + 4).toFixed(1)}" r="2.5" fill="${palette.outerSecondary.base}" stroke="${palette.ink}" stroke-width="1"/>
          <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 32).toFixed(1)} ${(neckBaseY + 34).toFixed(1)} L ${(cx - 12).toFixed(1)} ${(neckBaseY + 44).toFixed(1)} Z" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.3"/>
          <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx + 32).toFixed(1)} ${(neckBaseY + 34).toFixed(1)} L ${(cx + 12).toFixed(1)} ${(neckBaseY + 44).toFixed(1)} Z" fill="${palette.outerPrimary.dark}" stroke="${palette.ink}" stroke-width="1.3"/>
          ${backDetails}
        `;
        return `
          <g data-part="outer-tweed-coat">
            ${renderOpenCoatPanels(ctx, rig.kneeY + 46, 16, 'trench', backSleevePaths, woolDetails)}
          </g>
        `;
      }
    ),
  },
];

// ---------------------------------------------------------------------------
// BOTTOMS (Dual-channel: bottomsPrimary + bottomsSecondary belt/accents)
// ---------------------------------------------------------------------------
function renderWaistband(ctx: LayerRenderContext): string {
  const { rig, palette } = ctx;
  const { cx, waistY, waistHalfW, pelvisShiftX: px, hipTiltY: hTilt } = rig;
  const wCx = cx + px * 0.58;
  const hw = waistHalfW + 3;
  const lY = waistY - 4 - hTilt * 0.28;
  const rY = waistY - 4 + hTilt * 0.28;
  const bandPath = `
    M ${(wCx - hw).toFixed(1)} ${lY.toFixed(1)}
    Q ${wCx.toFixed(1)} ${(waistY - 1).toFixed(1)} ${(wCx + hw).toFixed(1)} ${rY.toFixed(1)}
    L ${(wCx + hw + 0.5).toFixed(1)} ${(rY + 10.5).toFixed(1)}
    Q ${wCx.toFixed(1)} ${(waistY + 9.5).toFixed(1)} ${(wCx - hw - 0.5).toFixed(1)} ${(lY + 10.5).toFixed(1)} Z
  `;
  return `
    <path d="${bandPath}" fill="${palette.bottomsSecondary.base}" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
    <rect x="${(wCx - 4.4).toFixed(1)}" y="${(waistY - 1.5).toFixed(1)}" width="8.8" height="7.8" rx="1.6" fill="${palette.bottomsSecondary.lighter}" stroke="${palette.ink}" stroke-width="1.1"/>
  `;
}

/** 当任意一侧处于插兜姿态时，在下装侧胯绘制与手腕对齐的斜袋口嵌线，交待手插兜遮挡边界 */
function renderEditorialPocketSlits(ctx: LayerRenderContext): string {
  const { rig, palette } = ctx;
  const chunks: string[] = [];
  if (rig.leftHandMode === 'pocket') {
    const w = rig.leftWrist;
    chunks.push(
      `<line x1="${(w.x - 4.5).toFixed(1)}" y1="${(w.y - 4.5).toFixed(1)}" x2="${(w.x + 5.5).toFixed(1)}" y2="${(w.y + 11.5).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.35" stroke-linecap="round"/>`
    );
  }
  if (rig.rightHandMode === 'pocket') {
    const w = rig.rightWrist;
    chunks.push(
      `<line x1="${(w.x + 4.5).toFixed(1)}" y1="${(w.y - 4.5).toFixed(1)}" x2="${(w.x - 5.5).toFixed(1)}" y2="${(w.y + 11.5).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.35" stroke-linecap="round"/>`
    );
  }
  return chunks.join('');
}

function renderPantsSilhouette(
  ctx: LayerRenderContext,
  widthFactor: number,
  lengthRatio: number,
  extraDetails?: (ctx: LayerRenderContext) => string
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const { cx, waistY, crotchY, waistHalfW, hipHalfW, pelvisShiftX: px, hipTiltY: hTilt } = rig;
  const wCx = cx + px * 0.58;
  const hCx = cx + px;
  const ease = 2.4 * widthFactor;

  const lEnd = lerpPoint(rig.leftKnee, rig.leftAnkle, lengthRatio);
  const rEnd = lerpPoint(rig.rightKnee, rig.rightAnkle, lengthRatio);

  const lLeg = buildAnatomicalLegPath(
    'left',
    rig.leftHipJoint,
    rig.leftKnee,
    lEnd,
    rig.thighHalfW,
    rig.calfHalfW + 2.2,
    rig.calfHalfW * 0.72 + widthFactor * 1.4,
    ease
  );
  const rLeg = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rEnd,
    rig.thighHalfW,
    rig.calfHalfW + 2.2,
    rig.calfHalfW * 0.72 + widthFactor * 1.4,
    ease
  );

  const lHipY = rig.hipY - 4 - hTilt * 0.4;
  const rHipY = rig.hipY - 4 + hTilt * 0.4;

  const pelvis = `
    M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
    C ${(hCx - hipHalfW - 3.5).toFixed(1)} ${lHipY.toFixed(1)},
      ${(hCx - hipHalfW - 3.5).toFixed(1)} ${(crotchY + 4).toFixed(1)},
      ${(hCx - hipHalfW * 0.9).toFixed(1)} ${(crotchY + 12).toFixed(1)}
    L ${hCx.toFixed(1)} ${(crotchY + 15).toFixed(1)}
    L ${(hCx + hipHalfW * 0.9).toFixed(1)} ${(crotchY + 12).toFixed(1)}
    C ${(hCx + hipHalfW + 3.5).toFixed(1)} ${(crotchY + 4).toFixed(1)},
      ${(hCx + hipHalfW + 3.5).toFixed(1)} ${rHipY.toFixed(1)},
      ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z
  `;

  return `
    <path d="${lLeg}" fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${rLeg}" fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${pelvis}" fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <line x1="${wCx.toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${hCx.toFixed(1)}" y2="${(crotchY + 8).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.15" opacity="0.6"/>
    ${renderEditorialPocketSlits(ctx)}
    ${extraDetails ? extraDetails(ctx) : ''}
    ${renderWaistband(ctx)}
  `;
}

export const BOTTOMS_PARTS: PartDefinition[] = [
  {
    id: 'tailoredTrousers',
    category: 'bottoms',
    label: { en: 'Tailored Trousers', zh: '垂感直筒西裤' },
    styleTags: ['urban-commute', 'euro-vintage', 'campus-minimal'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 1.0, 0.94, ({ rig, palette }) => `
            <line x1="${rig.leftKnee.x.toFixed(1)}" y1="${(rig.crotchY + 16).toFixed(1)}" x2="${rig.leftAnkle.x.toFixed(1)}" y2="${(rig.leftAnkle.y - 14).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.1" opacity="0.52"/>
            <line x1="${rig.rightKnee.x.toFixed(1)}" y1="${(rig.crotchY + 16).toFixed(1)}" x2="${rig.rightAnkle.x.toFixed(1)}" y2="${(rig.rightAnkle.y - 14).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.1" opacity="0.52"/>
          `),
      },
    ],
  },
  {
    id: 'wideJeans',
    category: 'bottoms',
    label: { en: 'Wide-Leg Denim', zh: '高腰阔腿牛仔' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 2.2, 0.98, ({ rig, palette }) => {
            const hCx = rig.cx + rig.pelvisShiftX;
            return `
              <path d="M ${(hCx - rig.hipHalfW + 4).toFixed(1)} ${(rig.waistY + 14).toFixed(1)} Q ${(hCx - rig.hipHalfW + 14).toFixed(1)} ${(rig.waistY + 26).toFixed(1)} ${(hCx - rig.hipHalfW + 20).toFixed(1)} ${(rig.waistY + 12).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="1.2" stroke-dasharray="2.5 2"/>
              <path d="M ${(hCx + rig.hipHalfW - 4).toFixed(1)} ${(rig.waistY + 14).toFixed(1)} Q ${(hCx + rig.hipHalfW - 14).toFixed(1)} ${(rig.waistY + 26).toFixed(1)} ${(hCx + rig.hipHalfW - 20).toFixed(1)} ${(rig.waistY + 12).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="1.2" stroke-dasharray="2.5 2"/>
            `;
          }),
      },
    ],
  },
  {
    id: 'cargoPants',
    category: 'bottoms',
    label: { en: 'Cargo Utility Pants', zh: '机能工装裤' },
    styleTags: ['street-tech'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 1.5, 0.92, ({ rig, palette }) => `
            <rect x="${(rig.leftKnee.x - 19).toFixed(1)}" y="${(rig.kneeY - 56).toFixed(1)}" width="14" height="24" rx="2" fill="${palette.bottomsPrimary.dark}" stroke="${palette.ink}" stroke-width="1.2"/>
            <rect x="${(rig.rightKnee.x + 5).toFixed(1)}" y="${(rig.kneeY - 56).toFixed(1)}" width="14" height="24" rx="2" fill="${palette.bottomsPrimary.dark}" stroke="${palette.ink}" stroke-width="1.2"/>
          `),
      },
    ],
  },
  {
    id: 'pleatedMidi',
    category: 'bottoms',
    label: { en: 'Pleated Midi Skirt', zh: '百褶中长裙' },
    styleTags: ['campus-minimal', 'euro-vintage', 'urban-commute'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.kneeY + 56;
          const hemHalfW =
            hipHalfW +
            clampSkirtHemFlare({
              hipCx: hCx,
              hipHalfW,
              baseFlare: 24,
              rig,
              isLongSkirt: true,
            });
          const pleats = [-0.62, -0.32, 0, 0.32, 0.62]
            .map(
              (f) =>
                `<line x1="${(wCx + waistHalfW * f).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * f).toFixed(1)}" y2="${(hemY + 4).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2" opacity="0.68"/>`
            )
            .join('');
          return `
            <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
              C ${(hCx - hipHalfW - 6).toFixed(1)} ${(hipY + 12).toFixed(1)},
                ${(hCx - hemHalfW + 4).toFixed(1)} ${(hemY - 40).toFixed(1)},
                ${(hCx - hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
              Q ${hCx.toFixed(1)} ${(hemY + 12).toFixed(1)} ${(hCx + hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
              C ${(hCx + hemHalfW - 4).toFixed(1)} ${(hemY - 40).toFixed(1)},
                ${(hCx + hipHalfW + 6).toFixed(1)} ${(hipY + 12).toFixed(1)},
                ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
              fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            ${pleats}
            ${renderEditorialPocketSlits(ctx)}
            ${renderWaistband(ctx)}
          `;
        },
      },
    ],
  },
  {
    id: 'pencilSkirt',
    category: 'bottoms',
    label: { en: 'Tailored A-Line Skirt', zh: '利落 A 字短裙' },
    styleTags: ['urban-commute', 'euro-vintage'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.kneeY - 34;
          const hemHalfW =
            hipHalfW +
            clampSkirtHemFlare({
              hipCx: hCx,
              hipHalfW,
              baseFlare: 10,
              rig,
              isLongSkirt: false,
            });
          return `
            <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
              C ${(hCx - hipHalfW - 4).toFixed(1)} ${rig.hipY.toFixed(1)},
                ${(hCx - hemHalfW).toFixed(1)} ${(hemY - 12).toFixed(1)},
                ${(hCx - hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
              Q ${hCx.toFixed(1)} ${(hemY + 9).toFixed(1)} ${(hCx + hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
              C ${(hCx + hemHalfW).toFixed(1)} ${(hemY - 12).toFixed(1)},
                ${(hCx + hipHalfW + 4).toFixed(1)} ${rig.hipY.toFixed(1)},
                ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
              fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            <line x1="${(hCx - hemHalfW + 4).toFixed(1)}" y1="${(hemY - 7).toFixed(1)}" x2="${(hCx + hemHalfW - 4).toFixed(1)}" y2="${(hemY - 7).toFixed(1)}" stroke="${palette.bottomsSecondary.base}" stroke-width="1.6" opacity="0.7"/>
            ${renderEditorialPocketSlits(ctx)}
            ${renderWaistband(ctx)}
          `;
        },
      },
    ],
  },
  {
    id: 'tailoredShorts',
    category: 'bottoms',
    label: { en: 'Tailored Shorts', zh: '利落休闲短裤' },
    styleTags: ['street-tech', 'campus-minimal'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, crotchY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = crotchY + 62;
          return `
            <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
              C ${(hCx - hipHalfW - 4).toFixed(1)} ${hipY.toFixed(1)},
                ${(hCx - hipHalfW - 5).toFixed(1)} ${(hemY - 24).toFixed(1)},
                ${(hCx - hipHalfW - 5).toFixed(1)} ${hemY.toFixed(1)}
              L ${(hCx - 5).toFixed(1)} ${(hemY + 2).toFixed(1)}
              L ${hCx.toFixed(1)} ${(crotchY + 14).toFixed(1)}
              L ${(hCx + 5).toFixed(1)} ${(hemY + 2).toFixed(1)}
              L ${(hCx + hipHalfW + 5).toFixed(1)} ${hemY.toFixed(1)}
              C ${(hCx + hipHalfW + 5).toFixed(1)} ${(hemY - 24).toFixed(1)},
                ${(hCx + hipHalfW + 4).toFixed(1)} ${hipY.toFixed(1)},
                ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
              fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            ${renderEditorialPocketSlits(ctx)}
            ${renderWaistband(ctx)}
          `;
        },
      },
    ],
  },
  {
    id: 'mamianSkirt',
    category: 'bottoms',
    label: { en: 'Mamian Pleated Skirt', zh: '改良马面裙' },
    regionTags: ['cn-jiangnan', 'cn-northwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.ankleY - 26;
          const hemHalfW =
            hipHalfW +
            clampSkirtHemFlare({
              hipCx: hCx,
              hipHalfW,
              baseFlare: 32,
              rig,
              isLongSkirt: true,
            });
          return `
            <g data-part="bottoms-mamian">
              <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
                C ${(hCx - hipHalfW - 8).toFixed(1)} ${(hipY + 14).toFixed(1)},
                  ${(hCx - hemHalfW + 5).toFixed(1)} ${(hemY - 48).toFixed(1)},
                  ${(hCx - hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
                Q ${hCx.toFixed(1)} ${(hemY + 14).toFixed(1)} ${(hCx + hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
                C ${(hCx + hemHalfW - 5).toFixed(1)} ${(hemY - 48).toFixed(1)},
                  ${(hCx + hipHalfW + 8).toFixed(1)} ${(hipY + 14).toFixed(1)},
                  ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
                fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <line x1="${(wCx - waistHalfW * 0.72).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx - hemHalfW * 0.72).toFixed(1)}" y2="${(hemY + 4).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.3"/>
              <line x1="${(wCx - waistHalfW * 0.52).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx - hemHalfW * 0.46).toFixed(1)}" y2="${(hemY + 6).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.3"/>
              <line x1="${(wCx + waistHalfW * 0.52).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * 0.46).toFixed(1)}" y2="${(hemY + 6).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.3"/>
              <line x1="${(wCx + waistHalfW * 0.72).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * 0.72).toFixed(1)}" y2="${(hemY + 4).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.3"/>
              <path d="M ${(wCx - 11).toFixed(1)} ${(waistY + 7).toFixed(1)} L ${(hCx - 18).toFixed(1)} ${(hemY + 7).toFixed(1)} L ${(hCx + 18).toFixed(1)} ${(hemY + 7).toFixed(1)} L ${(wCx + 11).toFixed(1)} ${(waistY + 7).toFixed(1)} Z" fill="${palette.bottomsPrimary.light}" opacity="0.34" stroke="${palette.ink}" stroke-width="1.05"/>
              <path d="M ${(hCx - hemHalfW + 3).toFixed(1)} ${(hemY - 16).toFixed(1)} Q ${hCx.toFixed(1)} ${(hemY - 6).toFixed(1)} ${(hCx + hemHalfW - 3).toFixed(1)} ${(hemY - 16).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="4.2" opacity="0.88"/>
              ${renderEditorialPocketSlits(ctx)}
              ${renderWaistband(ctx)}
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'croppedSlacks',
    category: 'bottoms',
    label: { en: 'Cropped Ankle Slacks', zh: '九分微锥休闲裤' },
    regionTags: ['cn-lingnan', 'cn-jiangnan', 'cn-north', 'global-eastasia'],
    styleTags: ['urban-commute', 'campus-minimal', 'street-tech'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 1.15, 0.78, ({ rig, palette }) => {
            const lCuff = lerpPoint(rig.leftKnee, rig.leftAnkle, 0.78);
            const rCuff = lerpPoint(rig.rightKnee, rig.rightAnkle, 0.78);
            const cuffW = Math.max(23, rig.calfHalfW * 1.9);
            return `
              <rect x="${(lCuff.x - cuffW * 0.5).toFixed(1)}" y="${(lCuff.y - 4.5).toFixed(1)}" width="${cuffW.toFixed(1)}" height="5.2" rx="1.6" fill="${palette.bottomsPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
              <rect x="${(rCuff.x - cuffW * 0.5).toFixed(1)}" y="${(rCuff.y - 4.5).toFixed(1)}" width="${cuffW.toFixed(1)}" height="5.2" rx="1.6" fill="${palette.bottomsPrimary.dark}" stroke="${palette.ink}" stroke-width="1.15"/>
            `;
          }),
      },
    ],
  },
  {
    id: 'songKuWidePants',
    category: 'bottoms',
    label: { en: 'Song Wrap Culottes', zh: '新中式飘逸宋裤' },
    regionTags: ['cn-jiangnan', 'cn-southwest', 'cn-lingnan', 'cn-north'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, crotchY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.ankleY - 10;
          const lLeg = `
            M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
            C ${(hCx - hipHalfW - 8).toFixed(1)} ${hipY.toFixed(1)},
              ${(rig.leftAnkle.x - 26).toFixed(1)} ${(rig.kneeY + 20).toFixed(1)},
              ${(rig.leftAnkle.x - 28).toFixed(1)} ${hemY.toFixed(1)}
            Q ${(rig.leftAnkle.x - 2).toFixed(1)} ${(hemY + 7).toFixed(1)} ${(hCx - 3).toFixed(1)} ${hemY.toFixed(1)}
            L ${hCx.toFixed(1)} ${(crotchY + 16).toFixed(1)} Z
          `;
          const rLeg = `
            M ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)}
            C ${(hCx + hipHalfW + 8).toFixed(1)} ${hipY.toFixed(1)},
              ${(rig.rightAnkle.x + 26).toFixed(1)} ${(rig.kneeY + 20).toFixed(1)},
              ${(rig.rightAnkle.x + 28).toFixed(1)} ${hemY.toFixed(1)}
            Q ${(rig.rightAnkle.x + 2).toFixed(1)} ${(hemY + 7).toFixed(1)} ${(hCx + 3).toFixed(1)} ${hemY.toFixed(1)}
            L ${hCx.toFixed(1)} ${(crotchY + 16).toFixed(1)} Z
          `;
          const wrapPanel = `
            M ${(wCx - waistHalfW - 2).toFixed(1)} ${(waistY + 5).toFixed(1)}
            L ${(wCx + 12).toFixed(1)} ${(waistY + 5).toFixed(1)}
            L ${(hCx + 19).toFixed(1)} ${(rig.kneeY + 34).toFixed(1)}
            Q ${hCx.toFixed(1)} ${(rig.kneeY + 42).toFixed(1)} ${(hCx - hipHalfW - 10).toFixed(1)} ${(rig.kneeY + 30).toFixed(1)} Z
          `;
          return `
            <g data-part="bottoms-songku">
              <path d="${lLeg}" fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <path d="${rLeg}" fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <path d="${wrapPanel}" fill="${palette.bottomsPrimary.light}" opacity="0.72" stroke="${palette.ink}" stroke-width="1.3" stroke-linejoin="round"/>
              <path d="M ${(wCx + 11).toFixed(1)} ${(waistY + 6).toFixed(1)} Q ${(hCx + 15).toFixed(1)} ${(rig.hipY + 18).toFixed(1)} ${(hCx + 10).toFixed(1)} ${(rig.kneeY - 24).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="3.1" stroke-linecap="round"/>
              ${renderEditorialPocketSlits(ctx)}
              ${renderWaistband(ctx)}
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'qiPaoSlitSkirt',
    category: 'bottoms',
    label: { en: 'Side-Slit Column Skirt', zh: '新中式开衩直筒裙' },
    regionTags: ['cn-jiangnan', 'cn-lingnan', 'cn-north'],
    styleTags: ['new-chinese'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.ankleY - 28;
          // 动态校验直筒裙摆左右边距，确保 3 种模特站姿下小腿外侧不穿出裙摆
          const leftHemX = Math.min(hCx - hipHalfW - 6, rig.leftAnkle.x - rig.calfHalfW * 0.85 - 4);
          const rightHemX = Math.max(hCx + hipHalfW + 6, rig.rightAnkle.x + rig.calfHalfW * 0.85 + 4);
          const slitCenterX = hCx + 15;
          const slitStartY = rig.kneeY + 6;
          return `
            <g data-part="bottoms-slit-skirt">
              <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
                C ${(hCx - hipHalfW - 5).toFixed(1)} ${(hipY + 4).toFixed(1)},
                  ${(leftHemX - 1).toFixed(1)} ${(rig.kneeY - 12).toFixed(1)},
                  ${leftHemX.toFixed(1)} ${hemY.toFixed(1)}
                Q ${(hCx - 10).toFixed(1)} ${(hemY + 4).toFixed(1)} ${(slitCenterX - 4).toFixed(1)} ${(hemY + 4).toFixed(1)}
                L ${slitCenterX.toFixed(1)} ${slitStartY.toFixed(1)}
                L ${(slitCenterX + 4).toFixed(1)} ${(hemY + 3).toFixed(1)}
                L ${rightHemX.toFixed(1)} ${hemY.toFixed(1)}
                C ${(rightHemX + 1).toFixed(1)} ${(rig.kneeY - 12).toFixed(1)},
                  ${(hCx + hipHalfW + 5).toFixed(1)} ${(hipY + 4).toFixed(1)},
                  ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
                fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <!-- Soft vertical column drapery highlight & shadow -->
              <path d="M ${(hCx - 16).toFixed(1)} ${(hipY + 18).toFixed(1)} Q ${(hCx - 18).toFixed(1)} ${rig.kneeY.toFixed(1)} ${(hCx - 14).toFixed(1)} ${(hemY - 16).toFixed(1)}" fill="none" stroke="${palette.bottomsPrimary.light}" stroke-width="2" opacity="0.28" stroke-linecap="round"/>
              <path d="M ${(rightHemX - 9).toFixed(1)} ${(hipY + 14).toFixed(1)} L ${(rightHemX - 6).toFixed(1)} ${(hemY - 8).toFixed(1)}" fill="none" stroke="${palette.bottomsPrimary.dark}" stroke-width="3.5" opacity="0.26" stroke-linecap="round"/>
              <path d="M ${(slitCenterX - 4).toFixed(1)} ${(hemY + 3).toFixed(1)} L ${slitCenterX.toFixed(1)} ${slitStartY.toFixed(1)} L ${(slitCenterX + 4).toFixed(1)} ${(hemY + 2).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="2.3" stroke-linecap="round"/>
              ${renderEditorialPocketSlits(ctx)}
              ${renderWaistband(ctx)}
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'lanternCuffPants',
    category: 'bottoms',
    label: { en: 'Zen Lantern-Hem Pants', zh: '禅意灯笼束脚裤' },
    regionTags: ['cn-north', 'cn-southwest', 'cn-northwest', 'cn-jiangnan'],
    styleTags: ['new-chinese'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 2.7, 0.88, ({ rig, palette }) => {
            const wCx = rig.cx + rig.pelvisShiftX * 0.58;
            const lCuff = lerpPoint(rig.leftKnee, rig.leftAnkle, 0.88);
            const rCuff = lerpPoint(rig.rightKnee, rig.rightAnkle, 0.88);
            return `
              <rect x="${(lCuff.x - 12).toFixed(1)}" y="${(lCuff.y - 4).toFixed(1)}" width="24" height="7" rx="3" fill="${palette.bottomsSecondary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
              <rect x="${(rCuff.x - 12).toFixed(1)}" y="${(rCuff.y - 4).toFixed(1)}" width="24" height="7" rx="3" fill="${palette.bottomsSecondary.base}" stroke="${palette.ink}" stroke-width="1.2"/>
              <path d="M ${(wCx - 4).toFixed(1)} ${(rig.waistY + 6).toFixed(1)} Q ${(wCx - 7).toFixed(1)} ${(rig.waistY + 20).toFixed(1)} ${(wCx - 5).toFixed(1)} ${(rig.waistY + 32).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="2" stroke-linecap="round"/>
              <path d="M ${(wCx + 4).toFixed(1)} ${(rig.waistY + 6).toFixed(1)} Q ${(wCx + 7).toFixed(1)} ${(rig.waistY + 20).toFixed(1)} ${(wCx + 5).toFixed(1)} ${(rig.waistY + 32).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="2" stroke-linecap="round"/>
            `;
          }),
      },
    ],
  },
  {
    id: 'mingMamianLong',
    category: 'bottoms',
    label: { en: 'Formal Ming Mamian Skirt', zh: '明制织金十褶马面裙' },
    regionTags: ['cn-jiangnan', 'cn-northwest', 'cn-north'],
    styleTags: ['ming-hanfu'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) => {
          const { rig, palette } = ctx;
          const sw = palette.strokeWidth;
          const { cx, waistY, hipY, waistHalfW, hipHalfW, pelvisShiftX: px } = rig;
          const wCx = cx + px * 0.58;
          const hCx = cx + px;
          const hemY = rig.ankleY - 6;
          const hemHalfW =
            hipHalfW +
            clampSkirtHemFlare({
              hipCx: hCx,
              hipHalfW,
              baseFlare: 38,
              rig,
              isLongSkirt: true,
            });
          return `
            <g data-part="bottoms-ming-mamian">
              <path d="M ${(wCx - waistHalfW - 3).toFixed(1)} ${waistY.toFixed(1)}
                C ${(hCx - hipHalfW - 10).toFixed(1)} ${(hipY + 14).toFixed(1)},
                  ${(hCx - hemHalfW + 6).toFixed(1)} ${(hemY - 56).toFixed(1)},
                  ${(hCx - hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
                Q ${hCx.toFixed(1)} ${(hemY + 15).toFixed(1)} ${(hCx + hemHalfW).toFixed(1)} ${hemY.toFixed(1)}
                C ${(hCx + hemHalfW - 6).toFixed(1)} ${(hemY - 56).toFixed(1)},
                  ${(hCx + hipHalfW + 10).toFixed(1)} ${(hipY + 14).toFixed(1)},
                  ${(wCx + waistHalfW + 3).toFixed(1)} ${waistY.toFixed(1)} Z"
                fill="${palette.bottomsPrimary.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
              <line x1="${(wCx - waistHalfW * 0.8).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx - hemHalfW * 0.84).toFixed(1)}" y2="${(hemY + 3).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <line x1="${(wCx - waistHalfW * 0.65).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx - hemHalfW * 0.64).toFixed(1)}" y2="${(hemY + 5).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <line x1="${(wCx - waistHalfW * 0.5).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx - hemHalfW * 0.44).toFixed(1)}" y2="${(hemY + 6).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <line x1="${(wCx + waistHalfW * 0.5).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * 0.44).toFixed(1)}" y2="${(hemY + 6).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <line x1="${(wCx + waistHalfW * 0.65).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * 0.64).toFixed(1)}" y2="${(hemY + 5).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <line x1="${(wCx + waistHalfW * 0.8).toFixed(1)}" y1="${(waistY + 8).toFixed(1)}" x2="${(hCx + hemHalfW * 0.84).toFixed(1)}" y2="${(hemY + 3).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.2"/>
              <path d="M ${(wCx - 11).toFixed(1)} ${(waistY + 7).toFixed(1)} L ${(hCx - 20).toFixed(1)} ${(hemY + 7).toFixed(1)} L ${(hCx + 20).toFixed(1)} ${(hemY + 7).toFixed(1)} L ${(wCx + 11).toFixed(1)} ${(waistY + 7).toFixed(1)} Z" fill="${palette.bottomsPrimary.light}" opacity="0.32" stroke="${palette.ink}" stroke-width="1.1"/>
              <path d="M ${(hCx - hemHalfW + 9).toFixed(1)} ${(hemY - 52).toFixed(1)} Q ${hCx.toFixed(1)} ${(hemY - 41).toFixed(1)} ${(hCx + hemHalfW - 9).toFixed(1)} ${(hemY - 52).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="4.4" opacity="0.9"/>
              <path d="M ${(hCx - hemHalfW + 3).toFixed(1)} ${(hemY - 14).toFixed(1)} Q ${hCx.toFixed(1)} ${(hemY - 3).toFixed(1)} ${(hCx + hemHalfW - 3).toFixed(1)} ${(hemY - 14).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="6.4" opacity="0.95"/>
              ${renderEditorialPocketSlits(ctx)}
              ${renderWaistband(ctx)}
            </g>
          `;
        },
      },
    ],
  },
  {
    id: 'pleatedTrouserSuspenders',
    category: 'bottoms',
    label: { en: 'Vintage Suspender Trousers', zh: '复古高腰背带西裤' },
    regionTags: ['global-west'],
    styleTags: ['euro-vintage'],
    slices: [
      {
        plane: 'bottoms',
        render: (ctx) =>
          renderPantsSilhouette(ctx, 1.4, 0.94, ({ rig, palette }) => {
            const { cx, shoulderY, waistY, chestY, kneeY, crotchY, pelvisShiftX: px } = rig;
            const wCx = cx + px * 0.58;
            return `
              <line x1="${rig.leftKnee.x.toFixed(1)}" y1="${(crotchY + 16).toFixed(1)}" x2="${rig.leftAnkle.x.toFixed(1)}" y2="${(rig.leftAnkle.y - 14).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.1" opacity="0.58"/>
              <line x1="${rig.rightKnee.x.toFixed(1)}" y1="${(crotchY + 16).toFixed(1)}" x2="${rig.rightAnkle.x.toFixed(1)}" y2="${(rig.rightAnkle.y - 14).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1.1" opacity="0.58"/>
              <path d="M ${(wCx - 17).toFixed(1)} ${waistY.toFixed(1)} L ${(cx - 21).toFixed(1)} ${chestY.toFixed(1)} L ${(cx - 16).toFixed(1)} ${(shoulderY + 2).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="4.1" stroke-linecap="round"/>
              <path d="M ${(wCx + 17).toFixed(1)} ${waistY.toFixed(1)} L ${(cx + 21).toFixed(1)} ${chestY.toFixed(1)} L ${(cx + 16).toFixed(1)} ${(shoulderY + 2).toFixed(1)}" fill="none" stroke="${palette.bottomsSecondary.base}" stroke-width="4.1" stroke-linecap="round"/>
              <circle cx="${(wCx - 17).toFixed(1)}" cy="${(waistY + 1).toFixed(1)}" r="2" fill="#D5AE5D" stroke="${palette.ink}" stroke-width="0.9"/>
              <circle cx="${(wCx + 17).toFixed(1)}" cy="${(waistY + 1).toFixed(1)}" r="2" fill="#D5AE5D" stroke="${palette.ink}" stroke-width="0.9"/>
              <line x1="${(rig.leftKnee.x - 10).toFixed(1)}" y1="${(kneeY + 4).toFixed(1)}" x2="${(rig.leftKnee.x + 10).toFixed(1)}" y2="${(kneeY + 4).toFixed(1)}" stroke="${palette.bottomsPrimary.dark}" stroke-width="1" opacity="0.3"/>
            `;
          }),
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// SOCKS & FOOTWEAR (Dual-channel: shoesPrimary + shoesSecondary)
// 袜筒沿真实小腿矢量贴合 + 3/4 脚背袜套无缝延伸进鞋内；
// 鞋履全部升级为左承重(~20° 正3/4) + 右造型(~42° 侧3/4) 模特外旋视角，并内置长裙/长裤防穿模收口
// ---------------------------------------------------------------------------
function renderAlignedSockPair(
  ctx: LayerRenderContext,
  options: { startRatio: number; fill: string; stripeColor: string }
): string {
  const { rig, palette } = ctx;
  const sw = 1.25;

  const renderOne = (
    knee: Point2D,
    ankle: Point2D,
    perspective: FootStanceMode
  ) => {
    const start = lerpPoint(knee, ankle, options.startRatio);
    const mid = lerpPoint(start, ankle, 0.5);
    const topHalfW = options.startRatio < 0.5 ? rig.calfHalfW * 0.94 + 1.2 : rig.calfHalfW * 0.72 + 1.2;
    const midHalfW = options.startRatio < 0.5 ? rig.calfHalfW * 0.78 + 1.0 : rig.calfHalfW * 0.66 + 1.1;
    const botHalfW = Math.max(6.2, rig.calfHalfW * 0.59 + 0.8);

    const shaftPath = buildSegmentedLimbPath(
      start,
      mid,
      { x: ankle.x, y: ankle.y + 3 },
      topHalfW,
      midHalfW,
      botHalfW,
      { capStart: false, capEnd: false, upperBulge: 0.04, lowerBulge: 0.02 }
    );
    const footSock = renderModelFootSock({
      ankle,
      rig,
      perspective,
      fill: options.fill,
      stroke: palette.ink,
      strokeWidth: sw,
    });
    const stripeCenter = lerpPoint(start, ankle, 0.14);
    const stripeHalf = topHalfW - 0.8;
    return `
      <g>
        ${footSock}
        <path d="${shaftPath}" fill="${options.fill}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(stripeCenter.x - stripeHalf).toFixed(1)}" y1="${stripeCenter.y.toFixed(1)}" x2="${(stripeCenter.x + stripeHalf).toFixed(1)}" y2="${stripeCenter.y.toFixed(1)}" stroke="${options.stripeColor}" stroke-width="2.1" stroke-linecap="round"/>
      </g>
    `;
  };

  return `
    ${renderOne(rig.leftKnee, rig.leftAnkle, rig.leftFootMode)}
    ${renderOne(rig.rightKnee, rig.rightAnkle, rig.rightFootMode)}
  `;
}

export const SOCK_PARTS: PartDefinition[] = [
  { id: 'none', category: 'socks', label: { en: 'No Socks', zh: '不露袜' }, isNone: true, slices: [] },
  {
    id: 'crewSocks',
    category: 'socks',
    label: { en: 'Crew Socks', zh: '中筒棉袜' },
    styleTags: ['street-tech', 'campus-minimal', 'urban-commute', 'euro-vintage'],
    slices: [
      {
        plane: 'socks',
        render: (ctx) =>
          `<g data-part="socks-crew">${renderAlignedSockPair(ctx, {
            startRatio: 0.72,
            fill: '#FAF8F4',
            stripeColor: ctx.palette.shoesSecondary.base,
          })}</g>`,
      },
    ],
  },
  {
    id: 'kneeSocks',
    category: 'socks',
    label: { en: 'Knee Socks', zh: '学院长筒袜' },
    styleTags: ['campus-minimal', 'euro-vintage'],
    slices: [
      {
        plane: 'socks',
        render: (ctx) =>
          `<g data-part="socks-knee">${renderAlignedSockPair(ctx, {
            startRatio: 0.24,
            fill: ctx.palette.shoesSecondary.base,
            stripeColor: '#FAF8F4',
          })}</g>`,
      },
    ],
  },
];

function renderEditorialShoePair(shoeId: string, ctx: LayerRenderContext): string {
  const { character, rig, palette } = ctx;
  const bottomsId = character.parts.bottoms;
  const common = {
    shoeId,
    bottomsId,
    rig,
    primaryBase: palette.shoesPrimary.base,
    primaryDark: palette.shoesPrimary.dark,
    primaryDarker: palette.shoesPrimary.darker,
    secondaryBase: palette.shoesSecondary.base,
    secondaryDarker: palette.shoesSecondary.darker,
    ink: palette.ink,
    strokeWidth: palette.strokeWidth,
  };
  return `
    <g data-part="shoes-${shoeId}">
      ${renderEditorialModelShoe({ ...common, ankle: rig.leftAnkle, perspective: rig.leftFootMode })}
      ${renderEditorialModelShoe({ ...common, ankle: rig.rightAnkle, perspective: rig.rightFootMode })}
    </g>
  `;
}

export const SHOE_PARTS: PartDefinition[] = [
  {
    id: 'minimalSneakers',
    category: 'shoes',
    label: { en: 'Minimal Sneakers', zh: '极简板鞋' },
    styleTags: ['street-tech', 'campus-minimal', 'urban-commute'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('minimalSneakers', ctx) }],
  },
  {
    id: 'leatherLoafers',
    category: 'shoes',
    label: { en: 'Leather Loafers', zh: '经典乐福鞋' },
    styleTags: ['campus-minimal', 'urban-commute', 'euro-vintage'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('leatherLoafers', ctx) }],
  },
  {
    id: 'chelseaBoots',
    category: 'shoes',
    label: { en: 'Chelsea Boots', zh: '切尔西短靴' },
    styleTags: ['urban-commute', 'euro-vintage', 'street-tech'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('chelseaBoots', ctx) }],
  },
  {
    id: 'highTops',
    category: 'shoes',
    label: { en: 'High-Top Trainers', zh: '高帮运动鞋' },
    styleTags: ['street-tech'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('highTops', ctx) }],
  },
  {
    id: 'strappyFlats',
    category: 'shoes',
    label: { en: 'Ankle-Strap Flats', zh: '细带平底单鞋' },
    styleTags: ['euro-vintage', 'urban-commute', 'campus-minimal'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('strappyFlats', ctx) }],
  },
  {
    id: 'embroideredFlats',
    category: 'shoes',
    label: { en: 'Chinese Cloth Slip-Ons', zh: '素雅云履布鞋' },
    regionTags: ['cn-jiangnan', 'cn-northwest', 'cn-southwest'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('embroideredFlats', ctx) }],
  },
  {
    id: 'buckleMaryJanes',
    category: 'shoes',
    label: { en: 'Piped Mary Janes', zh: '新中式搭扣绣花鞋' },
    regionTags: ['cn-jiangnan', 'cn-lingnan', 'cn-southwest'],
    styleTags: ['new-chinese'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('buckleMaryJanes', ctx) }],
  },
  {
    id: 'chineseAnkleBoots',
    category: 'shoes',
    label: { en: 'Chinese Cloth Boots', zh: '千层底素面布靴' },
    regionTags: ['cn-north', 'cn-northwest', 'cn-jiangnan'],
    styleTags: ['new-chinese', 'ming-hanfu'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('chineseAnkleBoots', ctx) }],
  },
  {
    id: 'qiaoTouShoes',
    category: 'shoes',
    label: { en: 'Ming Cloud-Toe Slippers', zh: '明制云头翘头履' },
    regionTags: ['cn-jiangnan', 'cn-northwest'],
    styleTags: ['ming-hanfu'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('qiaoTouShoes', ctx) }],
  },
  {
    id: 'oxfordBrogues',
    category: 'shoes',
    label: { en: 'Wingtip Oxford Brogues', zh: '英伦雕花牛津鞋' },
    regionTags: ['global-west', 'cn-north'],
    styleTags: ['euro-vintage', 'urban-commute'],
    slices: [{ plane: 'shoesFront', render: (ctx) => renderEditorialShoePair('oxfordBrogues', ctx) }],
  },
];
