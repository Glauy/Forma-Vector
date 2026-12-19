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
  renderSeamlessFrontLimb,
  renderTwoPassFusedGarment,
  solveOpenPanelShoulderSide,
} from '../../geometry/garmentFusion';
import {
  hasSleevedOuterwear,
  isSleevelessVestOuterwear,
  shouldKeepInnerSleeveBehindVest,
} from '../../core/capabilities';
import type { CpRenderContext } from './cpAnatomy';
import type { Point2D } from '../../types';

/**
 * Full-Body City-Pop Editorial Oversized Wardrobe Renderer (都市漫志清线 · 6.0H 廓形叠穿):
 *  - Boxy dropped-shoulder chore jackets & generous sleeve tubes
 *  - Signature double-dot lapel/seam stitches (`..`) & broken interior V-fold creases
 *  - 接入共享肩袖融合引擎（garmentFusion.ts）与鞋靴/裙摆防穿模解算器（footGeometry.ts）
 */
function buildCpInnerSleeveShape(
  side: 'left' | 'right',
  ctx: CpRenderContext,
  includeOwnBretonClip: boolean
): { path: string; openStrokePath: string; interiorMarkup: string; detailMarkup: string } {
  const { rig, palette, character } = ctx;
  const id = character.parts.innerTop;
  // 外层穿着有袖外套时隐藏内搭袖片，防止内袖溢出外套肩袖
  if (id === 'knitTank' || id === 'pipaVestTop' || hasSleevedOuterwear(character.parts.outerwear)) {
    return { path: '', openStrokePath: '', interiorMarkup: '', detailMarkup: '' };
  }

  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const accent = palette.topSecondary.base;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const isUnderVest = isSleevelessVestOuterwear(character.parts.outerwear);
  const keepBehindVest = shouldKeepInnerSleeveBehindVest(id, character.parts.outerwear);
  const effectiveIsFront = isFront && !keepBehindVest;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isShort = id === 'crewTee' || id === 'poloKnit' || id === 'qipaoStandTop';
  const isWideSleeve = id === 'songCrossCollarTop' || id === 'mingAoShirt';
  const isPuffed = id === 'victorianLaceBlouse' && !isUnderVest;

  // 保持都市漫志特有的松弛廓形宽袖筒比例
  const wShoulder = rig.armWidth * (isWideSleeve ? 1.04 : isPuffed ? 1.02 : 0.96) * (isUnderVest ? 0.9 : 1);
  const wElbow = rig.armWidth * (isWideSleeve ? 1.12 : 0.88);
  const wWrist = rig.armWidth * (isWideSleeve ? 1.28 : 0.64);

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderTopTarget = {
    x: shoulder.x + dir * 0.6 - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 2 - rig.shoulderTiltY * (side === 'left' ? 0.5 : -0.5) + 1.5 - elev.liftRatio * 3.8,
  };

  const { fillPath: sleevePath, openStrokePath } = buildTailoredSleevePaths({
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
  });

  if (isShort) {
    return { path: sleevePath, openStrokePath, interiorMarkup: '', detailMarkup: '' };
  }

  const cuffTarget = computeSleeveCuffPoint(shoulder, elbow, wrist, 'long');
  const foldTick =
    elev.liftRatio < 0.28
      ? `
        <path d="M ${(elbow.x - dir * 2.5).toFixed(1)} ${(elbow.y - 5).toFixed(1)} Q ${(elbow.x - dir * 8.5).toFixed(1)} ${(elbow.y + 1).toFixed(1)} ${(elbow.x - dir * 1.5).toFixed(1)} ${(elbow.y + 6.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <line x1="${(cuffTarget.x - dir * 3.5).toFixed(1)}" y1="${(cuffTarget.y - 12).toFixed(1)}" x2="${(cuffTarget.x + dir * 2.5).toFixed(1)}" y2="${(cuffTarget.y - 8).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      `
      : '';

  let interiorMarkup = '';
  let extra = '';
  if (id === 'bretonStriped' && includeOwnBretonClip) {
    const clipId = `${ctx.clipPrefix}-cp-breton-${side}`;
    const stripeLines: string[] = [];
    // 前景海魂条纹袖统一从 `rig.shoulderY + 10` 起步（步进 13），与衣身横纹对齐
    for (let y = rig.shoulderY + 10; y <= Math.max(shoulder.y, elbow.y, wrist.y) + 20; y += 13) {
      stripeLines.push(
        `<rect x="${(Math.min(shoulder.x, elbow.x, wrist.x) - 34).toFixed(1)}" y="${y.toFixed(1)}" width="128" height="5.5" fill="${accent}"/>`
      );
    }
    interiorMarkup = `
      <defs><clipPath id="${clipId}"><path d="${sleevePath}"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${stripeLines.join('')}</g>
    `;
  } else if (id === 'buttonShirt' || id === 'zhongshanShirt' || id === 'victorianLaceBlouse') {
    extra = `<circle cx="${cuffTarget.x.toFixed(1)}" cy="${(cuffTarget.y - 4).toFixed(1)}" r="1.5" fill="${accent}" stroke="${ink}" stroke-width="1.2"/>`;
  }

  return {
    path: sleevePath,
    openStrokePath,
    interiorMarkup,
    detailMarkup: `${extra}${foldTick}`,
  };
}

export function renderCpInnerTopSleeve(side: 'left' | 'right', ctx: CpRenderContext): string {
  const { palette, rig, character } = ctx;
  if (shouldKeepInnerSleeveBehindVest(character.parts.innerTop, character.parts.outerwear)) {
    return '';
  }
  const { path, openStrokePath, interiorMarkup, detailMarkup } = buildCpInnerSleeveShape(side, ctx, true);
  if (!path) return '';
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  if (isFront) {
    return `
      <g data-cp="inner-sleeve-${side}">
        ${renderSeamlessFrontLimb({
          fillPath: path,
          openStrokePath,
          fill: palette.topPrimary.base,
          ink: palette.ink,
          strokeWidth: palette.strokeWidth,
          interiorMarkup,
          foregroundMarkup: detailMarkup,
        })}
      </g>
    `;
  }
  return `
    <g data-cp="inner-sleeve-${side}">
      <path d="${path}" fill="${palette.topPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
      ${interiorMarkup}
      ${interiorMarkup ? `<path d="${path}" fill="none" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
      ${detailMarkup}
    </g>
  `;
}

export function renderCpInnerTopMerged(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.innerTop;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.topPrimary.base;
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
  const hemY = isLongHem ? hipY + 24 : hipY + 4;
  const lShY = shoulderY + 3 - sTilt * 0.5;
  const rShY = shoulderY + 3 + sTilt * 0.5;
  const waistCx = cx + px * 0.55;
  const hemLeftX = waistCx - rig.hipHalfW - 6.5;
  const hemRightX = waistCx + rig.hipHalfW + 3.5;
  const isTank = id === 'knitTank' || id === 'pipaVestTop';

  let foregroundDetails = '';

  if (id === 'bretonStriped') {
    foregroundDetails = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 5).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;
  } else if (id === 'ribbedTurtleneck') {
    foregroundDetails = `
      <path d="M ${(cx - rig.neckHalfW - 3.5).toFixed(1)} ${(neckBaseY - 12).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(neckBaseY - 6).toFixed(1)} ${(cx + rig.neckHalfW + 2.5).toFixed(1)} ${(neckBaseY - 12).toFixed(1)}
        L ${(cx + rig.neckHalfW + 4.5).toFixed(1)} ${(neckBaseY + 10).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 18).toFixed(1)} ${(cx - rig.neckHalfW - 5.5).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} Z"
        fill="${accent}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(cx - rig.neckHalfW - 7).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 27).toFixed(1)} ${(cx + rig.neckHalfW + 6).toFixed(1)} ${(neckBaseY + 10).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;
  } else if (id === 'buttonShirt' || id === 'zhongshanShirt' || id === 'poloKnit') {
    const placketEndY = id === 'poloKnit' ? chestY + 24 : hemY - 2;
    foregroundDetails = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 2).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(neckBaseY + 28).toFixed(1)} L ${(cx + 2).toFixed(1)} ${(neckBaseY + 16).toFixed(1)} L ${(cx + 16).toFixed(1)} ${(neckBaseY + 27).toFixed(1)} L ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 2).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(cx + 2).toFixed(1)}" y1="${(neckBaseY + 16).toFixed(1)}" x2="${(cx + 3).toFixed(1)}" y2="${placketEndY.toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      <circle cx="${(cx + 2.5).toFixed(1)}" cy="${(neckBaseY + 44).toFixed(1)}" r="1.6" fill="${ink}"/>
      <circle cx="${(cx + 2.8).toFixed(1)}" cy="${(neckBaseY + 74).toFixed(1)}" r="1.6" fill="${ink}"/>
      <circle cx="${(cx + 3).toFixed(1)}" cy="${(neckBaseY + 104).toFixed(1)}" r="1.6" fill="${ink}"/>
    `;
  } else if (id === 'relaxedHoodie') {
    foregroundDetails = `
      <path d="M ${(cx - 28).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 35).toFixed(1)} ${(cx + 28).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 24).toFixed(1)} ${(neckBaseY - 4).toFixed(1)} ${(cx + 13).toFixed(1)} ${(neckBaseY - 2).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 14).toFixed(1)} ${(cx - 15).toFixed(1)} ${(neckBaseY - 2).toFixed(1)} Q ${(cx - 26).toFixed(1)} ${(neckBaseY - 4).toFixed(1)} ${(cx - 28).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Z" fill="${accent}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(neckBaseY + 24).toFixed(1)}" x2="${(cx - 7).toFixed(1)}" y2="${(chestY + 28).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <line x1="${(cx + 9).toFixed(1)}" y1="${(neckBaseY + 24).toFixed(1)}" x2="${(cx + 11).toFixed(1)}" y2="${(chestY + 26).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <path d="M ${(waistCx - 26).toFixed(1)} ${(waistY + 16).toFixed(1)} L ${(waistCx + 26).toFixed(1)} ${(waistY + 16).toFixed(1)} L ${(waistCx + 30).toFixed(1)} ${(hemY - 6).toFixed(1)} L ${(waistCx - 30).toFixed(1)} ${(hemY - 6).toFixed(1)} Z" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
    `;
  } else if (id === 'mandarinCollarTop' || id === 'qipaoStandTop') {
    foregroundDetails = `
      <rect x="${(cx - rig.neckHalfW - 2).toFixed(1)}" y="${(neckBaseY - 4).toFixed(1)}" width="${(rig.neckHalfW * 2 + 4).toFixed(1)}" height="12" rx="3" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${(cx + 2).toFixed(1)} ${(neckBaseY + 8).toFixed(1)} Q ${(cx + 24).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} ${(cx + 26).toFixed(1)} ${(chestY + 16).toFixed(1)} L ${(cx + 25).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <line x1="${(cx + 13).toFixed(1)}" y1="${(neckBaseY + 18).toFixed(1)}" x2="${(cx + 24).toFixed(1)}" y2="${(neckBaseY + 18).toFixed(1)}" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${(cx + 18).toFixed(1)}" y1="${(neckBaseY + 35).toFixed(1)}" x2="${(cx + 29).toFixed(1)}" y2="${(neckBaseY + 35).toFixed(1)}" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${(cx + 19).toFixed(1)}" y1="${(neckBaseY + 53).toFixed(1)}" x2="${(cx + 30).toFixed(1)}" y2="${(neckBaseY + 53).toFixed(1)}" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (id === 'songCrossCollarTop' || id === 'mingAoShirt') {
    foregroundDetails = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx + 25).toFixed(1)} ${(chestY + 24).toFixed(1)} L ${(cx + 25).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${accent}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx + 25).toFixed(1)} ${(chestY + 24).toFixed(1)} L ${(cx + 25).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 4).toFixed(1)} L ${(cx + 3).toFixed(1)} ${(neckBaseY + 34).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;
  } else if (id === 'victorianLaceBlouse') {
    foregroundDetails = `
      <rect x="${(cx - rig.neckHalfW - 2).toFixed(1)}" y="${(neckBaseY - 4).toFixed(1)}" width="${(rig.neckHalfW * 2 + 4).toFixed(1)}" height="11" rx="2.5" fill="${accent}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${(cx - 8).toFixed(1)} ${(neckBaseY + 10).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 38).toFixed(1)} ${(cx + 12).toFixed(1)} ${(neckBaseY + 10).toFixed(1)}" fill="${accent}" stroke="${ink}" stroke-width="${dw}"/>
    `;
  } else if (!isTank) {
    foregroundDetails = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 22).toFixed(1)} ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(neckBaseY + 5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <rect x="${(cx - 19).toFixed(1)}" y="${(chestY - 11).toFixed(1)}" width="40" height="9.5" rx="1.5" fill="${accent}" opacity="0.92"/>
    `;
  }

  const foldMarks = `
    <path d="M ${(hemLeftX + 7).toFixed(1)} ${(waistY - 6).toFixed(1)} Q ${(hemLeftX + 19).toFixed(1)} ${(waistY - 1).toFixed(1)} ${(hemLeftX + 27).toFixed(1)} ${(waistY - 4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(hemRightX - 8).toFixed(1)} ${(waistY + 4).toFixed(1)} Q ${(hemRightX - 19).toFixed(1)} ${(waistY + 8).toFixed(1)} ${(hemRightX - 25).toFixed(1)} ${(waistY + 6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  if (isTank) {
    const tankPath = `
      M ${(cx - 20).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      L ${(cx - 29).toFixed(1)} ${(lShY + 6).toFixed(1)}
      C ${(cx - 34).toFixed(1)} ${(chestY - 2).toFixed(1)}, ${(hemLeftX + 2).toFixed(1)} ${(waistY + 6).toFixed(1)}, ${hemLeftX.toFixed(1)} ${hemY.toFixed(1)}
      Q ${waistCx.toFixed(1)} ${(hemY + 7).toFixed(1)} ${hemRightX.toFixed(1)} ${hemY.toFixed(1)}
      C ${(hemRightX - 2).toFixed(1)} ${(waistY + 6).toFixed(1)}, ${(cx + 32).toFixed(1)} ${(chestY - 2).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(rShY + 6).toFixed(1)}
      L ${(cx + 19).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      Q ${(cx + 2).toFixed(1)} ${(neckBaseY + 30).toFixed(1)} ${(cx - 20).toFixed(1)} ${(neckBaseY + 12).toFixed(1)}
      Z
    `;
    return `
      <g data-cp="inner-top-body">
        <path d="${tankPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${foregroundDetails}
        ${foldMarks}
      </g>
    `;
  }

  const backSleevePaths: string[] = [];
  const backDetails: string[] = [];
  const keepBehindVest = shouldKeepInnerSleeveBehindVest(id, character.parts.outerwear);
  if (!rig.leftArmFront || keepBehindVest) {
    const l = buildCpInnerSleeveShape('left', ctx, false);
    if (l.path) backSleevePaths.push(l.path);
    if (l.detailMarkup) backDetails.push(l.detailMarkup);
  }
  if (!rig.rightArmFront || keepBehindVest) {
    const r = buildCpInnerSleeveShape('right', ctx, false);
    if (r.path) backSleevePaths.push(r.path);
    if (r.detailMarkup) backDetails.push(r.detailMarkup);
  }

  // City-Pop 松弛廓形：适当外扩肩宽与直筒衣摆（flare = 4.5）
  const torso = buildFusedTorsoGarmentPath({
    cx,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    neckHalfW: rig.neckHalfW + 1.5,
    chestHalfW: rig.chestHalfW + 3,
    waistHalfW: rig.waistHalfW + 2.5,
    hipHalfW: rig.hipHalfW + 2,
    pelvisShiftX: px,
    shoulderTiltY: sTilt,
    hipTiltY: rig.hipTiltY,
    leftShoulder: rig.leftShoulder,
    rightShoulder: rig.rightShoulder,
    leftElbow: rig.leftElbow,
    rightElbow: rig.rightElbow,
    leftArmFront: rig.leftArmFront,
    rightArmFront: rig.rightArmFront,
    hemOffset: isLongHem ? 24 : 4,
    flare: 4.5,
    shoulderOutset: 1.0,
    armpitDrop: 17.5,
  });

  let bretonInterior = '';
  if (id === 'bretonStriped') {
    const clipId = `${ctx.clipPrefix}-cp-breton-body`;
    const stripes: string[] = [];
    for (let y = shoulderY + 10; y < hemY + 6; y += 13) {
      stripes.push(
        `<rect x="${(cx - 120).toFixed(1)}" y="${y.toFixed(1)}" width="240" height="5.5" fill="${accent}"/>`
      );
    }
    const clipPaths = [...backSleevePaths, torso.path].map((d) => `<path d="${d}"/>`).join('');
    bretonInterior = `
      <defs><clipPath id="${clipId}">${clipPaths}</clipPath></defs>
      <g clip-path="url(#${clipId})">${stripes.join('')}</g>
    `;
  }

  return `
    <g data-cp="inner-top-body">
      ${renderTwoPassFusedGarment({
        backSleevePaths,
        torsoPaths: [torso.path],
        fill,
        ink,
        strokeWidth: sw,
        detailStrokeWidth: dw,
        underarmCreasePaths: torso.underarmCreasePaths,
        interiorOverlayMarkup: `${bretonInterior}${foldMarks}${backDetails.join('')}`,
        foregroundDetailsMarkup: foregroundDetails,
      })}
    </g>
  `;
}

export function renderCpOuterwearBack(ctx: CpRenderContext): string {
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

  const sw = palette.strokeWidth;
  const ink = palette.ink;
  const fill = palette.outerPrimary.dark;
  const { cx, hipY, kneeY, pelvisShiftX: px } = rig;
  const hemY = id === 'mingPifeng' || id === 'songBeizi' ? kneeY + 54 : kneeY + 24;
  const hipCx = cx + px;

  return `
    <g data-cp="outer-back">
      <path d="M ${(hipCx - rig.hipHalfW - 17).toFixed(1)} ${(hipY - 8).toFixed(1)}
        L ${(hipCx - rig.hipHalfW - 25).toFixed(1)} ${hemY.toFixed(1)}
        Q ${hipCx.toFixed(1)} ${(hemY + 10).toFixed(1)} ${(hipCx + rig.hipHalfW + 23).toFixed(1)} ${hemY.toFixed(1)}
        L ${(hipCx + rig.hipHalfW + 15).toFixed(1)} ${(hipY - 8).toFixed(1)} Z"
        fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    </g>
  `;
}

function buildCpOuterSleeveShape(
  side: 'left' | 'right',
  ctx: CpRenderContext
): { path: string; openStrokePath: string; detailMarkup: string } {
  const { rig, palette, character } = ctx;
  const id = character.parts.outerwear;
  if (id === 'none' || id === 'chineseBijiVest' || id === 'mingBijiaLong') {
    return { path: '', openStrokePath: '', detailMarkup: '' };
  }

  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const trim = palette.outerSecondary.base;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isWide = id === 'mingPifeng' || id === 'songBeizi' || id === 'capeCoat';

  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderTopTarget = {
    x: shoulder.x + dir * 5.5 - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 1 - rig.shoulderTiltY * (side === 'left' ? 0.5 : -0.5) + 1.5 - elev.liftRatio * 3.8,
  };

  // City-Pop 大落肩宽松工装外套袖筒
  const { fillPath: sleevePath, openStrokePath } = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length: 'long',
    rShoulder: rig.armWidth * (isWide ? 1.2 : 1.12),
    rElbow: rig.armWidth * (isWide ? 1.24 : 1.02),
    rWrist: rig.armWidth * (isWide ? 1.36 : 0.8),
    isFront,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
  });

  const cuffTarget = computeSleeveCuffPoint(shoulder, elbow, wrist, 'long');
  const folds =
    elev.liftRatio < 0.28
      ? `
        <path d="M ${(elbow.x - dir * 3.5).toFixed(1)} ${(elbow.y - 7).toFixed(1)} Q ${(elbow.x - dir * 11.5).toFixed(1)} ${(elbow.y + 1).toFixed(1)} ${(elbow.x - dir * 2.5).toFixed(1)} ${(elbow.y + 8.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <path d="M ${(elbow.x + dir * 2.5).toFixed(1)} ${(elbow.y - 15).toFixed(1)} L ${(elbow.x - dir * 4.5).toFixed(1)} ${(elbow.y - 8.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
        <line x1="${(cuffTarget.x - dir * 4.5).toFixed(1)}" y1="${(cuffTarget.y - 9).toFixed(1)}" x2="${(cuffTarget.x + dir * 3.5).toFixed(1)}" y2="${(cuffTarget.y - 6).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      `
      : '';
  const cuffTrim =
    id === 'tangJacket' || id === 'mingPifeng' || id === 'quiltedChineseCoat'
      ? `<circle cx="${cuffTarget.x.toFixed(1)}" cy="${(cuffTarget.y - 4).toFixed(1)}" r="1.9" fill="${trim}" stroke="${ink}" stroke-width="1.3"/>`
      : '';

  return {
    path: sleevePath,
    openStrokePath,
    detailMarkup: `${folds}${cuffTrim}`,
  };
}

export function renderCpOuterwearSleeve(side: 'left' | 'right', ctx: CpRenderContext): string {
  const { palette, rig } = ctx;
  const { path, openStrokePath, detailMarkup } = buildCpOuterSleeveShape(side, ctx);
  if (!path) return '';
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  if (isFront) {
    return `
      <g data-cp="outer-sleeve-${side}">
        ${renderSeamlessFrontLimb({
          fillPath: path,
          openStrokePath,
          fill: palette.outerPrimary.base,
          ink: palette.ink,
          strokeWidth: palette.strokeWidth,
          foregroundMarkup: detailMarkup,
        })}
      </g>
    `;
  }
  return `
    <g data-cp="outer-sleeve-${side}">
      <path d="${path}" fill="${palette.outerPrimary.base}" stroke="${palette.ink}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
      ${detailMarkup}
    </g>
  `;
}

export function renderCpOuterwearMergedFront(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.outerwear;
  if (id === 'none') return '';

  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.outerPrimary.base;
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
      ? kneeY + 50
      : isLong
        ? kneeY + 22
        : hipY + 28;
  const hipCx = cx + px;
  const leftOutX = hipCx - rig.hipHalfW - (isLong ? 19 : 13.5);
  const rightOutX = hipCx + rig.hipHalfW + (isLong ? 17 : 11.5);

  const openGapLeft = id === 'tangJacket' || id === 'quiltedChineseCoat' ? cx + 1 : cx - 10;
  const openGapRight = id === 'tangJacket' || id === 'quiltedChineseCoat' ? cx + 2 : cx + 15;
  const shoulderOutset = isSleevelessVestOuterwear(id) ? -1.0 : 5.5;

  const leftRes = solveOpenPanelShoulderSide({
    side: 'left',
    neckEdge: { x: cx - rig.neckHalfW - 6, y: neckBaseY + 3 },
    shoulder: rig.leftShoulder,
    elbow: rig.leftElbow,
    baseShoulderTopY: shoulderY + 1 - sTilt * 0.5,
    chestEdgeX: cx - rig.chestHalfW - 3 + px * 0.2,
    chestY,
    armFront: rig.leftArmFront,
    shoulderOutset,
    baseArmpitDrop: 18,
  });
  const rightRes = solveOpenPanelShoulderSide({
    side: 'right',
    neckEdge: { x: cx + rig.neckHalfW + 5, y: neckBaseY + 3 },
    shoulder: rig.rightShoulder,
    elbow: rig.rightElbow,
    baseShoulderTopY: shoulderY + 1 + sTilt * 0.5,
    chestEdgeX: cx + rig.chestHalfW + 3 + px * 0.2,
    chestY,
    armFront: rig.rightArmFront,
    shoulderOutset,
    baseArmpitDrop: 18,
  });

  const leftPanel = `
    M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    Q ${leftRes.shoulderCap.x.toFixed(1)} ${leftRes.shoulderCap.y.toFixed(1)},
      ${leftRes.shoulderApex.x.toFixed(1)} ${leftRes.shoulderApex.y.toFixed(1)}
    C ${leftRes.underarmEntry.x.toFixed(1)} ${leftRes.underarmEntry.y.toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${(leftRes.armpitPivot.y - 2).toFixed(1)},
      ${leftRes.armpitPivot.x.toFixed(1)} ${leftRes.armpitPivot.y.toFixed(1)}
    C ${(leftOutX - 3).toFixed(1)} ${(waistY + 4).toFixed(1)}, ${(leftOutX - 4).toFixed(1)} ${(hemY - 36).toFixed(1)}, ${leftOutX.toFixed(1)} ${hemY.toFixed(1)}
    L ${openGapLeft.toFixed(1)} ${(hemY + 3).toFixed(1)}
    L ${(openGapLeft - 2).toFixed(1)} ${(chestY + 10).toFixed(1)}
    L ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} Z
  `;

  const rightPanel = `
    M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)}
    Q ${rightRes.shoulderCap.x.toFixed(1)} ${rightRes.shoulderCap.y.toFixed(1)},
      ${rightRes.shoulderApex.x.toFixed(1)} ${rightRes.shoulderApex.y.toFixed(1)}
    C ${rightRes.underarmEntry.x.toFixed(1)} ${rightRes.underarmEntry.y.toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${(rightRes.armpitPivot.y - 2).toFixed(1)},
      ${rightRes.armpitPivot.x.toFixed(1)} ${rightRes.armpitPivot.y.toFixed(1)}
    C ${(rightOutX + 3).toFixed(1)} ${(waistY + 4).toFixed(1)}, ${(rightOutX + 4).toFixed(1)} ${(hemY - 36).toFixed(1)}, ${rightOutX.toFixed(1)} ${hemY.toFixed(1)}
    L ${openGapRight.toFixed(1)} ${(hemY + 3).toFixed(1)}
    L ${(openGapRight + 1).toFixed(1)} ${(chestY + 10).toFixed(1)}
    L ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} Z
  `;

  const backSleevePaths: string[] = [];
  const backDetails: string[] = [];
  if (!rig.leftArmFront) {
    const l = buildCpOuterSleeveShape('left', ctx);
    if (l.path) backSleevePaths.push(l.path);
    if (l.detailMarkup) backDetails.push(l.detailMarkup);
  }
  if (!rig.rightArmFront) {
    const r = buildCpOuterSleeveShape('right', ctx);
    if (r.path) backSleevePaths.push(r.path);
    if (r.detailMarkup) backDetails.push(r.detailMarkup);
  }

  let collarAndDetails = '';
  const isChineseOuter =
    id === 'chineseWrapCoat' ||
    id === 'chineseBijiVest' ||
    id === 'tangJacket' ||
    id === 'songBeizi' ||
    id === 'quiltedChineseCoat' ||
    id === 'mingPifeng' ||
    id === 'mingBijiaLong';

  if (isChineseOuter) {
    collarAndDetails = `
      <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapLeft - 2).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapLeft.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="5.2" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapRight + 1).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapRight.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="5.2" stroke-linejoin="round"/>
      <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapLeft - 2).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapLeft.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(openGapRight + 1).toFixed(1)} ${(chestY + 10).toFixed(1)} L ${openGapRight.toFixed(1)} ${(hemY + 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
      <line x1="${(openGapLeft - 6).toFixed(1)}" y1="${(chestY + 16).toFixed(1)}" x2="${(openGapRight + 6).toFixed(1)}" y2="${(chestY + 16).toFixed(1)}" stroke="${trim}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="${(cx + 2).toFixed(1)}" cy="${(chestY + 16).toFixed(1)}" r="2.4" fill="${trim}" stroke="${ink}" stroke-width="1.35"/>
    `;
  } else {
    collarAndDetails = `
      <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx - 33).toFixed(1)} ${(neckBaseY + 30).toFixed(1)} L ${(cx - 19).toFixed(1)} ${(neckBaseY + 41).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(chestY + 14).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(neckBaseY + 3).toFixed(1)} L ${(cx + 33).toFixed(1)} ${(neckBaseY + 29).toFixed(1)} L ${(cx + 22).toFixed(1)} ${(neckBaseY + 41).toFixed(1)} L ${(cx + 15).toFixed(1)} ${(chestY + 14).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <circle cx="${(cx - 26.0).toFixed(1)}" cy="${(neckBaseY + 28.5).toFixed(1)}" r="1.1" fill="${ink}"/>
      <circle cx="${(cx - 22.8).toFixed(1)}" cy="${(neckBaseY + 31.4).toFixed(1)}" r="1.1" fill="${ink}"/>
      <circle cx="${(cx + 26.5).toFixed(1)}" cy="${(neckBaseY + 28.0).toFixed(1)}" r="1.1" fill="${ink}"/>
      <circle cx="${(cx + 23.5).toFixed(1)}" cy="${(neckBaseY + 31.0).toFixed(1)}" r="1.1" fill="${ink}"/>
      <rect x="${(leftOutX + 13).toFixed(1)}" y="${(waistY + 16).toFixed(1)}" width="20" height="22" rx="2.5" fill="none" stroke="${ink}" stroke-width="${dw}"/>
      <rect x="${(rightOutX - 31).toFixed(1)}" y="${(waistY + 16).toFixed(1)}" width="18" height="22" rx="2.5" fill="none" stroke="${ink}" stroke-width="${dw}"/>
      <path d="M ${(leftOutX + 5).toFixed(1)} ${(chestY + 30).toFixed(1)} Q ${(leftOutX + 16).toFixed(1)} ${(chestY + 34).toFixed(1)} ${(leftOutX + 22).toFixed(1)} ${(chestY + 30).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <circle cx="${(openGapLeft - 6).toFixed(1)}" cy="${(chestY + 36).toFixed(1)}" r="2.1" fill="${trim}" stroke="${ink}" stroke-width="1.35"/>
      <circle cx="${(openGapLeft - 6).toFixed(1)}" cy="${(waistY + 3).toFixed(1)}" r="2.1" fill="${trim}" stroke="${ink}" stroke-width="1.35"/>
    `;
  }

  return `
    <g data-cp="outer-front">
      ${renderTwoPassFusedGarment({
        backSleevePaths,
        torsoPaths: [leftPanel, rightPanel],
        fill,
        ink,
        strokeWidth: sw,
        detailStrokeWidth: dw,
        underarmCreasePaths: [leftRes.underarmCreasePath, rightRes.underarmCreasePath].filter(Boolean),
        interiorOverlayMarkup: backDetails.join(''),
        foregroundDetailsMarkup: collarAndDetails,
      })}
    </g>
  `;
}

export function renderCpBottoms(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.bottoms;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.bottomsPrimary.base;
  const accent = palette.bottomsSecondary.base;
  const { cx, waistY, hipY, crotchY, kneeY, ankleY, pelvisShiftX: px } = rig;
  const hipCx = cx + px;
  const waistTopY = waistY + 6;

  const pocketSlits = [
    rig.leftHandMode === 'pocket'
      ? `<line x1="${(rig.leftWrist.x - 4.5).toFixed(1)}" y1="${(rig.leftWrist.y - 4.5).toFixed(1)}" x2="${(rig.leftWrist.x + 5.5).toFixed(1)}" y2="${(rig.leftWrist.y + 11.5).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`
      : '',
    rig.rightHandMode === 'pocket'
      ? `<line x1="${(rig.rightWrist.x + 4.5).toFixed(1)}" y1="${(rig.rightWrist.y - 4.5).toFixed(1)}" x2="${(rig.rightWrist.x - 5.5).toFixed(1)}" y2="${(rig.rightWrist.y + 11.5).toFixed(1)}" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`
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
        ? ankleY - 4
        : isLongSkirt
          ? ankleY - 24
          : id === 'pencilSkirt'
            ? kneeY + 10
            : kneeY + 32;
    const baseFlare =
      id === 'pencilSkirt' || id === 'qiPaoSlitSkirt'
        ? 4
        : id === 'mingMamianLong' || id === 'mamianSkirt'
          ? 28
          : 20;
    const flare = clampSkirtHemFlare({
      hipCx,
      hipHalfW: rig.hipHalfW,
      baseFlare,
      rig,
      isLongSkirt: isLongSkirt || id === 'pleatedMidi',
    });

    const skirtPath = `
      M ${(hipCx - rig.waistHalfW - 3).toFixed(1)} ${waistTopY.toFixed(1)}
      L ${(hipCx + rig.waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
      C ${(hipCx + rig.hipHalfW + 6).toFixed(1)} ${(hipY + 8).toFixed(1)}, ${(hipCx + rig.hipHalfW + flare).toFixed(1)} ${(hemY - 30).toFixed(1)}, ${(hipCx + rig.hipHalfW + flare).toFixed(1)} ${hemY.toFixed(1)}
      Q ${hipCx.toFixed(1)} ${(hemY + 11).toFixed(1)} ${(hipCx - rig.hipHalfW - flare).toFixed(1)} ${hemY.toFixed(1)}
      C ${(hipCx - rig.hipHalfW - flare).toFixed(1)} ${(hemY - 30).toFixed(1)}, ${(hipCx - rig.hipHalfW - 6).toFixed(1)} ${(hipY + 8).toFixed(1)}, ${(hipCx - rig.waistHalfW - 3).toFixed(1)} ${waistTopY.toFixed(1)}
      Z
    `;

    let skirtDetails = '';
    if (id === 'mamianSkirt' || id === 'mingMamianLong') {
      skirtDetails = `
        <path d="M ${(hipCx - 14).toFixed(1)} ${(waistTopY + 12).toFixed(1)} L ${(hipCx - 17).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 19).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 15).toFixed(1)} ${(waistTopY + 12).toFixed(1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${dw}"/>
        <path d="M ${(hipCx - rig.hipHalfW - flare + 2).toFixed(1)} ${(hemY - 14).toFixed(1)} Q ${hipCx.toFixed(1)} ${(hemY - 4).toFixed(1)} ${(hipCx + rig.hipHalfW + flare - 2).toFixed(1)} ${(hemY - 14).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="5"/>
        <line x1="${(hipCx - 28).toFixed(1)}" y1="${(hipY + 10).toFixed(1)}" x2="${(hipCx - 38).toFixed(1)}" y2="${(hemY - 2).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${(hipCx + 28).toFixed(1)}" y1="${(hipY + 10).toFixed(1)}" x2="${(hipCx + 38).toFixed(1)}" y2="${(hemY - 2).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      `;
    } else if (id === 'pleatedMidi') {
      skirtDetails = `
        <line x1="${(hipCx - 24).toFixed(1)}" y1="${(hipY + 6).toFixed(1)}" x2="${(hipCx - 32).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${(hipCx - 6).toFixed(1)}" y1="${(hipY + 6).toFixed(1)}" x2="${(hipCx - 8).toFixed(1)}" y2="${(hemY + 5).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
        <line x1="${(hipCx + 14).toFixed(1)}" y1="${(hipY + 6).toFixed(1)}" x2="${(hipCx + 18).toFixed(1)}" y2="${(hemY + 4).toFixed(1)}" stroke="${ink}" stroke-width="${dw}"/>
      `;
    } else if (id === 'qiPaoSlitSkirt') {
      skirtDetails = `
        <path d="M ${(hipCx + 24).toFixed(1)} ${(hemY + 2).toFixed(1)} L ${(hipCx + 20).toFixed(1)} ${(kneeY + 14).toFixed(1)} L ${(hipCx + 28).toFixed(1)} ${(hemY + 2).toFixed(1)}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
      `;
    }

    return `
      <g data-cp="bottoms-skirt">
        <path d="${skirtPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${skirtDetails}
        ${pocketSlits}
      </g>
    `;
  }

  // Relaxed wider City-Pop trouser drape
  const isShorts = id === 'tailoredShorts';
  const isCropped = id === 'croppedSlacks';
  const isWide = id === 'wideJeans' || id === 'songKuWidePants' || id === 'lanternCuffPants';
  const hemY = isShorts ? kneeY - 44 : isCropped ? ankleY - 22 : ankleY + 4;
  const legW = isWide ? 26 : id === 'cargoPants' ? 23 : 20.5;
  const kneeW = isWide ? 25 : 19.5;

  const lOutHipX = hipCx - rig.hipHalfW - 5;
  const rOutHipX = hipCx + rig.hipHalfW + 4;
  const lKneeX = rig.leftKnee.x;
  const rKneeX = rig.rightKnee.x;
  const lHemX = isShorts ? (rig.leftHipJoint.x + lKneeX) * 0.52 : rig.leftAnkle.x;
  const rHemX = isShorts ? (rig.rightHipJoint.x + rKneeX) * 0.52 : rig.rightAnkle.x;

  const pantsPath = `
    M ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    L ${(hipCx + rig.waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
    C ${(rOutHipX + 2).toFixed(1)} ${(hipY - 8).toFixed(1)}, ${(rOutHipX + 5).toFixed(1)} ${(hipY + 26).toFixed(1)}, ${(rKneeX + kneeW).toFixed(1)} ${(isShorts ? hemY - 10 : kneeY).toFixed(1)}
    L ${(rHemX + legW).toFixed(1)} ${hemY.toFixed(1)}
    Q ${rHemX.toFixed(1)} ${(hemY + 5.5).toFixed(1)} ${(rHemX - legW + 4).toFixed(1)} ${hemY.toFixed(1)}
    L ${(hipCx + 2).toFixed(1)} ${(crotchY + 12).toFixed(1)}
    L ${(lHemX + legW - 4).toFixed(1)} ${hemY.toFixed(1)}
    Q ${lHemX.toFixed(1)} ${(hemY + 5.5).toFixed(1)} ${(lHemX - legW).toFixed(1)} ${hemY.toFixed(1)}
    L ${(lKneeX - kneeW).toFixed(1)} ${(isShorts ? hemY - 10 : kneeY).toFixed(1)}
    C ${(lOutHipX - 5).toFixed(1)} ${(hipY + 26).toFixed(1)}, ${(lOutHipX - 2).toFixed(1)} ${(hipY - 8).toFixed(1)}, ${(hipCx - rig.waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    Z
  `;

  const kneeBreaks = isShorts
    ? ''
    : `
      <path d="M ${(lKneeX - 9).toFixed(1)} ${(kneeY - 2).toFixed(1)} Q ${lKneeX.toFixed(1)} ${(kneeY + 3).toFixed(1)} ${(lKneeX + 8).toFixed(1)} ${(kneeY - 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <path d="M ${(rKneeX - 8).toFixed(1)} ${(kneeY + 1).toFixed(1)} Q ${rKneeX.toFixed(1)} ${(kneeY + 5).toFixed(1)} ${(rKneeX + 9).toFixed(1)} ${kneeY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;

  const cargoPockets =
    id === 'cargoPants'
      ? `
        <rect x="${(lKneeX - kneeW - 1).toFixed(1)}" y="${(kneeY - 56).toFixed(1)}" width="14" height="23" rx="2" fill="${fill}" stroke="${ink}" stroke-width="${dw}"/>
        <rect x="${(rKneeX + kneeW - 13).toFixed(1)}" y="${(kneeY - 56).toFixed(1)}" width="14" height="23" rx="2" fill="${fill}" stroke="${ink}" stroke-width="${dw}"/>
      `
      : '';

  const suspenders =
    id === 'pleatedTrouserSuspenders'
      ? `
        <line x1="${(hipCx - 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.leftShoulder.x + 15).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <line x1="${(hipCx + 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.rightShoulder.x - 13).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <line x1="${(hipCx - 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.leftShoulder.x + 15).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>
        <line x1="${(hipCx + 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(rig.rightShoulder.x - 13).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>
      `
      : '';

  return `
    <g data-cp="bottoms-pants">
      ${suspenders}
      <path d="${pantsPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(hipCx + 1).toFixed(1)} ${(waistTopY + 6).toFixed(1)} L ${(hipCx + 1).toFixed(1)} ${(crotchY + 4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      <rect x="${(hipCx - rig.waistHalfW - 2).toFixed(1)}" y="${waistTopY.toFixed(1)}" width="${(rig.waistHalfW * 2 + 4).toFixed(1)}" height="9" rx="2" fill="${accent}" stroke="${ink}" stroke-width="${dw}"/>
      ${kneeBreaks}
      ${cargoPockets}
      ${pocketSlits}
    </g>
  `;
}

export function renderCpSocks(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.socks;
  if (id === 'none') return '';

  const sw = palette.strokeWidth * 0.9;
  const ink = palette.ink;
  const fill = palette.accentPrimary.base;
  const trim = palette.accentSecondary.base;

  return `
    <g data-cp="socks">
      ${renderProfile3QLegSock({
        sockId: id,
        knee: rig.leftKnee,
        ankle: rig.leftAnkle,
        rig,
        side: 'left',
        perspective: rig.leftFootMode,
        fill,
        trim,
        stroke: ink,
        strokeWidth: sw,
      })}
      ${renderProfile3QLegSock({
        sockId: id,
        knee: rig.rightKnee,
        ankle: rig.rightAnkle,
        rig,
        side: 'right',
        perspective: rig.rightFootMode,
        fill,
        trim,
        stroke: ink,
        strokeWidth: sw,
      })}
    </g>
  `;
}

export function renderCpShoes(ctx: CpRenderContext): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.shoes;
  const bottomsId = character.parts.bottoms;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const upper = palette.shoesPrimary.base;
  const sole = palette.shoesSecondary.base;

  const isBoot = id === 'chelseaBoots' || id === 'highTops' || id === 'chineseAnkleBoots';
  const isFlat =
    id === 'strappyFlats' ||
    id === 'embroideredFlats' ||
    id === 'buckleMaryJanes' ||
    id === 'qiaoTouShoes';
  const isUpturned = id === 'qiaoTouShoes';

  const drawChunkyShoe = (ankle: Point2D, side: 'left' | 'right') => {
    const footSoleY = resolveFootSoleY(ankle, rig);
    const footMode = side === 'left' ? rig.leftFootMode : rig.rightFootMode;
    const toeReach = side === 'left' ? 27 : 33;
    const heelBack = side === 'left' ? -14 : -13;
    const collarY = isBoot
      ? resolveBootShaftTopY(bottomsId, ankle, ankle.y - 22, rig)
      : isFlat
        ? ankle.y + 6
        : ankle.y - 4;
    const toeTipX = ankle.x + toeReach;
    const toeTipY = isUpturned ? footSoleY - 13 : footSoleY - 7;

    const shoeBody = `
      M ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)}
      L ${(ankle.x + 10).toFixed(1)} ${collarY.toFixed(1)}
      C ${(ankle.x + 16).toFixed(1)} ${(footSoleY - 24).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${(footSoleY - 20).toFixed(1)}, ${toeTipX.toFixed(1)} ${toeTipY.toFixed(1)}
      C ${(toeTipX + 2).toFixed(1)} ${(footSoleY - 1).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${footSoleY.toFixed(1)}, ${(toeTipX - 10).toFixed(1)} ${footSoleY.toFixed(1)}
      L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)}
      C ${(ankle.x + heelBack - 2).toFixed(1)} ${(footSoleY - 2).toFixed(1)}, ${(ankle.x + heelBack - 2).toFixed(1)} ${(footSoleY - 13).toFixed(1)}, ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)}
      Z
    `;

    // Chunky vintage platform/sneaker sole strip
    const soleStrip = `
      <path d="M ${(ankle.x + heelBack).toFixed(1)} ${(footSoleY - 7.5).toFixed(1)} L ${(toeTipX - 1).toFixed(1)} ${(footSoleY - 7.5).toFixed(1)} L ${(toeTipX - 3).toFixed(1)} ${footSoleY.toFixed(1)} L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)} Z" fill="${sole}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
    `;

    let detail = '';
    if (id === 'minimalSneakers' || id === 'highTops') {
      detail = `
        <line x1="${(ankle.x + 4).toFixed(1)}" y1="${(footSoleY - 22).toFixed(1)}" x2="${(ankle.x + 13).toFixed(1)}" y2="${(footSoleY - 20).toFixed(1)}" stroke="${sole}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="${(ankle.x + 8).toFixed(1)}" y1="${(footSoleY - 16).toFixed(1)}" x2="${(ankle.x + 17).toFixed(1)}" y2="${(footSoleY - 14).toFixed(1)}" stroke="${sole}" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (id === 'leatherLoafers' || id === 'oxfordBrogues') {
      detail = `
        <path d="M ${(ankle.x + 1).toFixed(1)} ${(footSoleY - 20).toFixed(1)} Q ${(ankle.x + 10).toFixed(1)} ${(footSoleY - 17).toFixed(1)} ${(ankle.x + 17).toFixed(1)} ${(footSoleY - 20).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      `;
    } else if (id === 'buckleMaryJanes' || id === 'strappyFlats') {
      detail = `
        <line x1="${(ankle.x - 4).toFixed(1)}" y1="${(footSoleY - 18).toFixed(1)}" x2="${(ankle.x + 11).toFixed(1)}" y2="${(footSoleY - 18).toFixed(1)}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="${(ankle.x + 9).toFixed(1)}" cy="${(footSoleY - 18).toFixed(1)}" r="2" fill="${sole}" stroke="${ink}" stroke-width="1.2"/>
      `;
    } else if (id === 'embroideredFlats' || id === 'qiaoTouShoes') {
      detail = `<circle cx="${(toeTipX - 9).toFixed(1)}" cy="${(footSoleY - 12).toFixed(1)}" r="2.7" fill="${sole}" stroke="${ink}" stroke-width="1.2"/>`;
    }

    const liftTransform =
      footMode === 'lifted-pointed'
        ? ` transform="rotate(-16 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"`
        : '';

    return `
      <g data-cp="shoe-${side}"${liftTransform}>
        <path d="${shoeBody}" fill="${upper}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${soleStrip}
        ${detail}
      </g>
    `;
  };

  return `
    <g data-cp="shoes">
      ${drawChunkyShoe(rig.leftAnkle, 'left')}
      ${drawChunkyShoe(rig.rightAnkle, 'right')}
    </g>
  `;
}
