import {
  clampSkirtHemFlare,
  renderProfile3QLegSock,
  resolveBootShaftTopY,
  resolveFootSoleY,
} from '../../geometry/footGeometry';
import {
  buildFusedTorsoGarmentPath,
  buildTailoredSleevePaths,
  computeArmElevation,
  computeSleeveCuffPoint,
  solveOpenPanelShoulderSide,
} from '../../geometry/garmentFusion';
import {
  hasSleevedOuterwear,
  isSleevelessVestOuterwear,
  shouldKeepInnerSleeveBehindVest,
} from '../../core/capabilities';
import type { HmRenderContext } from './hmAnatomy';
import type { Point2D } from '../../types';

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/**
 * Full-Body Humaaans ("Flat Modern") No-Stroke Geometric Wardrobe Renderer:
 *  - Zero black outer contours: crisp depth comes purely from clean flat color blocking
 *    and directional value separation (.dark on back/crossed limbs & inner folds vs .base on front).
 *  - Covers all global modern tops, outerwear, bottoms, and New-Chinese / Ming Hanfu silhouettes.
 */
export function renderHmInnerTopSleeve(side: 'left' | 'right', ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.innerTop;
  // 穿着有袖外套时自动收纳内搭袖片
  if (id === 'knitTank' || id === 'pipaVestTop' || hasSleevedOuterwear(character.parts.outerwear)) {
    return '';
  }

  const isBackArm =
    (side === 'left' && !rig.leftArmFront) || (side === 'right' && !rig.rightArmFront);
  const isFront = !isBackArm;
  const isUnderVest = isSleevelessVestOuterwear(character.parts.outerwear);
  const keepBehindVest = shouldKeepInnerSleeveBehindVest(id, character.parts.outerwear);
  const effectiveIsFront = isFront && !keepBehindVest;
  const fill = isBackArm ? palette.topPrimary.dark : palette.topPrimary.base;
  const accent = isBackArm ? palette.topSecondary.dark : palette.topSecondary.base;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isShort = id === 'crewTee' || id === 'poloKnit' || id === 'qipaoStandTop';
  const isWideSleeve = id === 'songCrossCollarTop' || id === 'mingAoShirt';
  const isPuffed = id === 'victorianLaceBlouse' && !isUnderVest;

  const wShoulder = rig.armWidth * (isWideSleeve ? 0.96 : isPuffed ? 0.94 : 0.84) * (isUnderVest ? 0.9 : 1);
  const wElbow = rig.armWidth * (isWideSleeve ? 1.04 : 0.74);
  const wWrist = rig.armWidth * (isWideSleeve ? 1.24 : 0.56);

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderTopTarget = {
    x: shoulder.x + dir * 0.4 - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 2 - rig.shoulderTiltY * (side === 'left' ? 0.5 : -0.5) + 1.5 - elev.liftRatio * 3.8,
  };

  const sleevePath = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length: isShort ? 'short' : 'long',
    rShoulder: wShoulder,
    rElbow: wElbow,
    rWrist: wWrist,
    isPuffed,
    isFront: effectiveIsFront,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
    underVest: isUnderVest,
  }).fillPath;

  if (isShort) {
    return `
      <g data-hm="inner-sleeve-short-${side}">
        <path d="${sleevePath}" fill="${fill}"/>
      </g>
    `;
  }

  let extra = '';
  if (id === 'bretonStriped') {
    const clipId = `${ctx.clipPrefix}-hm-breton-${side}`;
    const stripeLines: string[] = [];
    // 袖身与衣身统一以 `rig.shoulderY + 10` 为起点、步进 15，彻底消除条纹错位
    for (let y = rig.shoulderY + 10; y <= Math.max(shoulder.y, elbow.y, wrist.y) + 20; y += 15) {
      stripeLines.push(
        `<rect x="${(Math.min(shoulder.x, elbow.x, wrist.x) - 30).toFixed(1)}" y="${y.toFixed(1)}" width="120" height="6" fill="${accent}"/>`
      );
    }
    extra = `
      <defs><clipPath id="${clipId}"><path d="${sleevePath}"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${stripeLines.join('')}</g>
    `;
  } else if (isWideSleeve) {
    const cuffTarget = computeSleeveCuffPoint(shoulder, elbow, wrist, 'long');
    const cuffRim = lerpPoint(elbow, cuffTarget, 0.94);
    const dx = wrist.x - elbow.x;
    const dy = wrist.y - elbow.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * wWrist;
    const ny = (dx / len) * wWrist;
    extra = `
      <line x1="${(cuffRim.x - nx * 0.88).toFixed(1)}" y1="${(cuffRim.y - ny * 0.88).toFixed(1)}" x2="${(cuffRim.x + nx * 0.88).toFixed(1)}" y2="${(cuffRim.y + ny * 0.88).toFixed(1)}" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  return `
    <g data-hm="inner-sleeve-${side}">
      <path d="${sleevePath}" fill="${fill}"/>
      ${extra}
    </g>
  `;
}

export function renderHmInnerTopBody(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.innerTop;
  const fill = palette.topPrimary.base;
  const shade = palette.topPrimary.dark;
  const accent = palette.topSecondary.base;
  const {
    cx,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    pelvisShiftX: px,
    shoulderTiltY: sTilt,
  } = rig;

  const isLongHem =
    id === 'mingAoShirt' ||
    id === 'songCrossCollarTop' ||
    id === 'mandarinCollarTop' ||
    id === 'qipaoStandTop' ||
    id === 'zhongshanShirt';
  const hemY = isLongHem ? hipY + 26 : hipY + 2;
  const lShY = shoulderY + 3 - sTilt * 0.5;
  const rShY = shoulderY + 3 + sTilt * 0.5;
  const waistCx = cx + px * 0.55;
  const hemLeftX = waistCx - rig.hipHalfW - 3;
  const hemRightX = waistCx + rig.hipHalfW + 1;
  const isTank = id === 'knitTank' || id === 'pipaVestTop';

  const bodyPath = isTank
    ? `
      M ${(cx - 19).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      L ${(cx - 28).toFixed(1)} ${(lShY + 6).toFixed(1)}
      C ${(cx - 32).toFixed(1)} ${(chestY - 2).toFixed(1)}, ${(hemLeftX + 2).toFixed(1)} ${(waistY + 6).toFixed(1)}, ${hemLeftX.toFixed(1)} ${hemY.toFixed(1)}
      Q ${waistCx.toFixed(1)} ${(hemY + 7).toFixed(1)} ${hemRightX.toFixed(1)} ${hemY.toFixed(1)}
      C ${(hemRightX - 2).toFixed(1)} ${(waistY + 6).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(chestY - 2).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(rShY + 6).toFixed(1)}
      L ${(cx + 18).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 28).toFixed(1)} ${(cx - 19).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      Z
    `
    : buildFusedTorsoGarmentPath({
        cx,
        neckBaseY,
        shoulderY: shoulderY + 1,
        chestY,
        waistY,
        hipY,
        neckHalfW: rig.neckHalfW,
        chestHalfW: rig.chestHalfW,
        waistHalfW: rig.waistHalfW,
        hipHalfW: rig.hipHalfW,
        pelvisShiftX: px,
        shoulderTiltY: sTilt,
        hipTiltY: rig.hipTiltY,
        leftShoulder: rig.leftShoulder,
        rightShoulder: rig.rightShoulder,
        leftElbow: rig.leftElbow,
        rightElbow: rig.rightElbow,
        leftArmFront: rig.leftArmFront,
        rightArmFront: rig.rightArmFront,
        hemOffset: isLongHem ? 26 : 2,
        flare: 3,
        shoulderOutset: 0.5,
        armpitDrop: 16,
      }).path;

  let details = '';
  if (id === 'bretonStriped') {
    const clipId = `${ctx.clipPrefix}-hm-breton-body`;
    const stripes: string[] = [];
    for (let y = shoulderY + 10; y < hemY + 6; y += 15) {
      stripes.push(
        `<rect x="${(hemLeftX - 16).toFixed(1)}" y="${y.toFixed(1)}" width="${(hemRightX - hemLeftX + 36).toFixed(1)}" height="6" fill="${accent}"/>`
      );
    }
    details = `
      <defs><clipPath id="${clipId}"><path d="${bodyPath}"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${stripes.join('')}</g>
    `;
  } else if (id === 'ribbedTurtleneck') {
    details = `
      <path d="M ${(cx - rig.neckHalfW - 3).toFixed(1)} ${(neckBaseY - 11).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(neckBaseY - 5).toFixed(1)} ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY - 11).toFixed(1)}
        L ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 10).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 17).toFixed(1)} ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} Z"
        fill="${shade}"/>
    `;
  } else if (id === 'buttonShirt' || id === 'zhongshanShirt' || id === 'poloKnit') {
    details = `
      <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx - 9).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} L ${(cx + 2).toFixed(1)} ${(neckBaseY + 13).toFixed(1)} L ${(cx + 13).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} L ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} Z" fill="${accent}"/>
      <rect x="${(cx + 0.5).toFixed(1)}" y="${(neckBaseY + 14).toFixed(1)}" width="3" height="${(hemY - neckBaseY - 18).toFixed(1)}" rx="1.5" fill="${shade}" opacity="0.5"/>
    `;
  } else if (id === 'relaxedHoodie') {
    details = `
      <path d="M ${(cx - 25).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 32).toFixed(1)} ${(cx + 25).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 20).toFixed(1)} ${(neckBaseY - 3).toFixed(1)} ${(cx + 11).toFixed(1)} ${(neckBaseY - 1).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} ${(cx - 12).toFixed(1)} ${(neckBaseY - 1).toFixed(1)} Q ${(cx - 22).toFixed(1)} ${(neckBaseY - 3).toFixed(1)} ${(cx - 25).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Z" fill="${shade}"/>
      <rect x="${(cx - 20).toFixed(1)}" y="${(waistY + 10).toFixed(1)}" width="40" height="24" rx="6" fill="${shade}" opacity="0.65"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(neckBaseY + 22).toFixed(1)}" x2="${(cx - 7).toFixed(1)}" y2="${(chestY + 20).toFixed(1)}" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="${(cx + 9).toFixed(1)}" y1="${(neckBaseY + 22).toFixed(1)}" x2="${(cx + 11).toFixed(1)}" y2="${(chestY + 18).toFixed(1)}" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  } else if (id === 'mandarinCollarTop' || id === 'qipaoStandTop') {
    details = `
      <rect x="${(cx - rig.neckHalfW - 1.5).toFixed(1)}" y="${(neckBaseY - 3).toFixed(1)}" width="${(rig.neckHalfW * 2 + 3).toFixed(1)}" height="11" rx="3" fill="${shade}"/>
      <path d="M ${(cx + 2).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 20).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} ${(cx + 22).toFixed(1)} ${(chestY + 16).toFixed(1)} L ${(cx + 21).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${(cx + 13).toFixed(1)}" y1="${(neckBaseY + 21).toFixed(1)}" x2="${(cx + 23).toFixed(1)}" y2="${(neckBaseY + 21).toFixed(1)}" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
      <line x1="${(cx + 16).toFixed(1)}" y1="${(neckBaseY + 41).toFixed(1)}" x2="${(cx + 26).toFixed(1)}" y2="${(neckBaseY + 41).toFixed(1)}" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    `;
  } else if (id === 'songCrossCollarTop' || id === 'mingAoShirt') {
    details = `
      <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx + 22).toFixed(1)} ${(chestY + 22).toFixed(1)} L ${(cx + 22).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${accent}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx + 6).toFixed(1)} ${(chestY + 4).toFixed(1)}" fill="none" stroke="${shade}" stroke-width="5" stroke-linecap="round"/>
    `;
  } else {
    details = `
      <rect x="${(cx - 18).toFixed(1)}" y="${(chestY - 12).toFixed(1)}" width="36" height="10" rx="5" fill="${accent}" opacity="0.88"/>
    `;
  }

  return `
    <g data-hm="inner-top-body">
      <path d="${bodyPath}" fill="${fill}"/>
      ${details}
    </g>
  `;
}

export function renderHmOuterwearBack(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.outerwear;
  if (id === 'none') return '';

  const isLong =
    id === 'longTrench' ||
    id === 'capeCoat' ||
    id === 'songBeizi' ||
    id === 'mingPifeng' ||
    id === 'tweedHerringboneCoat';
  if (!isLong) return '';

  const fill = palette.outerPrimary.dark;
  const { cx, hipY, kneeY, pelvisShiftX: px } = rig;
  const hemY = id === 'mingPifeng' || id === 'songBeizi' ? kneeY + 54 : kneeY + 22;
  const hipCx = cx + px;

  return `
    <g data-hm="outer-back">
      <path d="M ${(hipCx - rig.hipHalfW - 14).toFixed(1)} ${(hipY - 8).toFixed(1)}
        L ${(hipCx - rig.hipHalfW - 21).toFixed(1)} ${hemY.toFixed(1)}
        Q ${hipCx.toFixed(1)} ${(hemY + 10).toFixed(1)} ${(hipCx + rig.hipHalfW + 19).toFixed(1)} ${hemY.toFixed(1)}
        L ${(hipCx + rig.hipHalfW + 12).toFixed(1)} ${(hipY - 8).toFixed(1)} Z"
        fill="${fill}"/>
    </g>
  `;
}

export function renderHmOuterwearSleeve(side: 'left' | 'right', ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.outerwear;
  if (id === 'none' || id === 'chineseBijiVest' || id === 'mingBijiaLong') return '';

  const isBackArm =
    (side === 'left' && !rig.leftArmFront) || (side === 'right' && !rig.rightArmFront);
  const fill = isBackArm ? palette.outerPrimary.dark : palette.outerPrimary.base;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isWide = id === 'mingPifeng' || id === 'songBeizi' || id === 'capeCoat';

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderTopTarget = {
    x: shoulder.x + dir * 3.5 - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 1 - rig.shoulderTiltY * (side === 'left' ? 0.5 : -0.5) + 1.5 - elev.liftRatio * 3.8,
  };

  const sleevePath = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length: 'long',
    rShoulder: rig.armWidth * (isWide ? 1.1 : 0.96),
    rElbow: rig.armWidth * (isWide ? 1.16 : 0.88),
    rWrist: rig.armWidth * (isWide ? 1.28 : 0.7),
    isFront: !isBackArm,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
  }).fillPath;

  return `
    <g data-hm="outer-sleeve-${side}">
      <path d="${sleevePath}" fill="${fill}"/>
    </g>
  `;
}

export function renderHmOuterwearFront(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.outerwear;
  if (id === 'none') return '';

  const fill = palette.outerPrimary.base;
  const lapelShade = palette.outerPrimary.dark;
  const trim = palette.outerSecondary.base;
  const {
    cx,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    kneeY,
    pelvisShiftX: px,
    shoulderTiltY: sTilt,
  } = rig;

  const isLong =
    id === 'longTrench' ||
    id === 'capeCoat' ||
    id === 'songBeizi' ||
    id === 'mingPifeng' ||
    id === 'tweedHerringboneCoat' ||
    id === 'mingBijiaLong';
  const hemY =
    id === 'mingPifeng' || id === 'songBeizi' || id === 'mingBijiaLong'
      ? kneeY + 48
      : isLong
        ? kneeY + 20
        : hipY + 24;
  const hipCx = cx + px;
  const leftOutX = hipCx - rig.hipHalfW - (isLong ? 15 : 8);
  const rightOutX = hipCx + rig.hipHalfW + (isLong ? 13 : 6);
  const openGapLeft = id === 'tangJacket' || id === 'quiltedChineseCoat' ? cx + 1 : cx - 10;
  const openGapRight = id === 'tangJacket' || id === 'quiltedChineseCoat' ? cx + 2 : cx + 15;
  const shoulderOutset = isSleevelessVestOuterwear(id) ? -1.0 : 3.5;

  const leftRes = solveOpenPanelShoulderSide({
    side: 'left',
    neckEdge: { x: cx - rig.neckHalfW - 5, y: neckBaseY + 3 },
    shoulder: rig.leftShoulder,
    elbow: rig.leftElbow,
    baseShoulderTopY: shoulderY + 1 - sTilt * 0.5,
    chestEdgeX: cx - rig.chestHalfW - 2.5 + px * 0.2,
    chestY,
    armFront: rig.leftArmFront,
    shoulderOutset,
    baseArmpitDrop: 17,
  });
  const rightRes = solveOpenPanelShoulderSide({
    side: 'right',
    neckEdge: { x: cx + rig.neckHalfW + 4, y: neckBaseY + 3 },
    shoulder: rig.rightShoulder,
    elbow: rig.rightElbow,
    baseShoulderTopY: shoulderY + 1 + sTilt * 0.5,
    chestEdgeX: cx + rig.chestHalfW + 2.5 + px * 0.2,
    chestY,
    armFront: rig.rightArmFront,
    shoulderOutset,
    baseArmpitDrop: 17,
  });

  const leftPanel = `
    M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    Q ${leftRes.shoulderCap.x.toFixed(1)} ${leftRes.shoulderCap.y.toFixed(1)},
      ${leftRes.shoulderApex.x.toFixed(1)} ${leftRes.shoulderApex.y.toFixed(1)}
    C ${leftRes.underarmEntry.x.toFixed(1)} ${leftRes.underarmEntry.y.toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${(leftRes.armpitPivot.y - 2).toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${leftRes.armpitPivot.y.toFixed(1)}
    C ${(leftOutX - 2).toFixed(1)} ${(waistY + 4).toFixed(1)}, ${(leftOutX - 4).toFixed(1)} ${(hemY - 36).toFixed(1)}, ${leftOutX.toFixed(1)} ${hemY.toFixed(1)}
    L ${openGapLeft.toFixed(1)} ${(hemY + 3).toFixed(1)}
    L ${(openGapLeft - 2).toFixed(1)} ${(chestY + 10).toFixed(1)}
    L ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} Z
  `;

  const rightPanel = `
    M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    Q ${rightRes.shoulderCap.x.toFixed(1)} ${rightRes.shoulderCap.y.toFixed(1)},
      ${rightRes.shoulderApex.x.toFixed(1)} ${rightRes.shoulderApex.y.toFixed(1)}
    C ${rightRes.underarmEntry.x.toFixed(1)} ${rightRes.underarmEntry.y.toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${(rightRes.armpitPivot.y - 2).toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${rightRes.armpitPivot.y.toFixed(1)}
    C ${(rightOutX + 2).toFixed(1)} ${(waistY + 4).toFixed(1)}, ${(rightOutX + 4).toFixed(1)} ${(hemY - 36).toFixed(1)}, ${rightOutX.toFixed(1)} ${hemY.toFixed(1)}
    L ${openGapRight.toFixed(1)} ${(hemY + 3).toFixed(1)}
    L ${(openGapRight + 1).toFixed(1)} ${(chestY + 10).toFixed(1)}
    L ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} Z
  `;

  const isChineseOuter =
    id === 'chineseWrapCoat' ||
    id === 'chineseBijiVest' ||
    id === 'tangJacket' ||
    id === 'songBeizi' ||
    id === 'quiltedChineseCoat' ||
    id === 'mingPifeng' ||
    id === 'mingBijiaLong';

  const collarDetails = isChineseOuter
    ? `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapLeft - 2).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapLeft.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapRight + 1).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapRight.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="5.5" stroke-linejoin="round"/>
      <line x1="${(openGapLeft - 6).toFixed(1)}" y1="${(chestY + 16).toFixed(1)}" x2="${(openGapRight + 6).toFixed(1)}" y2="${(chestY + 16).toFixed(1)}" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
    `
    : `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx - 26).toFixed(1)} ${(neckBaseY + 25).toFixed(1)} L ${(cx - 16).toFixed(1)} ${(neckBaseY + 34).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(chestY + 12).toFixed(1)} Z" fill="${lapelShade}"/>
      <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx + 27).toFixed(1)} ${(neckBaseY + 24).toFixed(1)} L ${(cx + 19).toFixed(1)} ${(neckBaseY + 34).toFixed(1)} L ${(cx + 15).toFixed(1)} ${(chestY + 12).toFixed(1)} Z" fill="${lapelShade}"/>
      <rect x="${(leftOutX + 12).toFixed(1)}" y="${(waistY + 16).toFixed(1)}" width="16" height="18" rx="3" fill="${lapelShade}" opacity="0.65"/>
    `;

  return `
    <g data-hm="outer-front">
      <path d="${leftPanel}" fill="${fill}"/>
      <path d="${rightPanel}" fill="${fill}"/>
      ${collarDetails}
    </g>
  `;
}

export function renderHmBottoms(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.bottoms;
  const frontFill = palette.bottomsPrimary.base;
  const backFill = palette.bottomsPrimary.dark;
  const accent = palette.bottomsSecondary.base;
  const { cx, waistY, hipY, crotchY, kneeY, ankleY, pelvisShiftX: px } = rig;
  const hipCx = cx + px;
  const waistTopY = waistY + 6;

  // 扁平几何风格使用无描边暗色几何斜条纹表示插兜开袋口
  const pocketSlits = [
    rig.leftHandMode === 'pocket'
      ? `<line x1="${(rig.leftWrist.x - 4.5).toFixed(1)}" y1="${(rig.leftWrist.y - 4.5).toFixed(1)}" x2="${(rig.leftWrist.x + 5.5).toFixed(1)}" y2="${(rig.leftWrist.y + 11.5).toFixed(1)}" stroke="${backFill}" stroke-width="2.6" stroke-linecap="round"/>`
      : '',
    rig.rightHandMode === 'pocket'
      ? `<line x1="${(rig.rightWrist.x + 4.5).toFixed(1)}" y1="${(rig.rightWrist.y - 4.5).toFixed(1)}" x2="${(rig.rightWrist.x - 5.5).toFixed(1)}" y2="${(rig.rightWrist.y + 11.5).toFixed(1)}" stroke="${backFill}" stroke-width="2.6" stroke-linecap="round"/>`
      : '',
  ].join('');

  const isSkirt =
    id === 'pleatedMidi' ||
    id === 'pencilSkirt' ||
    id === 'mamianSkirt' ||
    id === 'qiPaoSlitSkirt' ||
    id === 'mingMamianLong';

  if (isSkirt) {
    const isLongSkirt = id === 'mingMamianLong' || id === 'mamianSkirt' || id === 'qiPaoSlitSkirt';
    const hemY =
      id === 'mingMamianLong'
        ? ankleY - 2
        : isLongSkirt
          ? ankleY - 24
          : id === 'pencilSkirt'
            ? kneeY + 12
            : kneeY + 34;
    const baseFlare =
      id === 'pencilSkirt' || id === 'qiPaoSlitSkirt'
        ? 4
        : id === 'mingMamianLong' || id === 'mamianSkirt'
          ? 27
          : 19;
    const flare = clampSkirtHemFlare({
      hipCx,
      hipHalfW: rig.hipHalfW,
      baseFlare,
      rig,
      isLongSkirt: isLongSkirt || id === 'pleatedMidi',
    });

    const skirtPath = `
      M ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
      L ${(hipCx + rig.waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
      C ${(hipCx + rig.hipHalfW + 5).toFixed(1)} ${(hipY + 8).toFixed(1)}, ${(hipCx + rig.hipHalfW + flare).toFixed(1)} ${(hemY - 30).toFixed(1)}, ${(hipCx + rig.hipHalfW + flare).toFixed(1)} ${hemY.toFixed(1)}
      Q ${hipCx.toFixed(1)} ${(hemY + 10).toFixed(1)} ${(hipCx - rig.hipHalfW - flare).toFixed(1)} ${hemY.toFixed(1)}
      C ${(hipCx - rig.hipHalfW - flare).toFixed(1)} ${(hemY - 30).toFixed(1)}, ${(hipCx - rig.hipHalfW - 5).toFixed(1)} ${(hipY + 8).toFixed(1)}, ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
      Z
    `;

    const skirtDetails =
      id === 'mamianSkirt' || id === 'mingMamianLong'
        ? `
          <path d="M ${(hipCx - 13).toFixed(1)} ${(waistTopY + 10).toFixed(1)} L ${(hipCx - 16).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 18).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 14).toFixed(1)} ${(waistTopY + 10).toFixed(1)} Z" fill="${backFill}" opacity="0.45"/>
          <path d="M ${(hipCx - rig.hipHalfW - flare + 2).toFixed(1)} ${(hemY - 14).toFixed(1)} Q ${hipCx.toFixed(1)} ${(hemY - 4).toFixed(1)} ${(hipCx + rig.hipHalfW + flare - 2).toFixed(1)} ${(hemY - 14).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="5"/>
        `
        : id === 'qiPaoSlitSkirt'
          ? `<rect x="${(hipCx + 10).toFixed(1)}" y="${(hemY - 46).toFixed(1)}" width="5" height="46" rx="2.5" fill="${accent}"/>`
          : `<path d="M ${(hipCx - 18).toFixed(1)} ${(waistTopY + 14).toFixed(1)} L ${(hipCx - 26).toFixed(1)} ${(hemY + 3).toFixed(1)} L ${(hipCx - 10).toFixed(1)} ${(hemY + 4).toFixed(1)} Z" fill="${backFill}" opacity="0.35"/>`;

    return `
      <g data-hm="bottoms-skirt">
        <path d="${skirtPath}" fill="${frontFill}"/>
        ${skirtDetails}
        ${pocketSlits}
        <rect x="${(hipCx - rig.waistHalfW - 2).toFixed(1)}" y="${waistTopY.toFixed(1)}" width="${(rig.waistHalfW * 2 + 4).toFixed(1)}" height="8" rx="2" fill="${accent}"/>
      </g>
    `;
  }

  // Signature Humaaans Stroke-Free Two-Tone Trousers!
  // Viewer-left / back leg uses palette.bottomsPrimary.dark so crossed/striding legs pop cleanly with zero black outline!
  const isShorts = id === 'tailoredShorts';
  const isCropped = id === 'croppedSlacks';
  const isWide = id === 'wideJeans' || id === 'songKuWidePants' || id === 'lanternCuffPants';
  const hemY = isShorts ? kneeY - 46 : isCropped ? ankleY - 22 : ankleY + 4;
  const legW = isWide ? 24 : id === 'cargoPants' ? 21 : 18.5;
  const kneeW = isWide ? 22.5 : 17.5;

  const lOutHipX = hipCx - rig.hipHalfW - 3;
  const rOutHipX = hipCx + rig.hipHalfW + 3;
  const lKneeX = rig.leftKnee.x;
  const rKneeX = rig.rightKnee.x;
  const lHemX = isShorts ? (rig.leftHipJoint.x + lKneeX) * 0.52 : rig.leftAnkle.x;
  const rHemX = isShorts ? (rig.rightHipJoint.x + rKneeX) * 0.52 : rig.rightAnkle.x;

  const backLegPath = `
    M ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    L ${(hipCx + 6).toFixed(1)} ${waistTopY.toFixed(1)}
    L ${(hipCx + 4).toFixed(1)} ${(crotchY + 10).toFixed(1)}
    L ${(lHemX + legW - 4).toFixed(1)} ${hemY.toFixed(1)}
    Q ${lHemX.toFixed(1)} ${(hemY + 4).toFixed(1)} ${(lHemX - legW).toFixed(1)} ${hemY.toFixed(1)}
    L ${(lKneeX - kneeW).toFixed(1)} ${(isShorts ? hemY - 10 : kneeY).toFixed(1)}
    C ${(lOutHipX - 3).toFixed(1)} ${(hipY + 24).toFixed(1)}, ${(lOutHipX - 2).toFixed(1)} ${(hipY - 8).toFixed(1)}, ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    Z
  `;

  const frontLegPath = `
    M ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    L ${(hipCx + rig.waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
    C ${(rOutHipX + 2).toFixed(1)} ${(hipY - 8).toFixed(1)}, ${(rOutHipX + 3).toFixed(1)} ${(hipY + 24).toFixed(1)}, ${(rKneeX + kneeW).toFixed(1)} ${(isShorts ? hemY - 10 : kneeY).toFixed(1)}
    L ${(rHemX + legW).toFixed(1)} ${hemY.toFixed(1)}
    Q ${rHemX.toFixed(1)} ${(hemY + 4).toFixed(1)} ${(rHemX - legW + 4).toFixed(1)} ${hemY.toFixed(1)}
    L ${(hipCx - 4).toFixed(1)} ${(crotchY + 12).toFixed(1)}
    C ${(hipCx - rig.waistHalfW * 0.85).toFixed(1)} ${(hipY + 18).toFixed(1)}, ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${(waistTopY + 16).toFixed(1)}, ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    Z
  `;

  const suspenders =
    id === 'pleatedTrouserSuspenders'
      ? `
        <line x1="${(hipCx - 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.leftShoulder.x + 14).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="${(hipCx + 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.rightShoulder.x - 12).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5.5" stroke-linecap="round"/>
      `
      : '';

  return `
    <g data-hm="bottoms-pants">
      ${suspenders}
      <path d="${backLegPath}" fill="${backFill}"/>
      <path d="${frontLegPath}" fill="${frontFill}"/>
      ${pocketSlits}
      <rect x="${(hipCx - rig.waistHalfW - 2).toFixed(1)}" y="${waistTopY.toFixed(1)}" width="${(rig.waistHalfW * 2 + 4).toFixed(1)}" height="8" rx="2" fill="${accent}"/>
    </g>
  `;
}

export function renderHmSocks(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.socks;
  if (id === 'none') return '';

  const backFill = palette.accentPrimary.dark;
  const frontFill = palette.accentPrimary.base;

  return `
    <g data-hm="socks">
      ${renderProfile3QLegSock({
        sockId: id,
        knee: rig.leftKnee,
        ankle: rig.leftAnkle,
        rig,
        side: 'left',
        perspective: rig.leftFootMode,
        fill: backFill,
        trim: backFill,
        stroke: 'none',
        strokeWidth: 0,
      })}
      ${renderProfile3QLegSock({
        sockId: id,
        knee: rig.rightKnee,
        ankle: rig.rightAnkle,
        rig,
        side: 'right',
        perspective: rig.rightFootMode,
        fill: frontFill,
        trim: frontFill,
        stroke: 'none',
        strokeWidth: 0,
      })}
    </g>
  `;
}

export function renderHmShoes(ctx: HmRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.shoes;
  const bottomsId = character.parts.bottoms;
  const frontUpper = palette.shoesPrimary.base;
  const backUpper = palette.shoesPrimary.dark;
  const sole = palette.shoesSecondary.base;

  const isBoot = id === 'chelseaBoots' || id === 'highTops' || id === 'chineseAnkleBoots';
  const isFlat =
    id === 'strappyFlats' ||
    id === 'embroideredFlats' ||
    id === 'buckleMaryJanes' ||
    id === 'qiaoTouShoes';

  const drawShoe = (ankle: Point2D, side: 'left' | 'right') => {
    const footSoleY = resolveFootSoleY(ankle, rig);
    const footMode = side === 'left' ? rig.leftFootMode : rig.rightFootMode;
    const upper = side === 'left' ? backUpper : frontUpper;
    const toeReach = side === 'left' ? 24 : 30;
    const heelBack = side === 'left' ? -13 : -12;
    const collarY = isBoot
      ? resolveBootShaftTopY(bottomsId, ankle, ankle.y - 22, rig)
      : isFlat
        ? ankle.y + 6
        : ankle.y - 4;
    const toeTipX = ankle.x + toeReach;
    const toeTipY = id === 'qiaoTouShoes' ? footSoleY - 12 : footSoleY - 5.5;

    const liftTransform =
      footMode === 'lifted-pointed'
        ? ` transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"`
        : '';

    return `
      <g data-hm="shoe-${side}"${liftTransform}>
        <path d="M ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)}
          L ${(ankle.x + 9.5).toFixed(1)} ${collarY.toFixed(1)}
          C ${(ankle.x + 15).toFixed(1)} ${(footSoleY - 21).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${(footSoleY - 18).toFixed(1)}, ${toeTipX.toFixed(1)} ${toeTipY.toFixed(1)}
          C ${(toeTipX + 2).toFixed(1)} ${(footSoleY - 1).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${footSoleY.toFixed(1)}, ${(toeTipX - 10).toFixed(1)} ${footSoleY.toFixed(1)}
          L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)}
          C ${(ankle.x + heelBack - 2).toFixed(1)} ${(footSoleY - 2).toFixed(1)}, ${(ankle.x + heelBack - 2).toFixed(1)} ${(footSoleY - 12).toFixed(1)}, ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)} Z"
          fill="${upper}"/>
        <path d="M ${(ankle.x + heelBack).toFixed(1)} ${(footSoleY - 5.5).toFixed(1)} L ${(toeTipX - 1).toFixed(1)} ${(footSoleY - 5.5).toFixed(1)} L ${(toeTipX - 3).toFixed(1)} ${footSoleY.toFixed(1)} L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)} Z" fill="${sole}"/>
      </g>
    `;
  };

  return `<g data-hm="shoes">${drawShoe(rig.leftAnkle, 'left')}${drawShoe(rig.rightAnkle, 'right')}</g>`;
}
