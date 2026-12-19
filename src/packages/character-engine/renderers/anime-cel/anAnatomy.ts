import { buildSegmentedLimbPaths } from '../../core/rig';
import { renderModelBareFoot, resolveFootShadowAnchor } from '../../geometry/footGeometry';
import {
  computeArmElevation,
  renderSeamlessFrontLimb,
  resolveFrontBareArmStart,
  solveDynamicShoulderSide,
} from '../../geometry/garmentFusion';
import { renderAnatomicalHand, type AnatomicalHandMode } from '../../geometry/handGeometry';
import { buildAnatomicalLegPath, buildSegmentedLimbPath, type AnimeCelRig } from './anRig';
import type { AnimeCelPalette } from './anColorizer';
import type { EyeGazeOffset, FigureCharacter, HandGripMode, Point2D } from '../../types';

export interface AnimeRenderContext {
  character: FigureCharacter;
  rig: AnimeCelRig;
  palette: AnimeCelPalette;
  gaze: EyeGazeOffset;
  clipPrefix: string;
}

export function renderAnGroundShadow(ctx: AnimeRenderContext): string {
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
      ? Math.max(...visibleShadows.map((s) => s.cy)) + 1.0
      : rig.soleY + 4.2;
  return `<g>
    <ellipse cx="${ambientCx.toFixed(1)}" cy="${ambientCy.toFixed(1)}" rx="58" ry="8.5" fill="#2A2238" opacity="0.10"/>
    ${leftShadow.visible ? `<ellipse cx="${leftShadow.cx.toFixed(1)}" cy="${leftShadow.cy.toFixed(1)}" rx="${leftShadow.rx.toFixed(1)}" ry="${leftShadow.ry.toFixed(1)}" fill="#2A2238" opacity="0.11"/>` : ''}
    ${rightShadow.visible ? `<ellipse cx="${rightShadow.cx.toFixed(1)}" cy="${rightShadow.cy.toFixed(1)}" rx="${rightShadow.rx.toFixed(1)}" ry="${rightShadow.ry.toFixed(1)}" fill="#2A2238" opacity="0.11"/>` : ''}
  </g>`;
}

export function renderAnLegs(ctx: AnimeRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;

  const leftLegPath = buildAnatomicalLegPath(
    'left',
    rig.leftHipJoint,
    rig.leftKnee,
    rig.leftAnkle,
    rig.thighHalfW,
    rig.calfHalfW * 1.08,
    rig.calfHalfW * 0.62
  );
  const rightLegPath = buildAnatomicalLegPath(
    'right',
    rig.rightHipJoint,
    rig.rightKnee,
    rig.rightAnkle,
    rig.thighHalfW,
    rig.calfHalfW * 1.08,
    rig.calfHalfW * 0.62
  );

  // 二次元立绘裸足承托：随姿态动态切换 3/4 外旋角度或勾腿绷脚尖，浅口玛丽珍与平底鞋零断层
  const leftFoot = renderModelBareFoot({
    ankle: rig.leftAnkle,
    rig,
    perspective: rig.leftFootMode,
    skinBase: palette.skin.base,
    skinShadow: palette.skinCelShadow,
    stroke: palette.skinLineInk,
    strokeWidth: sw,
    detailStrokeWidth: palette.detailStrokeWidth,
  });
  const rightFoot = renderModelBareFoot({
    ankle: rig.rightAnkle,
    rig,
    perspective: rig.rightFootMode,
    skinBase: palette.skin.base,
    skinShadow: palette.skinCelShadow,
    stroke: palette.skinLineInk,
    strokeWidth: sw,
    detailStrokeWidth: palette.detailStrokeWidth,
  });

  // Subtle cel shadow along inner legs and delicate rosy knee-cap blush (signature anime fashion look)
  return `<g>
    <path d="${leftLegPath}" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${rightLegPath}" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${leftFoot}
    ${rightFoot}
    <path d="M${(rig.leftHipJoint.x + rig.thighHalfW * 0.48).toFixed(1)},${(rig.crotchY + 8).toFixed(1)} Q${(rig.leftKnee.x + rig.calfHalfW * 0.45).toFixed(1)},${(rig.leftKnee.y - 20).toFixed(1)} ${(rig.leftAnkle.x + rig.calfHalfW * 0.4).toFixed(1)},${(rig.leftAnkle.y - 12).toFixed(1)} L${(rig.leftAnkle.x + rig.calfHalfW * 0.72).toFixed(1)},${(rig.leftAnkle.y - 12).toFixed(1)} Q${(rig.leftKnee.x + rig.calfHalfW * 0.85).toFixed(1)},${(rig.leftKnee.y - 18).toFixed(1)} ${(rig.leftHipJoint.x + rig.thighHalfW * 0.92).toFixed(1)},${(rig.crotchY + 6).toFixed(1)} Z" fill="${palette.skinCelShadow}" opacity="0.42"/>
    <path d="M${(rig.rightHipJoint.x - rig.thighHalfW * 0.86).toFixed(1)},${(rig.crotchY + 8).toFixed(1)} Q${(rig.rightKnee.x - rig.calfHalfW * 0.78).toFixed(1)},${(rig.rightKnee.y - 18).toFixed(1)} ${(rig.rightAnkle.x - rig.calfHalfW * 0.65).toFixed(1)},${(rig.rightAnkle.y - 12).toFixed(1)} L${(rig.rightAnkle.x - rig.calfHalfW * 0.34).toFixed(1)},${(rig.rightAnkle.y - 12).toFixed(1)} Q${(rig.rightKnee.x - rig.calfHalfW * 0.42).toFixed(1)},${(rig.rightKnee.y - 20).toFixed(1)} ${(rig.rightHipJoint.x - rig.thighHalfW * 0.45).toFixed(1)},${(rig.crotchY + 8).toFixed(1)} Z" fill="${palette.skinCelShadow}" opacity="0.44"/>
    <ellipse cx="${rig.leftKnee.x.toFixed(1)}" cy="${(rig.leftKnee.y + 1).toFixed(1)}" rx="7.2" ry="6.2" fill="${palette.blushTone}" opacity="0.32"/>
    <ellipse cx="${rig.rightKnee.x.toFixed(1)}" cy="${(rig.rightKnee.y + 1).toFixed(1)}" rx="7.2" ry="6.2" fill="${palette.blushTone}" opacity="0.32"/>
    <path d="M${(rig.leftKnee.x - 3.2).toFixed(1)},${(rig.leftKnee.y - 3.5).toFixed(1)} Q${(rig.leftKnee.x - 1).toFixed(1)},${(rig.leftKnee.y + 2).toFixed(1)} ${(rig.leftKnee.x - 2.6).toFixed(1)},${(rig.leftKnee.y + 6.5).toFixed(1)}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.95" stroke-linecap="round" opacity="0.58"/>
    <path d="M${(rig.rightKnee.x + 3.2).toFixed(1)},${(rig.rightKnee.y - 3.5).toFixed(1)} Q${(rig.rightKnee.x + 1).toFixed(1)},${(rig.rightKnee.y + 2).toFixed(1)} ${(rig.rightKnee.x + 2.6).toFixed(1)},${(rig.rightKnee.y + 6.5).toFixed(1)}" fill="none" stroke="${palette.skinLineInk}" stroke-width="0.95" stroke-linecap="round" opacity="0.58"/>
    <ellipse cx="${(rig.leftKnee.x - 1.5).toFixed(1)}" cy="${(rig.leftKnee.y - 2).toFixed(1)}" rx="2.1" ry="3.2" fill="#FFFFFF" opacity="0.34"/>
    <ellipse cx="${(rig.rightKnee.x - 1.5).toFixed(1)}" cy="${(rig.rightKnee.y - 2).toFixed(1)}" rx="2.1" ry="3.2" fill="#FFFFFF" opacity="0.34"/>
  </g>`;
}

export function renderAnTorsoAndNeck(ctx: AnimeRenderContext): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const cx = rig.cx;
  const pShift = rig.pelvisShiftX;
  const neckW = rig.neckHalfW;

  const leftEl = computeArmElevation(rig.leftShoulder, rig.leftElbow, 'left');
  const rightEl = computeArmElevation(rig.rightShoulder, rig.rightElbow, 'right');
  const leftSide = solveDynamicShoulderSide({
    side: 'left',
    neckEdge: { x: cx - neckW - 2, y: rig.neckBaseY },
    shoulder: rig.leftShoulder,
    baseShoulderY: rig.leftShoulder.y - 3,
    chestEdgeX: rig.leftShoulder.x + 3,
    chestY: rig.chestY,
    elevation: leftEl,
    baseArmpitDrop: 12.5,
  });
  const rightSide = solveDynamicShoulderSide({
    side: 'right',
    neckEdge: { x: cx + neckW + 2, y: rig.neckBaseY },
    shoulder: rig.rightShoulder,
    baseShoulderY: rig.rightShoulder.y - 3,
    chestEdgeX: rig.rightShoulder.x - 3,
    chestY: rig.chestY,
    elevation: rightEl,
    baseArmpitDrop: 12.5,
  });

  const torsoPath = `M${(cx - neckW).toFixed(1)},${(rig.chinY - 8).toFixed(1)}
    L${(cx - neckW).toFixed(1)},${rig.neckBaseY}
    C${leftSide.trapeziusCtrl.x.toFixed(1)},${leftSide.trapeziusCtrl.y.toFixed(1)} ${leftSide.shoulderTop.x.toFixed(1)},${leftSide.shoulderTop.y.toFixed(1)} ${leftSide.armpitPivot.x.toFixed(1)},${leftSide.armpitPivot.y.toFixed(1)}
    C${leftSide.chestJoinCtrl.x.toFixed(1)},${rig.chestY} ${(cx + pShift - rig.waistHalfW - 2).toFixed(1)},${(rig.waistY - 12).toFixed(1)} ${(cx + pShift - rig.waistHalfW).toFixed(1)},${rig.waistY}
    C${(cx + pShift - rig.hipHalfW + 1).toFixed(1)},${(rig.hipY - 14).toFixed(1)} ${(cx + pShift - rig.hipHalfW).toFixed(1)},${(rig.hipY + 8).toFixed(1)} ${(cx + pShift - rig.hipHalfW + 6).toFixed(1)},${(rig.crotchY + 4).toFixed(1)}
    Q${(cx + pShift).toFixed(1)},${(rig.crotchY + 11).toFixed(1)} ${(cx + pShift + rig.hipHalfW - 6).toFixed(1)},${(rig.crotchY + 4).toFixed(1)}
    C${(cx + pShift + rig.hipHalfW).toFixed(1)},${(rig.hipY + 8).toFixed(1)} ${(cx + pShift + rig.hipHalfW - 1).toFixed(1)},${(rig.hipY - 14).toFixed(1)} ${(cx + pShift + rig.waistHalfW).toFixed(1)},${rig.waistY}
    C${(cx + pShift + rig.waistHalfW + 2).toFixed(1)},${(rig.waistY - 12).toFixed(1)} ${rightSide.chestJoinCtrl.x.toFixed(1)},${rig.chestY} ${rightSide.armpitPivot.x.toFixed(1)},${rightSide.armpitPivot.y.toFixed(1)}
    C${rightSide.shoulderTop.x.toFixed(1)},${rightSide.shoulderTop.y.toFixed(1)} ${rightSide.trapeziusCtrl.x.toFixed(1)},${rightSide.trapeziusCtrl.y.toFixed(1)} ${(cx + neckW).toFixed(1)},${rig.neckBaseY}
    L${(cx + neckW).toFixed(1)},${(rig.chinY - 8).toFixed(1)} Z`;

  // Signature anime triangular chin-cast cel shadow on neck + crisp collarbone lines
  const chinShadow = `M${(cx - neckW + 0.5).toFixed(1)},${(rig.chinY - 2).toFixed(1)}
    Q${cx.toFixed(1)},${(rig.chinY + 18).toFixed(1)} ${(cx + neckW - 0.5).toFixed(1)},${(rig.chinY - 2).toFixed(1)}
    L${(cx + neckW - 0.5).toFixed(1)},${(rig.chinY + 8).toFixed(1)}
    L${cx.toFixed(1)},${(rig.neckBaseY + 3).toFixed(1)}
    L${(cx - neckW + 0.5).toFixed(1)},${(rig.chinY + 8).toFixed(1)} Z`;

  return `<g>
    <path d="${torsoPath}" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${chinShadow}" fill="${palette.skinCelShadow}" opacity="0.88"/>
    <path d="M${(cx - 19).toFixed(1)},${(rig.shoulderY + 5).toFixed(1)} Q${(cx - 8).toFixed(1)},${(rig.shoulderY + 9.5).toFixed(1)} ${(cx - 2.8).toFixed(1)},${(rig.shoulderY + 10.5).toFixed(1)}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.0" stroke-linecap="round" opacity="0.72"/>
    <path d="M${(cx + 19).toFixed(1)},${(rig.shoulderY + 5).toFixed(1)} Q${(cx + 8).toFixed(1)},${(rig.shoulderY + 9.5).toFixed(1)} ${(cx + 2.8).toFixed(1)},${(rig.shoulderY + 10.5).toFixed(1)}" fill="none" stroke="${palette.skinLineInk}" stroke-width="1.0" stroke-linecap="round" opacity="0.72"/>
    <ellipse cx="${cx.toFixed(1)}" cy="${(rig.shoulderY + 12.5).toFixed(1)}" rx="3.2" ry="1.6" fill="${palette.skinCelShadow}" opacity="0.45"/>
  </g>`;
}

/**
 * 二次元赛璐璐立绘（6.5H）解剖级手部渲染入口：
 * 采用纤细手指比例 + 暖棕肌理线 + 指尖微红赛璐璐润色。
 */
export function renderAnHand(
  side: 'left' | 'right',
  wrist: Point2D,
  mode: HandGripMode | 'grip-front',
  ctx: AnimeRenderContext
): string {
  const { rig, palette } = ctx;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const resolvedMode: AnatomicalHandMode = mode === 'grip' ? 'grip-back' : mode;
  const handScale = Math.max(0.86, Math.min(1.08, rig.armWidth / 11.2));
  return renderAnatomicalHand({
    side,
    elbow,
    wrist,
    mode: resolvedMode,
    style: {
      grammar: 'anime-dainty',
      skinBase: palette.skin.base,
      skinShadow: palette.skinCelShadow,
      stroke: palette.skinLineInk,
      strokeWidth: palette.detailStrokeWidth + 0.16,
      detailStrokeWidth: 0.72,
      blushFill: palette.blushTone,
      scale: handScale,
      styleTag: 'anime-cel',
    },
  });
}

export function renderAnArm(
  side: 'left' | 'right',
  ctx: AnimeRenderContext,
  includeHand = true
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const handMode = side === 'left' ? rig.leftHandMode : rig.rightHandMode;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const elbowBlush = `<ellipse cx="${elbow.x.toFixed(1)}" cy="${elbow.y.toFixed(1)}" rx="4.2" ry="4.2" fill="${palette.blushTone}" opacity="0.26"/>`;
  const handMarkup = includeHand ? renderAnHand(side, wrist, handMode, ctx) : '';

  if (isFront) {
    // 若着有袖上衣或外套，前景裸臂退入袖管 20% 并关闭肩帽，杜绝肩部裸肤透出比甲肩带或衣袖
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
      rig.armWidth * (sleeved ? 0.42 : 0.50),
      rig.armWidth * 0.42,
      rig.armWidth * 0.31,
      {
        capStart: !sleeved,
        capEnd: false,
        upperBulge: 0.08,
        lowerBulge: 0.06,
        side,
        torsoCenterX: rig.cx,
        alignOuterStartTo:
          alignWeight > 0 ? { x: shoulder.x + dir * 0.5, y: shoulder.y - 1.5 } : undefined,
        alignWeight,
        underarmRetract: 0.16,
      }
    );

    return `<g>
      ${renderSeamlessFrontLimb({
        fillPath: armPaths.fillPath,
        openStrokePath: armPaths.openStrokePath,
        fill: palette.skin.base,
        ink: palette.skinLineInk,
        strokeWidth: sw,
        interiorMarkup: elbowBlush,
        foregroundMarkup: handMarkup,
      })}
    </g>`;
  }

  const startPt: Point2D = {
    x: shoulder.x + (elbow.x - shoulder.x) * 0.06,
    y: shoulder.y + (elbow.y - shoulder.y) * 0.06 + 1.8,
  };

  const armPath = buildSegmentedLimbPath(
    startPt,
    elbow,
    wrist,
    rig.armWidth * 0.50,
    rig.armWidth * 0.42,
    rig.armWidth * 0.31
  );

  return `<g>
    <path d="${armPath}" fill="${palette.skin.base}" stroke="${palette.skinLineInk}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${elbowBlush}
    ${handMarkup}
  </g>`;
}

export function renderAnGuides(ctx: AnimeRenderContext): string {
  const { rig } = ctx;
  const headUnit = rig.chinY - rig.headTopY;
  const lines: string[] = [];
  for (let i = 0; i <= 7; i += 1) {
    const y = rig.headTopY + headUnit * i;
    if (y > 650) break;
    lines.push(
      `<line x1="18" y1="${y.toFixed(1)}" x2="302" y2="${y.toFixed(1)}" stroke="#5865F2" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.34"/>`,
      `<text x="20" y="${(y - 3).toFixed(1)}" font-family="monospace" font-size="8" fill="#5865F2" opacity="0.68">${i}H</text>`
    );
  }
  return `<g pointer-events="none">${lines.join('')}<line x1="${rig.cx}" y1="24" x2="${rig.cx}" y2="650" stroke="#5865F2" stroke-width="0.7" stroke-dasharray="2 4" opacity="0.28"/></g>`;
}
