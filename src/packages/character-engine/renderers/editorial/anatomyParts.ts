import { renderModelBareFoot, resolveFootShadowAnchor } from '../../geometry/footGeometry';
import {
  computeArmElevation,
  renderSeamlessFrontLimb,
  resolveFrontBareArmStart,
  solveDynamicShoulderSide,
} from '../../geometry/garmentFusion';
import { renderAnatomicalHand, type AnatomicalHandMode } from '../../geometry/handGeometry';
import { buildAnatomicalLegPath, buildSegmentedLimbPath, buildSegmentedLimbPaths } from '../../core/rig';
import type {
  BodyPoseId,
  BodySilhouetteId,
  LayerRenderContext,
  PartDefinition,
  Point2D,
} from '../../types';

export function renderGroundShadow(ctx: LayerRenderContext): string {
  const { rig } = ctx;
  const leftShadow = resolveFootShadowAnchor(rig.leftAnkle, rig, rig.leftFootMode);
  const rightShadow = resolveFootShadowAnchor(rig.rightAnkle, rig, rig.rightFootMode);
  const visibleShadows = [leftShadow, rightShadow].filter((s) => s.visible);
  const ambientCx =
    visibleShadows.length > 0
      ? visibleShadows.reduce((sum, s) => sum + s.cx, 0) / visibleShadows.length
      : rig.cx + rig.pelvisShiftX * 0.4;
  const ambientCy =
    visibleShadows.length > 0
      ? Math.max(...visibleShadows.map((s) => s.cy)) + 1.2
      : rig.soleY + 4.4;
  return `
    <g data-anatomy="ground-shadow">
      <ellipse cx="${ambientCx.toFixed(1)}" cy="${ambientCy.toFixed(1)}" rx="58" ry="8.5" fill="#18181B" opacity="0.09"/>
      ${leftShadow.visible ? `<ellipse cx="${leftShadow.cx.toFixed(1)}" cy="${leftShadow.cy.toFixed(1)}" rx="${leftShadow.rx.toFixed(1)}" ry="${leftShadow.ry.toFixed(1)}" fill="#18181B" opacity="0.10"/>` : ''}
      ${rightShadow.visible ? `<ellipse cx="${rightShadow.cx.toFixed(1)}" cy="${rightShadow.cy.toFixed(1)}" rx="${rightShadow.rx.toFixed(1)}" ry="${rightShadow.ry.toFixed(1)}" fill="#18181B" opacity="0.10"/>` : ''}
    </g>
  `;
}

export function renderAnatomyLegs(ctx: LayerRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.skinInk;

  const leftLeg = buildAnatomicalLegPath(
    'left',
    rig.leftHipJoint,
    rig.leftKnee,
    rig.leftAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1.3,
    rig.calfHalfW * 0.56
  );
  const rightLeg = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rig.rightAnkle,
    rig.thighHalfW,
    rig.calfHalfW + 1.3,
    rig.calfHalfW * 0.56
  );

  // 解剖级双足裸足承托：随姿态动态切换 3/4 外旋角度或勾腿绷脚尖，
  // 彻底解决玛丽珍鞋、浅口单鞋、云履布鞋脚踝悬空断层的问题
  const leftFoot = renderModelBareFoot({
    ankle: rig.leftAnkle,
    rig,
    perspective: rig.leftFootMode,
    skinBase: palette.skin.base,
    skinShadow: palette.skin.dark,
    stroke: ink,
    strokeWidth: sw,
    detailStrokeWidth: dw,
  });
  const rightFoot = renderModelBareFoot({
    ankle: rig.rightAnkle,
    rig,
    perspective: rig.rightFootMode,
    skinBase: palette.skin.base,
    skinShadow: palette.skin.dark,
    stroke: ink,
    strokeWidth: sw,
    detailStrokeWidth: dw,
  });

  // Subtle anatomical patella (knee) contours & delicate inner shin shading
  const kneeMarks = `
    <path d="M ${(rig.leftKnee.x - 4.8).toFixed(1)} ${(rig.leftKnee.y - 2).toFixed(1)} Q ${rig.leftKnee.x.toFixed(1)} ${(rig.leftKnee.y + 3.4).toFixed(1)} ${(rig.leftKnee.x + 4.4).toFixed(1)} ${(rig.leftKnee.y - 1.5).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.72"/>
    <path d="M ${(rig.leftKnee.x - 2.6).toFixed(1)} ${(rig.leftKnee.y - 6.5).toFixed(1)} Q ${rig.leftKnee.x.toFixed(1)} ${(rig.leftKnee.y - 8).toFixed(1)} ${(rig.leftKnee.x + 2.8).toFixed(1)} ${(rig.leftKnee.y - 6.2).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.45"/>
    <path d="M ${(rig.rightKnee.x - 4.4).toFixed(1)} ${(rig.rightKnee.y - 1.5).toFixed(1)} Q ${rig.rightKnee.x.toFixed(1)} ${(rig.rightKnee.y + 3.4).toFixed(1)} ${(rig.rightKnee.x + 4.8).toFixed(1)} ${(rig.rightKnee.y - 2).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.72"/>
    <path d="M ${(rig.rightKnee.x - 2.8).toFixed(1)} ${(rig.rightKnee.y - 6.2).toFixed(1)} Q ${rig.rightKnee.x.toFixed(1)} ${(rig.rightKnee.y - 8).toFixed(1)} ${(rig.rightKnee.x + 2.6).toFixed(1)} ${(rig.rightKnee.y - 6.5).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.45"/>
  `;

  return `
    <g data-anatomy="legs">
      <path d="${leftLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${rightLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${leftFoot}
      ${rightFoot}
      ${kneeMarks}
    </g>
  `;
}

export function renderAnatomyTorsoAndNeck(ctx: LayerRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.skinInk;
  const {
    cx,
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

  // Neck cylinder extending cleanly behind jaw and tapering organically into trapezius
  const neckPath = `
    M ${(cx - rig.neckHalfW).toFixed(1)} ${(rig.chinY - 12).toFixed(1)}
    C ${(cx - rig.neckHalfW - 0.6).toFixed(1)} ${(neckBaseY - 4).toFixed(1)},
      ${(cx - rig.neckHalfW - 2.2).toFixed(1)} ${(neckBaseY + 5).toFixed(1)},
      ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 11).toFixed(1)}
    Q ${cx.toFixed(1)} ${(neckBaseY + 21).toFixed(1)} ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 11).toFixed(1)}
    C ${(cx + rig.neckHalfW + 2.2).toFixed(1)} ${(neckBaseY + 5).toFixed(1)},
      ${(cx + rig.neckHalfW + 0.6).toFixed(1)} ${(neckBaseY - 4).toFixed(1)},
      ${(cx + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 12).toFixed(1)}
    Z
  `;

  // Soft chin cast shadow on upper neck
  const neckShadow = `
    <path d="M ${(cx - rig.neckHalfW + 0.6).toFixed(1)} ${(rig.chinY - 7).toFixed(1)}
      Q ${cx.toFixed(1)} ${(rig.chinY + 10).toFixed(1)} ${(cx + rig.neckHalfW - 0.6).toFixed(1)} ${(rig.chinY - 7).toFixed(1)}
      L ${(cx + rig.neckHalfW - 0.6).toFixed(1)} ${(rig.chinY + 5).toFixed(1)}
      Q ${cx.toFixed(1)} ${(rig.chinY + 18).toFixed(1)} ${(cx - rig.neckHalfW + 0.6).toFixed(1)} ${(rig.chinY + 5).toFixed(1)} Z"
      fill="${palette.skin.dark}" opacity="0.48"/>
  `;

  // 根据左右臂真实抬举角度动态求解裸露肩锁骨与腋窝锚点（无袖装/背心下彻底消除腋下三角裂隙）
  const leftEl = computeArmElevation(rig.leftShoulder, rig.leftElbow, 'left');
  const rightEl = computeArmElevation(rig.rightShoulder, rig.rightElbow, 'right');
  const leftSide = solveDynamicShoulderSide({
    side: 'left',
    neckEdge: { x: cx - rig.neckHalfW - 2.5, y: neckBaseY + 3 },
    shoulder: rig.leftShoulder,
    baseShoulderY: lShY,
    chestEdgeX: cx - rig.chestHalfW - 1.5 + px * 0.2,
    chestY,
    elevation: leftEl,
    baseArmpitDrop: 14.5,
  });
  const rightSide = solveDynamicShoulderSide({
    side: 'right',
    neckEdge: { x: cx + rig.neckHalfW + 2.5, y: neckBaseY + 3 },
    shoulder: rig.rightShoulder,
    baseShoulderY: rShY,
    chestEdgeX: cx + rig.chestHalfW + 1.5 + px * 0.2,
    chestY,
    elevation: rightEl,
    baseArmpitDrop: 14.5,
  });

  // Sculpted anatomical torso with trapezius slope, ribcage-to-waist taper, and contrapposto hip flare
  const torsoPath = `
    M ${(cx - rig.neckHalfW - 2.5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    C ${leftSide.trapeziusCtrl.x.toFixed(1)} ${leftSide.trapeziusCtrl.y.toFixed(1)},
      ${leftSide.shoulderTop.x.toFixed(1)} ${leftSide.shoulderTop.y.toFixed(1)},
      ${leftSide.armpitPivot.x.toFixed(1)} ${leftSide.armpitPivot.y.toFixed(1)}
    C ${leftSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${(waistCx - rig.waistHalfW - 2.5).toFixed(1)} ${(waistY - 15).toFixed(1)},
      ${(waistCx - rig.waistHalfW).toFixed(1)} ${waistY.toFixed(1)}
    C ${(hipCx - rig.hipHalfW - 2).toFixed(1)} ${(lHipY - 14).toFixed(1)},
      ${(hipCx - rig.hipHalfW).toFixed(1)} ${(lHipY + 14).toFixed(1)},
      ${(hipCx - rig.hipHalfW * 0.84).toFixed(1)} ${(crotchY + 8).toFixed(1)}
    Q ${hipCx.toFixed(1)} ${(crotchY + 18).toFixed(1)} ${(hipCx + rig.hipHalfW * 0.84).toFixed(1)} ${(crotchY + 8).toFixed(1)}
    C ${(hipCx + rig.hipHalfW).toFixed(1)} ${(rHipY + 14).toFixed(1)},
      ${(hipCx + rig.hipHalfW + 2).toFixed(1)} ${(rHipY - 14).toFixed(1)},
      ${(waistCx + rig.waistHalfW).toFixed(1)} ${waistY.toFixed(1)}
    C ${(waistCx + rig.waistHalfW + 2.5).toFixed(1)} ${(waistY - 15).toFixed(1)},
      ${rightSide.chestJoinCtrl.x.toFixed(1)} ${chestY.toFixed(1)},
      ${rightSide.armpitPivot.x.toFixed(1)} ${rightSide.armpitPivot.y.toFixed(1)}
    C ${rightSide.shoulderTop.x.toFixed(1)} ${rightSide.shoulderTop.y.toFixed(1)},
      ${rightSide.trapeziusCtrl.x.toFixed(1)} ${rightSide.trapeziusCtrl.y.toFixed(1)},
      ${(cx + rig.neckHalfW + 2.5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    Z
  `;

  // Subtle side-torso form shadow (light from top-left)
  const torsoFormShadow = `
    <path d="M ${(rightSide.armpitPivot.x - 2.5).toFixed(1)} ${(rightSide.armpitPivot.y + 1).toFixed(1)}
      C ${(cx + rig.chestHalfW - 1 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)},
        ${(waistCx + rig.waistHalfW - 1.5).toFixed(1)} ${waistY.toFixed(1)},
        ${(hipCx + rig.hipHalfW - 3).toFixed(1)} ${(rHipY + 10).toFixed(1)}
      L ${(hipCx + rig.hipHalfW * 0.72).toFixed(1)} ${(crotchY + 8).toFixed(1)}
      C ${(hipCx + rig.hipHalfW - 8).toFixed(1)} ${(rHipY + 4).toFixed(1)},
        ${(waistCx + rig.waistHalfW - 7).toFixed(1)} ${waistY.toFixed(1)},
        ${(cx + rig.chestHalfW - 7 + px * 0.2).toFixed(1)} ${chestY.toFixed(1)} Z"
      fill="${palette.skin.dark}" opacity="0.22"/>
  `;

  // Delicate clavicles, sternal notch, and subtle neck tendon lines
  const clavicles = `
    <path d="M ${(cx - rig.shoulderHalfW * 0.55).toFixed(1)} ${(lShY + 9).toFixed(1)} Q ${(cx - 11).toFixed(1)} ${(shoulderY + 14).toFixed(1)} ${(cx - 4.5).toFixed(1)} ${(shoulderY + 11.5).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.82"/>
    <path d="M ${(cx + rig.shoulderHalfW * 0.55).toFixed(1)} ${(rShY + 9).toFixed(1)} Q ${(cx + 11).toFixed(1)} ${(shoulderY + 14).toFixed(1)} ${(cx + 4.5).toFixed(1)} ${(shoulderY + 11.5).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.82"/>
    <path d="M ${(cx - 3).toFixed(1)} ${(shoulderY + 12.2).toFixed(1)} Q ${cx.toFixed(1)} ${(shoulderY + 14.2).toFixed(1)} ${(cx + 3).toFixed(1)} ${(shoulderY + 12.2).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round" opacity="0.55"/>
    <line x1="${(cx - rig.neckHalfW * 0.48).toFixed(1)}" y1="${(rig.chinY + 11).toFixed(1)}" x2="${(cx - 3.2).toFixed(1)}" y2="${(shoulderY + 9).toFixed(1)}" stroke="${palette.skin.dark}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linecap="round" opacity="0.38"/>
    <line x1="${(cx + rig.neckHalfW * 0.48).toFixed(1)}" y1="${(rig.chinY + 11).toFixed(1)}" x2="${(cx + 3.2).toFixed(1)}" y2="${(shoulderY + 9).toFixed(1)}" stroke="${palette.skin.dark}" stroke-width="${(dw * 0.8).toFixed(2)}" stroke-linecap="round" opacity="0.38"/>
  `;

  return `
    <g data-anatomy="torso">
      <path d="${torsoPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${torsoFormShadow}
      <path d="${neckPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${neckShadow}
      ${clavicles}
    </g>
  `;
}

/**
 * 时装插画（7.5H）解剖级手部渲染入口：
 * 委托统一解剖手部几何引擎，沿小臂骨骼方向精准渲染虎口、独立拇指与四指阶梯轮廓。
 */
export function renderHandShape(
  side: 'left' | 'right',
  wrist: Point2D,
  mode: AnatomicalHandMode,
  ctx: LayerRenderContext
): string {
  const { rig, palette } = ctx;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const handScale = Math.max(0.92, Math.min(1.16, rig.armWidth / 12.2));
  return renderAnatomicalHand({
    side,
    elbow,
    wrist,
    mode,
    style: {
      grammar: 'fashion-tapered',
      skinBase: palette.skin.base,
      skinShadow: palette.skin.dark,
      stroke: palette.skinInk,
      strokeWidth: palette.strokeWidth * 0.86,
      detailStrokeWidth: palette.detailStrokeWidth * 0.92,
      scale: handScale,
      styleTag: 'editorial-fashion',
    },
  });
}

export function renderAnatomyArm(
  side: 'left' | 'right',
  ctx: LayerRenderContext,
  includeHand = true
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.skinInk;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const handMode = side === 'left' ? rig.leftHandMode : rig.rightHandMode;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const isBent =
    handMode === 'crossed' ||
    handMode === 'hip' ||
    handMode === 'grip' ||
    handMode === 'touchHair' ||
    handMode === 'touchNeck' ||
    handMode === 'openShow';
  const innerDir = side === 'left' ? 1 : -1;
  const elbowCrease = isBent
    ? `<path d="M ${(elbow.x + innerDir * 1.2).toFixed(1)} ${(elbow.y - 3.6).toFixed(1)} Q ${(elbow.x + innerDir * 4.8).toFixed(1)} ${(elbow.y - 1.2).toFixed(1)} ${(elbow.x + innerDir * 6.5).toFixed(1)} ${(elbow.y - 4.2).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="${dw}" stroke-linecap="round" opacity="0.72"/>`
    : '';

  // 前侧手臂在组合器中会将手部分离至 handLeftFront / handRightFront 平面，避免被长袖口遮挡
  const handRenderMode = handMode === 'grip' ? 'grip-back' : handMode;
  const handMarkup = includeHand ? renderHandShape(side, wrist, handRenderMode, ctx) : '';

  if (isFront) {
    // 若着有袖上衣或外套，裸臂起点退入袖管内部 20% 并关闭肩帽，彻底杜绝肩部裸肤透出无袖比甲肩带或衣袖上缘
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
      rig.armWidth * (sleeved ? 0.46 : 0.56),
      rig.armWidth * 0.49,
      rig.armWidth * 0.34,
      {
        capStart: !sleeved,
        capEnd: false,
        upperBulge: 0.08,
        lowerBulge: 0.08,
        side,
        torsoCenterX: rig.cx,
        alignOuterStartTo:
          alignWeight > 0 ? { x: shoulder.x + dir * 0.6, y: shoulder.y + 1.5 } : undefined,
        alignWeight,
        underarmRetract: 0.16,
      }
    );

    return `
      <g data-anatomy="arm-${side}">
        ${renderSeamlessFrontLimb({
          fillPath: armPaths.fillPath,
          openStrokePath: armPaths.openStrokePath,
          fill: palette.skin.base,
          ink,
          strokeWidth: sw,
          interiorMarkup: elbowCrease,
          foregroundMarkup: handMarkup,
        })}
      </g>
    `;
  }

  // 背侧裸臂起点向袖窿中心内移，避免圆肩盖弧线突兀越过肩线
  const startPt: Point2D = {
    x: shoulder.x + (elbow.x - shoulder.x) * 0.06,
    y: shoulder.y + (elbow.y - shoulder.y) * 0.06 + 2.0,
  };

  const armPath = buildSegmentedLimbPath(
    startPt,
    elbow,
    wrist,
    rig.armWidth * 0.56,
    rig.armWidth * 0.49,
    rig.armWidth * 0.34,
    {
      capStart: true,
      capEnd: false,
      upperBulge: 0.08,
      lowerBulge: 0.08,
    }
  );

  return `
    <g data-anatomy="arm-${side}">
      <path d="${armPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${elbowCrease}
      ${handMarkup}
    </g>
  `;
}

export function renderProportionGuides(ctx: LayerRenderContext): string {
  const { rig } = ctx;
  const headUnit = rig.chinY - rig.headTopY; // 76px
  const lines: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const y = rig.headTopY + i * headUnit;
    if (y > 654) break;
    lines.push(
      `<line x1="16" y1="${y.toFixed(1)}" x2="304" y2="${y.toFixed(1)}" stroke="#C84B31" stroke-width="0.7" stroke-dasharray="3 3" opacity="0.48"/>`,
      `<text x="18" y="${(y - 3).toFixed(1)}" font-size="8.5" font-family="monospace" fill="#C84B31" opacity="0.75">${i}H</text>`
    );
  }
  const joints: Point2D[] = [
    rig.leftShoulder,
    rig.rightShoulder,
    rig.leftElbow,
    rig.rightElbow,
    rig.leftWrist,
    rig.rightWrist,
    rig.leftHipJoint,
    rig.rightHipJoint,
    rig.leftKnee,
    rig.rightKnee,
    rig.leftAnkle,
    rig.rightAnkle,
  ];
  const dots = joints
    .map(
      (pt) =>
        `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="2.8" fill="#FAF8F4" stroke="#C84B31" stroke-width="1.2"/>`
    )
    .join('');

  return `
    <g data-anatomy="guides" pointer-events="none">
      <line x1="${rig.cx}" y1="24" x2="${rig.cx}" y2="656" stroke="#C84B31" stroke-width="0.75" stroke-dasharray="4 3" opacity="0.5"/>
      ${lines.join('')}
      ${dots}
    </g>
  `;
}

export const SILHOUETTE_PARTS: Array<PartDefinition & { id: BodySilhouetteId }> = [
  {
    id: 'feminine',
    category: 'silhouette',
    label: { en: 'Slender Curve', zh: '修长柔美' },
    slices: [],
  },
  {
    id: 'balanced',
    category: 'silhouette',
    label: { en: 'Balanced Natural', zh: '自然标准' },
    slices: [],
  },
  {
    id: 'athletic',
    category: 'silhouette',
    label: { en: 'Broad Athletic', zh: '挺拔宽肩' },
    slices: [],
  },
];

export const POSE_PARTS: Array<PartDefinition & { id: BodyPoseId }> = [
  {
    id: 'atEase',
    category: 'pose',
    label: { en: 'At Ease', zh: '自然站姿' },
    slices: [],
  },
  {
    id: 'hairTouchHip',
    category: 'pose',
    label: { en: 'Hair-Touch & Hip', zh: '撩发叉腰' },
    slices: [],
  },
  {
    id: 'neckTouchThigh',
    category: 'pose',
    label: { en: 'Neck-Touch & Thigh', zh: '扶颈搭腿' },
    slices: [],
  },
  {
    id: 'symmetricalStand',
    category: 'pose',
    label: { en: 'Editorial A-Frame', zh: '舒展正立' },
    slices: [],
  },
  {
    id: 'hairTouchKick',
    category: 'pose',
    label: { en: 'Hair-Touch & Kick', zh: '抚发勾腿' },
    slices: [],
  },
  {
    id: 'handOnHip',
    category: 'pose',
    label: { en: 'Hand on Hip', zh: '叉腰自信' },
    slices: [],
  },
  {
    id: 'handInPocket',
    category: 'pose',
    label: { en: 'Hand in Pocket', zh: '单手插兜' },
    slices: [],
  },
  {
    id: 'crossedArms',
    category: 'pose',
    label: { en: 'Crossed Arms', zh: '从容抱臂' },
    slices: [],
  },
  {
    id: 'stride',
    category: 'pose',
    label: { en: 'Walking Stride', zh: '轻快步态' },
    slices: [],
  },
  {
    id: 'presentProp',
    category: 'pose',
    label: { en: 'Holding Gesture', zh: '优雅持物' },
    slices: [],
  },
];
