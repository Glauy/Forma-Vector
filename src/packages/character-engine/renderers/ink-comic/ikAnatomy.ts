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
import { buildAnatomicalLegPath, buildSegmentedLimbPath, type InkComicRig } from './ikRig';
import type { EyeGazeOffset, FigureCharacter, Point2D, ResolvedPalette } from '../../types';

export interface IkRenderContext {
  character: FigureCharacter;
  rig: InkComicRig;
  palette: ResolvedPalette;
  gaze: EyeGazeOffset;
  clipPrefix: string;
}

/**
 * 渲染黑白手绘墨线地面接触阴影：
 * 结合左右脚独立落地状态与 `lifted-pointed` 抬脚语义动态隐藏浮空足投影。
 */
export function renderIkGroundShadow(ctx: IkRenderContext): string {
  const { rig, palette } = ctx;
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
  const rx = visibleAnchors.length === 1 ? 48 : 64;
  const lineHalf = visibleAnchors.length === 1 ? 38 : 52;
  return `
    <g data-ik="ground-shadow">
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="8.5" fill="${palette.ink}" opacity="0.12"/>
      <line x1="${(cx - lineHalf).toFixed(1)}" y1="${(cy + 0.5).toFixed(1)}" x2="${(cx + lineHalf).toFixed(1)}" y2="${(cy + 0.5).toFixed(1)}" stroke="${palette.ink}" stroke-width="1.4" stroke-linecap="round" opacity="0.22"/>
    </g>
  `;
}

export function renderIkLegs(ctx: IkRenderContext): string {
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
    rig.calfHalfW + 1.0,
    rig.calfHalfW * 0.62
  );
  const rightLeg = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rig.rightAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1.0,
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

  const kneeTicks = `
    <path d="M ${(rig.leftKnee.x - 4.5).toFixed(1)} ${(rig.leftKnee.y - 0.5).toFixed(1)} Q ${(rig.leftKnee.x + 1).toFixed(1)} ${(rig.leftKnee.y + 3.2).toFixed(1)} ${(rig.leftKnee.x + 5.5).toFixed(1)} ${(rig.leftKnee.y - 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(rig.rightKnee.x - 4.5).toFixed(1)} ${(rig.rightKnee.y - 0.5).toFixed(1)} Q ${(rig.rightKnee.x + 1).toFixed(1)} ${(rig.rightKnee.y + 3.2).toFixed(1)} ${(rig.rightKnee.x + 5.5).toFixed(1)} ${(rig.rightKnee.y - 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-ik="legs">
      ${leftFoot}
      ${rightFoot}
      <path d="${leftLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${rightLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${kneeTicks}
    </g>
  `;
}

export function renderIkTorsoAndNeck(ctx: IkRenderContext): string {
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

  const neckPath = `
    M ${(neckTopX - rig.neckHalfW - 1.5).toFixed(1)} ${(rig.chinY - 13).toFixed(1)}
    C ${(neckTopX - rig.neckHalfW - 3.2).toFixed(1)} ${(neckBaseY - 4).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.2).toFixed(1)} ${(neckBaseY + 6).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.6).toFixed(1)} ${(neckBaseY + 13).toFixed(1)}
    Q ${(cx + 1).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 3.4).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
    C ${(neckTopX + rig.neckHalfW + 1).toFixed(1)} ${(neckBaseY - 2).toFixed(1)},
      ${(neckTopX + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 10).toFixed(1)},
      ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 13).toFixed(1)}
    Z
  `;

  // Bold hand-inked neck shadow arc directly beneath the chin
  const neckShadow = `
    <path d="M ${(neckTopX - rig.neckHalfW + 0.5).toFixed(1)} ${(rig.chinY + 1).toFixed(1)}
      Q ${(neckTopX + 2).toFixed(1)} ${(rig.chinY + 8.5).toFixed(1)} ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY + 0.5).toFixed(1)}
      L ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 5).toFixed(1)}
      L ${(neckTopX - rig.neckHalfW + 0.5).toFixed(1)} ${(rig.chinY - 5).toFixed(1)} Z"
      fill="${ink}" opacity="0.18"/>
  `;

  // 动态求解左右肩锁骨与腋窝折叠，杜绝抬臂姿势在素体腋下露出三角空洞
  const leftNeck: Point2D = { x: cx - rig.neckHalfW - 4, y: neckBaseY + 5 };
  const rightNeck: Point2D = { x: cx + rig.neckHalfW + 3, y: neckBaseY + 5 };
  const leftSide = solveDynamicShoulderSide({
    side: 'left',
    neckEdge: leftNeck,
    shoulder: rig.leftShoulder,
    baseShoulderY: lShY,
    chestEdgeX: cx - rig.chestHalfW * 1.04 + px * 0.2,
    chestY,
    elevation: computeArmElevation(rig.leftShoulder, rig.leftElbow, 'left'),
    shoulderOutset: 0,
    baseArmpitDrop: 17.5,
  });
  const rightSide = solveDynamicShoulderSide({
    side: 'right',
    neckEdge: rightNeck,
    shoulder: rig.rightShoulder,
    baseShoulderY: rShY,
    chestEdgeX: cx + rig.chestHalfW * 0.92 + px * 0.2,
    chestY,
    elevation: computeArmElevation(rig.rightShoulder, rig.rightElbow, 'right'),
    shoulderOutset: 0,
    baseArmpitDrop: 17.5,
  });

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

  const collarTicks = `
    <path d="M ${(cx - 15).toFixed(1)} ${(neckBaseY + 18).toFixed(1)} Q ${(cx - 6).toFixed(1)} ${(neckBaseY + 21).toFixed(1)} ${(cx - 1).toFixed(1)} ${(neckBaseY + 19).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(cx + 5).toFixed(1)} ${(neckBaseY + 19).toFixed(1)} Q ${(cx + 11).toFixed(1)} ${(neckBaseY + 21).toFixed(1)} ${(cx + 16).toFixed(1)} ${(neckBaseY + 18).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-ik="torso">
      <path d="${torsoPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${neckPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${neckShadow}
      ${collarTicks}
    </g>
  `;
}

/**
 * 黑白手绘墨线（6.2H）解剖级手部渲染入口：
 * 保持醒目粗墨线与干练指缝刻画，同时赋予真实手掌与五指轮廓。
 */
export function renderIkHand(
  side: 'left' | 'right',
  wrist: Point2D,
  mode: AnatomicalHandMode,
  ctx: IkRenderContext
): string {
  const { rig, palette } = ctx;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  return renderAnatomicalHand({
    side,
    elbow,
    wrist,
    mode,
    style: {
      grammar: 'comic-mitten',
      skinBase: palette.skin.base,
      skinShadow: palette.skin.dark,
      stroke: palette.ink,
      strokeWidth: palette.strokeWidth * 0.84,
      detailStrokeWidth: palette.detailStrokeWidth * 0.92,
      scale: 1.04,
      styleTag: 'ink-comic',
    },
  });
}

export function renderIkArm(
  side: 'left' | 'right',
  ctx: IkRenderContext,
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
  const elbowTick =
    elev.liftRatio < 0.28
      ? `<path d="M ${(elbow.x + innerDir * 1.2).toFixed(1)} ${(elbow.y - 3.5).toFixed(1)} Q ${(elbow.x + innerDir * 5.2).toFixed(1)} ${(elbow.y - 0.8).toFixed(1)} ${(elbow.x + innerDir * 6.8).toFixed(1)} ${(elbow.y - 4.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`
      : '';

  const handRenderMode = handMode === 'grip' ? 'grip-back' : handMode;
  const handMarkup = includeHand ? renderIkHand(side, wrist, handRenderMode, ctx) : '';

  if (isFront) {
    // 若着有袖上衣或外套，前景裸臂退入袖管 20% 并关闭肩帽，避免肩部裸肤透出马甲肩带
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
      rig.armWidth * (sleeved ? 0.52 : 0.66),
      rig.armWidth * 0.56,
      rig.armWidth * 0.42,
      {
        capStart: !sleeved,
        capEnd: false,
        upperBulge: 0.08,
        lowerBulge: 0.08,
        side,
        torsoCenterX: rig.cx,
        alignOuterStartTo:
          alignWeight > 0 ? { x: shoulder.x + dir * 0.4, y: shoulder.y + 1.5 } : undefined,
        alignWeight,
        underarmRetract: 0.16,
      }
    );

    return `
      <g data-ik="arm-${side}">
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

  const shoulderStart: Point2D =
    elev.liftRatio >= 0.25
      ? shoulder
      : {
          x: shoulder.x + (elbow.x - shoulder.x) * 0.04,
          y: shoulder.y + (elbow.y - shoulder.y) * 0.04,
        };

  const armPath = buildSegmentedLimbPath(
    shoulderStart,
    elbow,
    wrist,
    rig.armWidth * 0.66,
    rig.armWidth * 0.56,
    rig.armWidth * 0.42,
    { capStart: elev.liftRatio < 0.25, capEnd: false, upperBulge: 0.08, lowerBulge: 0.08 }
  );

  return `
    <g data-ik="arm-${side}">
      <path d="${armPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${elbowTick}
      ${handMarkup}
    </g>
  `;
}

export function renderIkGuides(ctx: IkRenderContext): string {
  const { rig } = ctx;
  const headUnit = rig.chinY - rig.headTopY;
  const lines: string[] = [];
  for (let i = 0; i <= 7; i += 1) {
    const y = rig.headTopY + i * headUnit;
    if (y > 654) break;
    lines.push(
      `<line x1="16" y1="${y.toFixed(1)}" x2="304" y2="${y.toFixed(1)}" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="3 3" opacity="0.5"/>`,
      `<text x="18" y="${(y - 3).toFixed(1)}" font-size="8.5" font-family="monospace" fill="#C84B31" opacity="0.75">${i}H</text>`
    );
  }
  return `
    <g data-ik="guides" pointer-events="none">
      <line x1="${rig.cx}" y1="24" x2="${rig.cx}" y2="656" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="4 3" opacity="0.45"/>
      ${lines.join('')}
    </g>
  `;
}
