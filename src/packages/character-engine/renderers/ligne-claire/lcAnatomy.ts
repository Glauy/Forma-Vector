import {
  renderProfile3QBareFoot,
  resolveFootShadowAnchor,
} from '../../geometry/footGeometry';
import { buildSegmentedLimbPaths } from '../../core/rig';
import {
  computeArmElevation,
  renderSeamlessFrontLimb,
  resolveFrontBareArmStart,
  solveDynamicShoulderSide,
} from '../../geometry/garmentFusion';
import { renderAnatomicalHand, type AnatomicalHandMode } from '../../geometry/handGeometry';
import { buildAnatomicalLegPath, buildSegmentedLimbPath, type LigneClaireRig } from './lcRig';
import type { EyeGazeOffset, FigureCharacter, Point2D, ResolvedPalette } from '../../types';

export interface LcRenderContext {
  character: FigureCharacter;
  rig: LigneClaireRig;
  palette: ResolvedPalette;
  gaze: EyeGazeOffset;
  clipPrefix: string;
}

/**
 * 渲染清线风格地面接触阴影：
 * 结合左右脚独立落地状态与 `lifted-pointed` 抬脚语义动态隐藏浮空足投影。
 */
export function renderLcGroundShadow(ctx: LcRenderContext): string {
  const { rig } = ctx;
  const leftAnchor = resolveFootShadowAnchor(rig.leftAnkle, rig, rig.leftFootMode);
  const rightAnchor = resolveFootShadowAnchor(rig.rightAnkle, rig, rig.rightFootMode);
  const visibleAnchors = [leftAnchor, rightAnchor].filter((a) => a.visible);
  const cx =
    visibleAnchors.length > 0
      ? visibleAnchors.reduce((acc, a) => acc + a.cx, 0) / visibleAnchors.length + 2
      : rig.cx + rig.pelvisShiftX * 0.4 + 4;
  const cy =
    visibleAnchors.length > 0
      ? visibleAnchors.reduce((acc, a) => acc + a.cy, 0) / visibleAnchors.length + 1.5
      : rig.soleY + 5;
  const rx = visibleAnchors.length === 1 ? 46 : 60;
  return `
    <g data-lc="ground-shadow">
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="8.5" fill="#151412" opacity="0.1"/>
    </g>
  `;
}

export function renderLcLegs(ctx: LcRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;

  const leftLeg = buildAnatomicalLegPath(
    'left',
    rig.leftHipJoint,
    rig.leftKnee,
    rig.leftAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1.1,
    rig.calfHalfW * 0.62
  );
  const rightLeg = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rig.rightAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1.1,
    rig.calfHalfW * 0.62
  );

  // 补齐 3/4 朝右裸足脚踝与脚背衔接，避免穿浅口玛丽珍或平底鞋时露出悬空断层
  const leftFoot = renderProfile3QBareFoot({
    ankle: rig.leftAnkle,
    rig,
    side: 'left',
    perspective: rig.leftFootMode,
    fill: palette.skin.base,
    stroke: ink,
    strokeWidth: sw,
  });
  const rightFoot = renderProfile3QBareFoot({
    ankle: rig.rightAnkle,
    rig,
    side: 'right',
    perspective: rig.rightFootMode,
    fill: palette.skin.base,
    stroke: ink,
    strokeWidth: sw,
  });

  // Minimal editorial knee tick marks
  const kneeTicks = `
    <path d="M ${(rig.leftKnee.x - 3.5).toFixed(1)} ${(rig.leftKnee.y - 1).toFixed(1)} Q ${(rig.leftKnee.x + 1).toFixed(1)} ${(rig.leftKnee.y + 2.5).toFixed(1)} ${(rig.leftKnee.x + 4.5).toFixed(1)} ${(rig.leftKnee.y - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(rig.rightKnee.x - 3.5).toFixed(1)} ${(rig.rightKnee.y - 1).toFixed(1)} Q ${(rig.rightKnee.x + 1).toFixed(1)} ${(rig.rightKnee.y + 2.5).toFixed(1)} ${(rig.rightKnee.x + 4.5).toFixed(1)} ${(rig.rightKnee.y - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-lc="legs">
      ${leftFoot}
      ${rightFoot}
      <path d="${leftLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${rightLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${kneeTicks}
    </g>
  `;
}

export function renderLcTorsoAndNeck(ctx: LcRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const {
    cx,
    neckTopX,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    crotchY,
    pelvisShiftX: px,
    shoulderTiltY: sTilt,
    hipTiltY: hTilt,
  } = rig;

  const waistCx = cx + px * 0.58;
  const hipCx = cx + px;
  const lShY = shoulderY + 4 - sTilt * 0.5;
  const rShY = shoulderY + 4 + sTilt * 0.5;
  const lHipY = hipY - hTilt * 0.5;
  const rHipY = hipY + hTilt * 0.5;

  // Natural forward-angled 3/4 neck
  const neckPath = `
    M ${(neckTopX - rig.neckHalfW - 1.5).toFixed(1)} ${(rig.chinY - 14).toFixed(1)}
    C ${(neckTopX - rig.neckHalfW - 3.5).toFixed(1)} ${(neckBaseY - 4).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.5).toFixed(1)} ${(neckBaseY + 6).toFixed(1)},
      ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 13).toFixed(1)}
    Q ${(cx + 1).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 3.5).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
    C ${(neckTopX + rig.neckHalfW + 1).toFixed(1)} ${(neckBaseY - 2).toFixed(1)},
      ${(neckTopX + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 10).toFixed(1)},
      ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 14).toFixed(1)}
    Z
  `;

  // Signature Urban Ligne Claire single hard-edge cel chin-cast shadow wedge on upper neck (zero gradients!)
  const neckClipId = `${ctx.clipPrefix}-lc-neck-clip`;
  const chinShadowWedge = `
    <defs><clipPath id="${neckClipId}"><path d="${neckPath}"/></clipPath></defs>
    <path clip-path="url(#${neckClipId})" d="
      M ${(neckTopX - rig.neckHalfW - 6).toFixed(1)} ${(rig.chinY - 16).toFixed(1)}
      L ${(neckTopX + rig.neckHalfW + 6).toFixed(1)} ${(rig.chinY - 16).toFixed(1)}
      L ${(neckTopX + rig.neckHalfW + 4).toFixed(1)} ${(rig.chinY + 8).toFixed(1)}
      Q ${(neckTopX + 2).toFixed(1)} ${(rig.chinY + 12.5).toFixed(1)} ${(neckTopX - rig.neckHalfW - 5).toFixed(1)} ${(rig.chinY + 4).toFixed(1)}
      Z
    " fill="${palette.skin.dark}"/>
  `;

  // 动态计算左右肩锁骨与腋窝折叠，杜绝抬臂姿势在素体腋下露出三角空洞
  const leftNeck = { x: cx - rig.neckHalfW - 4, y: neckBaseY + 5 };
  const rightNeck = { x: cx + rig.neckHalfW + 3, y: neckBaseY + 5 };
  const leftSide = solveDynamicShoulderSide({
    side: 'left',
    neckEdge: leftNeck,
    shoulder: rig.leftShoulder,
    baseShoulderY: lShY,
    chestEdgeX: cx - rig.chestHalfW * 1.04 + px * 0.2,
    chestY,
    elevation: computeArmElevation(rig.leftShoulder, rig.leftElbow, 'left'),
    shoulderOutset: 0.6,
    baseArmpitDrop: 17,
  });
  const rightSide = solveDynamicShoulderSide({
    side: 'right',
    neckEdge: rightNeck,
    shoulder: rig.rightShoulder,
    baseShoulderY: rShY,
    chestEdgeX: cx + rig.chestHalfW * 0.92 + px * 0.2,
    chestY,
    elevation: computeArmElevation(rig.rightShoulder, rig.rightElbow, 'right'),
    shoulderOutset: 0.6,
    baseArmpitDrop: 17,
  });

  // Crisp 3/4 torso silhouette
  const torsoPath = `
    M ${leftNeck.x.toFixed(1)} ${leftNeck.y.toFixed(1)}
    C ${leftSide.trapeziusCtrl.x.toFixed(1)} ${leftSide.trapeziusCtrl.y.toFixed(1)},
      ${leftSide.shoulderTop.x.toFixed(1)} ${leftSide.shoulderTop.y.toFixed(1)},
      ${leftSide.armpitPivot.x.toFixed(1)} ${leftSide.armpitPivot.y.toFixed(1)}
    C ${leftSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${(waistCx - rig.waistHalfW - 2).toFixed(1)} ${(waistY - 12).toFixed(1)},
      ${(waistCx - rig.waistHalfW).toFixed(1)} ${waistY.toFixed(1)}
    C ${(hipCx - rig.hipHalfW - 2).toFixed(1)} ${(lHipY - 12).toFixed(1)},
      ${(hipCx - rig.hipHalfW).toFixed(1)} ${(lHipY + 14).toFixed(1)},
      ${(hipCx - rig.hipHalfW * 0.85).toFixed(1)} ${(crotchY + 8).toFixed(1)}
    Q ${hipCx.toFixed(1)} ${(crotchY + 18).toFixed(1)} ${(hipCx + rig.hipHalfW * 0.82).toFixed(1)} ${(crotchY + 8).toFixed(1)}
    C ${(hipCx + rig.hipHalfW * 0.96).toFixed(1)} ${(rHipY + 14).toFixed(1)},
      ${(hipCx + rig.hipHalfW * 0.98).toFixed(1)} ${(rHipY - 12).toFixed(1)},
      ${(waistCx + rig.waistHalfW * 0.92).toFixed(1)} ${waistY.toFixed(1)}
    C ${(waistCx + rig.waistHalfW * 0.96 + 2).toFixed(1)} ${(waistY - 12).toFixed(1)},
      ${rightSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${rightSide.armpitPivot.x.toFixed(1)} ${rightSide.armpitPivot.y.toFixed(1)}
    C ${rightSide.shoulderTop.x.toFixed(1)} ${rightSide.shoulderTop.y.toFixed(1)},
      ${rightSide.trapeziusCtrl.x.toFixed(1)} ${rightSide.trapeziusCtrl.y.toFixed(1)},
      ${rightNeck.x.toFixed(1)} ${rightNeck.y.toFixed(1)}
    Z
  `;

  // Subtle editorial collarbone ticks
  const collarTicks = `
    <path d="M ${(cx - 15).toFixed(1)} ${(neckBaseY + 18).toFixed(1)} Q ${(cx - 7).toFixed(1)} ${(neckBaseY + 20.5).toFixed(1)} ${(cx - 1).toFixed(1)} ${(neckBaseY + 19).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(cx + 5).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} Q ${(cx + 11).toFixed(1)} ${(neckBaseY + 20.5).toFixed(1)} ${(cx + 16).toFixed(1)} ${(neckBaseY + 18).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-lc="torso">
      <path d="${torsoPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${neckPath}" fill="${palette.skin.base}" stroke="none"/>
      ${chinShadowWedge}
      <path d="${neckPath}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${collarTicks}
    </g>
  `;
}

/**
 * 经典欧漫清线（6.5H）解剖级手部渲染入口：
 * 均质明快清线 + 利落分指层次，还原法比清线插画手部表现力。
 */
export function renderLcHand(
  side: 'left' | 'right',
  wrist: Point2D,
  mode: AnatomicalHandMode,
  ctx: LcRenderContext
): string {
  const { rig, palette } = ctx;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  return renderAnatomicalHand({
    side,
    elbow,
    wrist,
    mode,
    style: {
      grammar: 'ligne-claire-clean',
      skinBase: palette.skin.base,
      skinShadow: palette.skin.dark,
      stroke: palette.ink,
      strokeWidth: palette.strokeWidth * 0.84,
      detailStrokeWidth: palette.detailStrokeWidth * 0.88,
      scale: 0.98,
      styleTag: 'ligne-claire',
    },
  });
}

export function renderLcArm(
  side: 'left' | 'right',
  ctx: LcRenderContext,
  includeHand = true
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const handMode = side === 'left' ? rig.leftHandMode : rig.rightHandMode;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;

  const innerDir = side === 'left' ? 1 : -1;
  const elbowTick = `<path d="M ${(elbow.x + innerDir * 1.2).toFixed(1)} ${(elbow.y - 3.2).toFixed(1)} Q ${(elbow.x + innerDir * 4.6).toFixed(1)} ${(elbow.y - 1).toFixed(1)} ${(elbow.x + innerDir * 6).toFixed(1)} ${(elbow.y - 4.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`;

  // 前臂在组合器中会将手部分离到 handLeftFront / handRightFront，确保叉腰/插兜/抱臂手部不被袖口掩埋
  const handRenderMode = handMode === 'grip' ? 'grip-back' : handMode;
  const handMarkup = includeHand ? renderLcHand(side, wrist, handRenderMode, ctx) : '';

  if (isFront) {
    // 若着有袖上衣或外套，前景裸臂退入袖管 20% 并关闭肩帽，避免肩部裸肤刺出无袖马甲肩带
    const { start: frontStart, sleeved } = resolveFrontBareArmStart(
      shoulder,
      elbow,
      ctx.character.parts.innerTop,
      ctx.character.parts.outerwear
    );
    const alignWeight =
      !sleeved && elev.liftRatio < 0.4 ? Math.max(0, 1 - elev.liftRatio / 0.4) : 0;
    const armPaths = buildSegmentedLimbPaths(
      frontStart,
      elbow,
      wrist,
      rig.armWidth * (sleeved ? 0.52 : 0.65 - elev.armholeLift * 0.04),
      rig.armWidth * 0.55,
      rig.armWidth * 0.4,
      {
        capStart: !sleeved,
        capEnd: false,
        upperBulge: 0.07,
        lowerBulge: 0.07,
        side,
        torsoCenterX: rig.cx,
        alignOuterStartTo:
          alignWeight > 0 ? { x: shoulder.x + dir * 0.6, y: shoulder.y + 1.5 } : undefined,
        alignWeight,
        underarmRetract: 0.16,
      }
    );

    return `
      <g data-lc="arm-${side}">
        ${renderSeamlessFrontLimb({
          fillPath: armPaths.fillPath,
          openStrokePath: armPaths.openStrokePath,
          fill: palette.skin.base,
          ink,
          strokeWidth: sw,
          interiorMarkup: elbowTick,
          foregroundMarkup: handMarkup,
        })}
      </g>
    `;
  }

  const armPath = buildSegmentedLimbPath(
    shoulder,
    elbow,
    wrist,
    rig.armWidth * (0.65 - elev.armholeLift * 0.04),
    rig.armWidth * 0.55,
    rig.armWidth * 0.4,
    { capStart: true, capEnd: false, upperBulge: 0.07, lowerBulge: 0.07 }
  );

  return `
    <g data-lc="arm-${side}">
      <path d="${armPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${elbowTick}
      ${handMarkup}
    </g>
  `;
}

export function renderLcGuides(ctx: LcRenderContext): string {
  const { rig } = ctx;
  const headUnit = rig.chinY - rig.headTopY;
  const lines: string[] = [];
  for (let i = 0; i <= 7; i++) {
    const y = rig.headTopY + i * headUnit;
    if (y > 654) break;
    lines.push(
      `<line x1="16" y1="${y.toFixed(1)}" x2="304" y2="${y.toFixed(1)}" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="3 3" opacity="0.5"/>`,
      `<text x="18" y="${(y - 3).toFixed(1)}" font-size="8.5" font-family="monospace" fill="#C84B31" opacity="0.75">${i}H</text>`
    );
  }
  return `
    <g data-lc="guides" pointer-events="none">
      <line x1="${rig.cx}" y1="24" x2="${rig.cx}" y2="656" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="4 3" opacity="0.45"/>
      ${lines.join('')}
    </g>
  `;
}
