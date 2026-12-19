import {
  renderProfile3QBareFoot,
  resolveFootShadowAnchor,
} from '../../geometry/footGeometry';
import { buildSegmentedLimbPaths } from '../../core/rig';
import {
  computeArmElevation,
  resolveFrontBareArmStart,
  solveDynamicShoulderSide,
} from '../../geometry/garmentFusion';
import { renderAnatomicalHand, type AnatomicalHandMode } from '../../geometry/handGeometry';
import { buildAnatomicalLegPath, buildSegmentedLimbPath, type FlatModernRig } from './hmRig';
import type { EyeGazeOffset, FigureCharacter, Point2D, ResolvedPalette } from '../../types';

export interface HmRenderContext {
  character: FigureCharacter;
  rig: FlatModernRig;
  palette: ResolvedPalette;
  gaze: EyeGazeOffset;
  clipPrefix: string;
}

/**
 * Iconic Humaaans Organic Abstract Scene Blob + Ground Ellipse (non-interactive backdrop accent).
 * 结合左右脚独立落地状态与 `lifted-pointed` 抬脚语义动态定位投影中心与半径。
 */
export function renderHmGroundAndBlob(ctx: HmRenderContext, hasBackdrop: boolean): string {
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
      ? visibleAnchors.reduce((acc, a) => acc + a.cy, 0) / visibleAnchors.length + 1.8
      : rig.soleY + 5;
  const rx = visibleAnchors.length === 1 ? 48 : 64;
  const blobColor = palette.accentPrimary.lighter;
  const leafColor = palette.accentSecondary.light;

  const sceneBlob = hasBackdrop
    ? `
      <path d="M 62 390 C 32 300, 74 205, 168 188 C 254 172, 286 266, 266 364 C 248 456, 272 548, 224 584 C 176 620, 92 522, 62 390 Z" fill="${blobColor}" opacity="0.22"/>
      <path d="M 52 586 C 40 546, 56 516, 72 542 C 80 556, 76 588, 62 598 Z" fill="${leafColor}" opacity="0.45"/>
      <path d="M 254 582 C 266 538, 284 522, 274 558 C 268 578, 258 596, 248 598 Z" fill="${leafColor}" opacity="0.38"/>
    `
    : '';

  return `
    <g data-hm="ground-shadow" pointer-events="none">
      ${sceneBlob}
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="8" fill="#1E222D" opacity="0.09"/>
    </g>
  `;
}

export function renderHmLegs(ctx: HmRenderContext): string {
  const { rig, palette } = ctx;

  const leftLeg = buildAnatomicalLegPath(
    'left',
    rig.leftHipJoint,
    rig.leftKnee,
    rig.leftAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1,
    rig.calfHalfW * 0.58
  );
  const rightLeg = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rig.rightAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1,
    rig.calfHalfW * 0.58
  );

  // 无描边 3/4 朝右裸足衔接层（左脚保持 .dark 以维持 2.5D 景深）
  const leftFoot = renderProfile3QBareFoot({
    ankle: rig.leftAnkle,
    rig,
    side: 'left',
    perspective: rig.leftFootMode,
    fill: palette.skin.dark,
    stroke: 'none',
    strokeWidth: 0,
  });
  const rightFoot = renderProfile3QBareFoot({
    ankle: rig.rightAnkle,
    rig,
    side: 'right',
    perspective: rig.rightFootMode,
    fill: palette.skin.base,
    stroke: 'none',
    strokeWidth: 0,
  });

  return `
    <g data-hm="legs">
      ${leftFoot}
      ${rightFoot}
      <path d="${leftLeg}" fill="${palette.skin.dark}"/>
      <path d="${rightLeg}" fill="${palette.skin.base}"/>
    </g>
  `;
}

export function renderHmTorsoAndNeck(ctx: HmRenderContext): string {
  const { rig, palette } = ctx;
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
    M ${(neckTopX - rig.neckHalfW - 1).toFixed(1)} ${(rig.chinY - 12).toFixed(1)}
    C ${(neckTopX - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY - 4).toFixed(1)},
      ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 6).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.5).toFixed(1)} ${(neckBaseY + 13).toFixed(1)}
    Q ${(cx + 1).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 3.5).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
    C ${(neckTopX + rig.neckHalfW + 1).toFixed(1)} ${(neckBaseY - 2).toFixed(1)},
      ${(neckTopX + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 8).toFixed(1)},
      ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 12).toFixed(1)}
    Z
  `;

  // Humaaans signature crisp neck chin-cast shadow triangle
  const neckShadow = `
    <path d="M ${(neckTopX - rig.neckHalfW - 1).toFixed(1)} ${(rig.chinY - 6).toFixed(1)}
      Q ${(neckTopX + 2).toFixed(1)} ${(rig.chinY + 10).toFixed(1)} ${(neckTopX + rig.neckHalfW + 1).toFixed(1)} ${(rig.chinY - 4).toFixed(1)}
      L ${(neckTopX + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 12).toFixed(1)}
      L ${(neckTopX - rig.neckHalfW - 1).toFixed(1)} ${(rig.chinY - 12).toFixed(1)} Z"
      fill="${palette.skin.dark}"/>
  `;

  // 动态求解左右肩锁骨与腋窝折叠，保证抬臂姿势下扁平素体肩袖过渡连贯、无三角缺口
  const leftNeck: Point2D = { x: cx - rig.neckHalfW - 3.5, y: neckBaseY + 5 };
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

  return `
    <g data-hm="torso">
      <path d="${torsoPath}" fill="${palette.skin.base}"/>
      <path d="${neckPath}" fill="${palette.skin.base}"/>
      ${neckShadow}
    </g>
  `;
}

/**
 * 现代扁平几何（7.2H）解剖级手部渲染入口：
 * 严格保持无描边色块美学，以清晰五指剪影 + 掌心暗部色面呈现手部真实轮廓。
 */
export function renderHmHand(
  side: 'left' | 'right',
  wrist: Point2D,
  mode: AnatomicalHandMode,
  ctx: HmRenderContext
): string {
  const { rig, palette } = ctx;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const skinBase =
    mode === 'crossed' && side === 'left'
      ? palette.skin.light
      : !isFront && side === 'left'
        ? palette.skin.dark
        : palette.skin.base;
  return renderAnatomicalHand({
    side,
    elbow,
    wrist,
    mode,
    style: {
      grammar: 'flat-wedge',
      skinBase,
      skinShadow: palette.skin.darker,
      stroke: 'none',
      strokeWidth: 0,
      detailStrokeWidth: 0,
      flatNoStroke: true,
      scale: 1.04,
      styleTag: 'flat-modern',
    },
  });
}

export function renderHmArm(
  side: 'left' | 'right',
  ctx: HmRenderContext,
  includeHand = true
): string {
  const { rig, palette } = ctx;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const handMode = side === 'left' ? rig.leftHandMode : rig.rightHandMode;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const armFill = !isFront && side === 'left' ? palette.skin.dark : palette.skin.base;
  const handRenderMode = handMode === 'grip' ? 'grip-back' : handMode;
  const handMarkup = includeHand ? renderHmHand(side, wrist, handRenderMode, ctx) : '';

  if (isFront) {
    // 若着有袖上衣或外套，前景裸臂退入袖管 20% 并关闭肩帽，避免无袖马甲/袖口处裸肤穿帮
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
      }
    );

    return `
      <g data-hm="arm-${side}">
        <path d="${armPaths.fillPath}" fill="${armFill}"/>
        ${handMarkup}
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
    <g data-hm="arm-${side}">
      <path d="${armPath}" fill="${armFill}"/>
      ${handMarkup}
    </g>
  `;
}

export function renderHmGuides(ctx: HmRenderContext): string {
  const { rig } = ctx;
  const headUnit = rig.chinY - rig.headTopY;
  const lines: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const y = rig.headTopY + i * headUnit;
    if (y > 654) break;
    lines.push(
      `<line x1="16" y1="${y.toFixed(1)}" x2="304" y2="${y.toFixed(1)}" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="3 3" opacity="0.5"/>`,
      `<text x="18" y="${(y - 3).toFixed(1)}" font-size="8.5" font-family="monospace" fill="#C84B31" opacity="0.75">${i}H</text>`
    );
  }
  return `
    <g data-hm="guides" pointer-events="none">
      <line x1="${rig.cx}" y1="24" x2="${rig.cx}" y2="656" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="4 3" opacity="0.45"/>
      ${lines.join('')}
    </g>
  `;
}
