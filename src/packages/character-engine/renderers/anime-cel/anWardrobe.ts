import {
  clampSkirtHemFlare,
  renderAnimeModelShoe,
  renderModelFootSock,
} from '../../geometry/footGeometry';
import {
  buildFusedTorsoGarmentPath,
  buildTailoredSleevePaths,
  computeArmElevation,
  computeSleeveCuffPoint,
  renderSeamlessFrontLimb,
  renderTwoPassFusedGarment,
  solveOpenPanelShoulderSide,
  type TailoredSleevePaths,
} from '../../geometry/garmentFusion';
import {
  hasSleevedOuterwear,
  isSleevelessVestOuterwear,
  shouldKeepInnerSleeveBehindVest,
} from '../../core/capabilities';
import { buildSegmentedLimbPath } from './anRig';
import type { AnimeRenderContext } from './anAnatomy';
import type { FootStanceMode } from '../../types';

function lerpPt(a: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function buildAnInnerSleevePaths(
  side: 'left' | 'right',
  ctx: AnimeRenderContext
): TailoredSleevePaths {
  const { character, rig } = ctx;
  const topId = character.parts.innerTop;
  if (topId === 'knitTank' || topId === 'pipaVestTop') {
    return { fillPath: '', openStrokePath: '' };
  }
  if (hasSleevedOuterwear(character.parts.outerwear)) {
    return { fillPath: '', openStrokePath: '' };
  }

  const isShort = topId === 'crewTee' || topId === 'poloKnit' || topId === 'qipaoStandTop';
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const isUnderVest = isSleevelessVestOuterwear(character.parts.outerwear);
  const keepBehindVest = shouldKeepInnerSleeveBehindVest(topId, character.parts.outerwear);
  const effectiveIsFront = isFront && !keepBehindVest;
  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const shoulderTopTarget = {
    x: shoulder.x + dir * 0.5 - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 0.5 - elev.liftRatio * 3.8,
  };

  return buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length: isShort ? 'short' : 'long',
    rShoulder: rig.armWidth * (isUnderVest ? 0.65 : 0.72),
    rElbow: rig.armWidth * (isShort ? 0.66 : 0.62),
    rWrist: rig.armWidth * (isShort ? 0.64 : 0.5),
    isPuffed: topId === 'victorianLaceBlouse' && !isUnderVest,
    isFront: effectiveIsFront,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
    underVest: isUnderVest,
  });
}

export function renderAnInnerTopSleeve(side: 'left' | 'right', ctx: AnimeRenderContext): string {
  if (
    hasSleevedOuterwear(ctx.character.parts.outerwear) ||
    shouldKeepInnerSleeveBehindVest(ctx.character.parts.innerTop, ctx.character.parts.outerwear)
  ) {
    return '';
  }
  const { fillPath, openStrokePath } = buildAnInnerSleevePaths(side, ctx);
  if (!fillPath) return '';
  const { palette, rig, character, clipPrefix } = ctx;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  let bretonOverlay = '';
  if (character.parts.innerTop === 'bretonStriped') {
    const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
    const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
    const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
    const clipId = `${clipPrefix}-an-breton-sleeve-${side}`;
    const minX = Math.min(shoulder.x, elbow.x, wrist.x) - 28;
    const maxX = Math.max(shoulder.x, elbow.x, wrist.x) + 28;
    const maxY = Math.max(shoulder.y, elbow.y, wrist.y) + 18;
    const lines: string[] = [];
    for (let y = rig.shoulderY + 12; y <= maxY; y += 11) {
      lines.push(
        `<line x1="${minX.toFixed(1)}" y1="${y}" x2="${maxX.toFixed(1)}" y2="${y}" stroke="${palette.topSecondary.base}" stroke-width="3.2" opacity="0.88"/>`
      );
    }
    bretonOverlay = `
      <defs><clipPath id="${clipId}"><path d="${fillPath}"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${lines.join('')}</g>
    `;
  }
  if (isFront) {
    return `<g>
      ${renderSeamlessFrontLimb({
        fillPath,
        openStrokePath,
        fill: palette.topPrimary.base,
        ink: palette.animeInk,
        strokeWidth: palette.strokeWidth,
        interiorMarkup: bretonOverlay,
      })}
    </g>`;
  }
  return `<g>
    <path d="${fillPath}" fill="${palette.topPrimary.base}" stroke="${palette.animeInk}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
    ${bretonOverlay}
    ${bretonOverlay ? `<path d="${fillPath}" fill="none" stroke="${palette.animeInk}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
  </g>`;
}

/**
 * 二次元内搭合体渲染器：
 * 保持腰线微收与赛璐璐硬边折叠阴影，并将处于躯干后侧的手臂袖片做双遍无痕融合。
 */
export function renderAnInnerTopMerged(ctx: AnimeRenderContext): string {
  const { character, rig, palette, clipPrefix } = ctx;
  const topId = character.parts.innerTop;
  const cx = rig.cx;
  const pShift = rig.pelvisShiftX;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.topPrimary.base;
  const shade = palette.topPrimary.dark;
  const trim = palette.topSecondary.base;

  const lShX = rig.leftShoulder.x - 1;
  const rShX = rig.rightShoulder.x + 1;
  const shY = rig.shoulderY + 2;
  const wL = cx + pShift - rig.waistHalfW - 3.5;
  const wR = cx + pShift + rig.waistHalfW + 3.5;
  const hemY = topId === 'knitTank' ? rig.waistY + 12 : rig.waistY + 28;
  const isTank = topId === 'knitTank' || topId === 'pipaVestTop';

  // Crisp anime cel chest fold + side shadow plane
  const celFold = `<path d="M${(wR - 8).toFixed(1)},${(rig.chestY - 14).toFixed(1)} L${(wR - 1).toFixed(1)},${(hemY - 2).toFixed(1)} L${(wR - 12).toFixed(1)},${(hemY + 2).toFixed(1)} Q${(wR - 14).toFixed(1)},${rig.waistY} ${(wR - 8).toFixed(1)},${(rig.chestY - 14).toFixed(1)} Z" fill="${shade}" opacity="0.34"/>`;

  let details = '';
  if (topId === 'knitTank') {
    // Stylish cross-wrap crop top detail (echoing Card C)
    details = `<path d="M${(wL + 2).toFixed(1)},${(rig.chestY + 16).toFixed(1)} Q${cx.toFixed(1)},${(rig.waistY - 12).toFixed(1)} ${(wR - 1).toFixed(1)},${(rig.waistY + 6).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.15" opacity="0.65"/>
      <path d="M${(wR - 2).toFixed(1)},${(rig.chestY + 18).toFixed(1)} Q${cx.toFixed(1)},${(rig.waistY - 6).toFixed(1)} ${(wL + 1).toFixed(1)},${(rig.waistY + 8).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.15" opacity="0.65"/>`;
  } else if (topId === 'buttonShirt' || topId === 'victorianLaceBlouse') {
    // Crisp anime academy collar + bow ribbon
    details = `<polygon points="${(cx - rig.neckHalfW - 3).toFixed(1)},${(rig.neckBaseY + 2).toFixed(1)} ${(cx - 2).toFixed(1)},${(rig.neckBaseY + 24).toFixed(1)} ${(cx - 19).toFixed(1)},${(rig.neckBaseY + 22).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>
      <polygon points="${(cx + rig.neckHalfW + 3).toFixed(1)},${(rig.neckBaseY + 2).toFixed(1)} ${(cx + 2).toFixed(1)},${(rig.neckBaseY + 24).toFixed(1)} ${(cx + 19).toFixed(1)},${(rig.neckBaseY + 22).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round"/>
      <line x1="${cx.toFixed(1)}" y1="${(rig.neckBaseY + 22).toFixed(1)}" x2="${(cx + pShift * 0.5).toFixed(1)}" y2="${hemY.toFixed(1)}" stroke="${ink}" stroke-width="1.0" opacity="0.55"/>
      <path d="M${cx - 2},${rig.neckBaseY + 24} L${cx - 12},${rig.neckBaseY + 34} L${cx - 5},${rig.neckBaseY + 39} L${cx},${rig.neckBaseY + 27} L${cx + 5},${rig.neckBaseY + 39} L${cx + 12},${rig.neckBaseY + 34} L${cx + 2},${rig.neckBaseY + 24} Z" fill="${trim}" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${rig.neckBaseY + 24}" r="3.2" fill="${trim}" stroke="${ink}" stroke-width="1.15"/>`;
  } else if (topId === 'ribbedTurtleneck') {
    details = `<rect x="${(cx - rig.neckHalfW - 1.5).toFixed(1)}" y="${(rig.neckBaseY - 12).toFixed(1)}" width="${(rig.neckHalfW * 2 + 3).toFixed(1)}" height="17" rx="3" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`;
  } else if (
    topId === 'mandarinCollarTop' ||
    topId === 'qipaoStandTop' ||
    topId === 'songCrossCollarTop' ||
    topId === 'zhongshanShirt'
  ) {
    // Stylized Neo-Chinese anime stand collar + diagonal frog closure
    details = `<rect x="${(cx - rig.neckHalfW - 1).toFixed(1)}" y="${(rig.neckBaseY - 8).toFixed(1)}" width="${(rig.neckHalfW * 2 + 2).toFixed(1)}" height="12" rx="2.5" fill="${fill}" stroke="${ink}" stroke-width="1.25"/>
      <path d="M${cx.toFixed(1)},${(rig.neckBaseY + 4).toFixed(1)} Q${(cx + 12).toFixed(1)},${(rig.shoulderY + 14).toFixed(1)} ${(wR - 2).toFixed(1)},${(rig.chestY + 12).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="${(cx + 6).toFixed(1)}" cy="${(rig.shoulderY + 12).toFixed(1)}" r="2.1" fill="${trim}" stroke="${ink}" stroke-width="0.9"/>
      <circle cx="${(cx + 15).toFixed(1)}" cy="${(rig.shoulderY + 24).toFixed(1)}" r="2.1" fill="${trim}" stroke="${ink}" stroke-width="0.9"/>`;
  } else if (topId === 'relaxedHoodie') {
    details = `<path d="M${(cx - 18).toFixed(1)},${(rig.neckBaseY + 2).toFixed(1)} Q${cx.toFixed(1)},${(rig.neckBaseY + 22).toFixed(1)} ${(cx + 18).toFixed(1)},${(rig.neckBaseY + 2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.35"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(rig.neckBaseY + 12).toFixed(1)}" x2="${(cx - 6).toFixed(1)}" y2="${(rig.chestY + 14).toFixed(1)}" stroke="${trim}" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="${(cx + 5).toFixed(1)}" y1="${(rig.neckBaseY + 12).toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${(rig.chestY + 14).toFixed(1)}" stroke="${trim}" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  if (isTank) {
    const tankPath = `M${(cx - 16).toFixed(1)},${(shY - 2).toFixed(1)}
       L${(cx - 10).toFixed(1)},${(shY + 18).toFixed(1)}
       Q${cx.toFixed(1)},${(shY + 26).toFixed(1)} ${(cx + 10).toFixed(1)},${(shY + 18).toFixed(1)}
       L${(cx + 16).toFixed(1)},${(shY - 2).toFixed(1)}
       L${(cx + 23).toFixed(1)},${(shY + 1).toFixed(1)}
       C${(rShX - 4).toFixed(1)},${(rig.chestY - 2).toFixed(1)} ${(wR + 1).toFixed(1)},${(rig.waistY - 10).toFixed(1)} ${wR.toFixed(1)},${hemY.toFixed(1)}
       Q${(cx + pShift).toFixed(1)},${(hemY + 5).toFixed(1)} ${wL.toFixed(1)},${hemY.toFixed(1)}
       C${(wL - 1).toFixed(1)},${(rig.waistY - 10).toFixed(1)} ${(lShX + 4).toFixed(1)},${(rig.chestY - 2).toFixed(1)} ${(cx - 23).toFixed(1)},${(shY + 1).toFixed(1)} Z`;

    return `<g>
      <path d="${tankPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${celFold}
      ${details}
    </g>`;
  }

  const backSleevePaths: string[] = [];
  const keepBehindVest = shouldKeepInnerSleeveBehindVest(topId, character.parts.outerwear);
  if (!hasSleevedOuterwear(character.parts.outerwear)) {
    if (!rig.leftArmFront || keepBehindVest) {
      const p = buildAnInnerSleevePaths('left', ctx).fillPath;
      if (p) backSleevePaths.push(p);
    }
    if (!rig.rightArmFront || keepBehindVest) {
      const p = buildAnInnerSleevePaths('right', ctx).fillPath;
      if (p) backSleevePaths.push(p);
    }
  }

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
    hipHalfW: rig.waistHalfW + 3.5,
    pelvisShiftX: rig.pelvisShiftX,
    shoulderTiltY: rig.shoulderTiltY,
    hipTiltY: rig.hipTiltY,
    leftShoulder: rig.leftShoulder,
    rightShoulder: rig.rightShoulder,
    leftElbow: rig.leftElbow,
    rightElbow: rig.rightElbow,
    leftArmFront: rig.leftArmFront,
    rightArmFront: rig.rightArmFront,
    hemOffset: hemY - rig.hipY,
    flare: 0,
    shoulderOutset: 0.5,
    armpitDrop: 14,
  });

  let stripesInterior = '';
  if (topId === 'bretonStriped') {
    const clipId = `${clipPrefix}-an-breton-clip`;
    const lines: string[] = [];
    for (let y = rig.shoulderY + 12; y < hemY - 2; y += 11) {
      lines.push(
        `<line x1="${(cx - 95).toFixed(1)}" y1="${y}" x2="${(cx + 95).toFixed(1)}" y2="${y}" stroke="${trim}" stroke-width="3.2" opacity="0.88"/>`
      );
    }
    const unionPaths = [...backSleevePaths, torso.path]
      .map((d) => `<path d="${d}"/>`)
      .join('');
    stripesInterior = `
      <defs><clipPath id="${clipId}">${unionPaths}</clipPath></defs>
      <g clip-path="url(#${clipId})">${lines.join('')}</g>
    `;
  }

  return `<g>
    ${renderTwoPassFusedGarment({
      backSleevePaths,
      torsoPaths: [torso.path],
      fill,
      ink,
      strokeWidth: sw,
      detailStrokeWidth: palette.detailStrokeWidth,
      underarmCreasePaths: torso.underarmCreasePaths,
      interiorOverlayMarkup: `${stripesInterior}${celFold}`,
      foregroundDetailsMarkup: details,
    })}
  </g>`;
}

export function renderAnOuterwearBack(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const outId = character.parts.outerwear;
  if (outId === 'none' || outId === 'chineseBijiVest' || outId === 'mingBijiaLong') return '';

  const cx = rig.cx + rig.pelvisShiftX * 0.5;
  const isLong =
    outId === 'longTrench' ||
    outId === 'capeCoat' ||
    outId === 'songBeizi' ||
    outId === 'tweedHerringboneCoat';
  const hemY = isLong ? rig.kneeY - 22 : rig.waistY + 18;
  const halfW = isLong ? rig.hipHalfW + 17 : rig.waistHalfW + 14;

  return `<path d="M${(rig.leftShoulder.x - 4).toFixed(1)},${(rig.shoulderY + 2).toFixed(1)}
    L${(cx - halfW).toFixed(1)},${hemY.toFixed(1)}
    Q${cx.toFixed(1)},${(hemY + 7).toFixed(1)} ${(cx + halfW).toFixed(1)},${hemY.toFixed(1)}
    L${(rig.rightShoulder.x + 4).toFixed(1)},${(rig.shoulderY + 2).toFixed(1)} Z"
    fill="${palette.outerPrimary.dark}" stroke="${palette.animeInk}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>`;
}

function buildAnOuterSleeveShape(
  side: 'left' | 'right',
  ctx: AnimeRenderContext
): { path: string; openStrokePath: string; detailMarkup: string } {
  const { character, rig, palette } = ctx;
  const outId = character.parts.outerwear;
  if (outId === 'none' || outId === 'chineseBijiVest' || outId === 'mingBijiaLong') {
    return { path: '', openStrokePath: '', detailMarkup: '' };
  }

  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const elbow = side === 'left' ? rig.leftElbow : rig.rightElbow;
  const wrist = side === 'left' ? rig.leftWrist : rig.rightWrist;
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  const ink = palette.animeInk;

  // Voluminous blouson/cropped utility jacket sleeves (echoing Card C's pleated oversized bomber/utility sleeves!)
  const isBlouson =
    outId === 'denimJacket' ||
    outId === 'motoJacket' ||
    outId === 'windbreakerParka' ||
    outId === 'quiltedChineseCoat';
  const isCropped =
    outId === 'denimJacket' || outId === 'motoJacket' || outId === 'windbreakerParka';
  const end = computeSleeveCuffPoint(shoulder, elbow, wrist, 'long');
  const wTop = rig.armWidth * (isBlouson ? 1.15 : 0.88);
  const wMid = rig.armWidth * (isBlouson ? 1.24 : 0.82);
  const wEnd = rig.armWidth * (isBlouson ? 0.82 : 0.72);
  const elev = computeArmElevation(shoulder, elbow, side);
  const dir = side === 'left' ? -1 : 1;
  const outset = isCropped ? 5.5 : 4.0;
  const shoulderTopTarget = {
    x: shoulder.x + dir * outset - dir * elev.liftRatio * 2.8,
    y: rig.shoulderY + 2 - rig.shoulderTiltY * (side === 'left' ? 0.5 : -0.5) + 1.5 - elev.liftRatio * 3.8,
  };

  const { fillPath: path, openStrokePath } = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist,
    length: 'long',
    rShoulder: wTop,
    rElbow: wMid,
    rWrist: wEnd,
    isFront,
    side,
    torsoCenterX: rig.cx,
    shoulderTopTarget,
  });

  // 精致二次元蓬松短夹克/外套袖：袖口罗纹收口随前臂真实方向旋转，不水平写死
  const faDx = end.x - elbow.x;
  const faDy = end.y - elbow.y;
  const faLen = Math.hypot(faDx, faDy) || 1;
  const nx = -faDy / faLen;
  const ny = faDx / faLen;
  const ux = faDx / faLen;
  const uy = faDy / faLen;
  const cuffSpan = wEnd * 0.78;
  const cuffBaseX = end.x - ux * 4;
  const cuffBaseY = end.y - uy * 4;

  const detailMarkup = `
    ${
      elev.liftRatio < 0.28
        ? `<path d="M${(elbow.x - 4.5).toFixed(1)},${(elbow.y - 1.5).toFixed(1)} Q${elbow.x.toFixed(1)},${(elbow.y + 4).toFixed(1)} ${(elbow.x + 4.5).toFixed(1)},${(elbow.y - 1).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.05" stroke-linecap="round" opacity="0.68"/>`
        : ''
    }
    <path d="M${(cuffBaseX - nx * cuffSpan).toFixed(1)},${(cuffBaseY - ny * cuffSpan).toFixed(1)} L${(cuffBaseX + nx * cuffSpan).toFixed(1)},${(cuffBaseY + ny * cuffSpan).toFixed(1)}" fill="none" stroke="${palette.outerSecondary.base}" stroke-width="2.0" stroke-linecap="round" opacity="0.82"/>
  `;

  return { path, openStrokePath, detailMarkup };
}

export function renderAnOuterwearSleeve(side: 'left' | 'right', ctx: AnimeRenderContext): string {
  const { palette, rig } = ctx;
  const shape = buildAnOuterSleeveShape(side, ctx);
  if (!shape.path) return '';
  const isFront = side === 'left' ? rig.leftArmFront : rig.rightArmFront;
  if (isFront) {
    return `<g>
      ${renderSeamlessFrontLimb({
        fillPath: shape.path,
        openStrokePath: shape.openStrokePath,
        fill: palette.outerPrimary.base,
        ink: palette.animeInk,
        strokeWidth: palette.strokeWidth,
        foregroundMarkup: shape.detailMarkup,
      })}
    </g>`;
  }
  return `<g>
    <path d="${shape.path}" fill="${palette.outerPrimary.base}" stroke="${palette.animeInk}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
    ${shape.detailMarkup}
  </g>`;
}

/**
 * 二次元外套合体前片渲染器：
 * 通过动态肩袖融合把背侧外套袖无缝合并到前后片大轮廓中，消除任何腋下割裂与平齐袖缝。
 */
export function renderAnOuterwearMergedFront(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const outId = character.parts.outerwear;
  if (outId === 'none') return '';

  const cx = rig.cx;
  const pShift = rig.pelvisShiftX;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.outerPrimary.base;
  const shade = palette.outerPrimary.dark;
  const trim = palette.outerSecondary.base;

  const isLong =
    outId === 'longTrench' ||
    outId === 'capeCoat' ||
    outId === 'songBeizi' ||
    outId === 'tweedHerringboneCoat';
  const isCropped =
    outId === 'denimJacket' || outId === 'motoJacket' || outId === 'windbreakerParka';

  const hemY = isLong ? rig.kneeY - 26 : isCropped ? rig.waistY + 6 : rig.hipY + 12;
  const lHemX = cx + pShift - (isLong ? rig.hipHalfW + 15 : rig.waistHalfW + 15);
  const rHemX = cx + pShift + (isLong ? rig.hipHalfW + 15 : rig.waistHalfW + 15);
  const gapL = cx + pShift - (isCropped ? 9.5 : 8);
  const gapR = cx + pShift + (isCropped ? 9.5 : 8);

  const isVest = isSleevelessVestOuterwear(outId);
  const vestShoulderOutset = isVest ? -1.0 : isCropped ? 5.5 : 4.0;
  const leftRes = solveOpenPanelShoulderSide({
    side: 'left',
    neckEdge: { x: cx - rig.neckHalfW - 3, y: rig.neckBaseY + 1 },
    shoulder: rig.leftShoulder,
    elbow: rig.leftElbow,
    baseShoulderTopY: rig.shoulderY + 2 - rig.shoulderTiltY * 0.5,
    chestEdgeX: cx - rig.chestHalfW - 2.5 + pShift * 0.2,
    chestY: rig.chestY,
    armFront: rig.leftArmFront,
    shoulderOutset: vestShoulderOutset,
    baseArmpitDrop: 14,
  });
  const rightRes = solveOpenPanelShoulderSide({
    side: 'right',
    neckEdge: { x: cx + rig.neckHalfW + 3, y: rig.neckBaseY + 1 },
    shoulder: rig.rightShoulder,
    elbow: rig.rightElbow,
    baseShoulderTopY: rig.shoulderY + 2 + rig.shoulderTiltY * 0.5,
    chestEdgeX: cx + rig.chestHalfW + 2.5 + pShift * 0.2,
    chestY: rig.chestY,
    armFront: rig.rightArmFront,
    shoulderOutset: vestShoulderOutset,
    baseArmpitDrop: 14,
  });

  // Left & right open front jacket panels with dynamic shoulder-armhole fusion
  const leftPanel = `M${(cx - rig.neckHalfW - 3).toFixed(1)},${(rig.neckBaseY + 1).toFixed(1)}
    Q${leftRes.shoulderCap.x.toFixed(1)},${leftRes.shoulderCap.y.toFixed(1)} ${leftRes.shoulderApex.x.toFixed(1)},${leftRes.shoulderApex.y.toFixed(1)}
    C${leftRes.underarmEntry.x.toFixed(1)},${leftRes.underarmEntry.y.toFixed(1)} ${leftRes.armpitPivot.x.toFixed(1)},${(leftRes.armpitPivot.y - 2).toFixed(1)} ${leftRes.armpitPivot.x.toFixed(1)},${leftRes.armpitPivot.y.toFixed(1)}
    L${lHemX.toFixed(1)},${hemY.toFixed(1)}
    L${gapL.toFixed(1)},${hemY.toFixed(1)}
    L${(cx - 10).toFixed(1)},${(rig.shoulderY + 16).toFixed(1)} Z`;

  const rightPanel = `M${(cx + rig.neckHalfW + 3).toFixed(1)},${(rig.neckBaseY + 1).toFixed(1)}
    Q${rightRes.shoulderCap.x.toFixed(1)},${rightRes.shoulderCap.y.toFixed(1)} ${rightRes.shoulderApex.x.toFixed(1)},${rightRes.shoulderApex.y.toFixed(1)}
    C${rightRes.underarmEntry.x.toFixed(1)},${rightRes.underarmEntry.y.toFixed(1)} ${rightRes.armpitPivot.x.toFixed(1)},${(rightRes.armpitPivot.y - 2).toFixed(1)} ${rightRes.armpitPivot.x.toFixed(1)},${rightRes.armpitPivot.y.toFixed(1)}
    L${rHemX.toFixed(1)},${hemY.toFixed(1)}
    L${gapR.toFixed(1)},${hemY.toFixed(1)}
    L${(cx + 10).toFixed(1)},${(rig.shoulderY + 16).toFixed(1)} Z`;

  const backSleevePaths: string[] = [];
  const backDetails: string[] = [];
  if (!rig.leftArmFront) {
    const l = buildAnOuterSleeveShape('left', ctx);
    if (l.path) backSleevePaths.push(l.path);
    if (l.detailMarkup) backDetails.push(l.detailMarkup);
  }
  if (!rig.rightArmFront) {
    const r = buildAnOuterSleeveShape('right', ctx);
    if (r.path) backSleevePaths.push(r.path);
    if (r.detailMarkup) backDetails.push(r.detailMarkup);
  }

  // Crisp lapel / collar + signature Card C contrast piping & chest flap pockets on cropped utility jacket
  const collar = `<polygon points="${(cx - rig.neckHalfW - 3).toFixed(1)},${(rig.neckBaseY + 1).toFixed(1)} ${(cx - 28).toFixed(1)},${(rig.shoulderY + 15).toFixed(1)} ${(cx - 12).toFixed(1)},${(rig.shoulderY + 25).toFixed(1)} ${(cx - 9).toFixed(1)},${(rig.neckBaseY + 10).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <polygon points="${(cx + rig.neckHalfW + 3).toFixed(1)},${(rig.neckBaseY + 1).toFixed(1)} ${(cx + 28).toFixed(1)},${(rig.shoulderY + 15).toFixed(1)} ${(cx + 12).toFixed(1)},${(rig.shoulderY + 25).toFixed(1)} ${(cx + 9).toFixed(1)},${(rig.neckBaseY + 10).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  const pocketsAndTrim = isCropped
    ? `<path d="M${lHemX.toFixed(1)},${(hemY - 3.2).toFixed(1)} L${gapL.toFixed(1)},${(hemY - 3.2).toFixed(1)} L${(cx - 10).toFixed(1)},${(rig.shoulderY + 16).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linejoin="round"/>
       <path d="M${rHemX.toFixed(1)},${(hemY - 3.2).toFixed(1)} L${gapR.toFixed(1)},${(hemY - 3.2).toFixed(1)} L${(cx + 10).toFixed(1)},${(rig.shoulderY + 16).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linejoin="round"/>
       <rect x="${(cx - 32).toFixed(1)}" y="${(rig.chestY - 2).toFixed(1)}" width="16" height="17" rx="1.8" fill="${fill}" stroke="${ink}" stroke-width="1.15"/>
       <path d="M${(cx - 32).toFixed(1)},${(rig.chestY + 4).toFixed(1)} L${(cx - 16).toFixed(1)},${(rig.chestY + 4).toFixed(1)}" stroke="${ink}" stroke-width="1.1"/>
       <rect x="${(cx + 16).toFixed(1)}" y="${(rig.chestY - 2).toFixed(1)}" width="16" height="17" rx="1.8" fill="${fill}" stroke="${ink}" stroke-width="1.15"/>
       <path d="M${(cx + 16).toFixed(1)},${(rig.chestY + 4).toFixed(1)} L${(cx + 32).toFixed(1)},${(rig.chestY + 4).toFixed(1)}" stroke="${ink}" stroke-width="1.1"/>`
    : `<line x1="${(gapL + 2).toFixed(1)}" y1="${(rig.chestY + 6).toFixed(1)}" x2="${(gapL + 2).toFixed(1)}" y2="${(hemY - 12).toFixed(1)}" stroke="${shade}" stroke-width="2.2" opacity="0.45"/>
       <circle cx="${(gapR + 7).toFixed(1)}" cy="${(rig.waistY - 8).toFixed(1)}" r="2.2" fill="${trim}" stroke="${ink}" stroke-width="0.95"/>
       <circle cx="${(gapR + 7).toFixed(1)}" cy="${(rig.waistY + 10).toFixed(1)}" r="2.2" fill="${trim}" stroke="${ink}" stroke-width="0.95"/>`;

  return `<g>
    ${renderTwoPassFusedGarment({
      backSleevePaths,
      torsoPaths: [leftPanel, rightPanel],
      fill,
      ink,
      strokeWidth: sw,
      detailStrokeWidth: palette.detailStrokeWidth,
      underarmCreasePaths: [leftRes.underarmCreasePath, rightRes.underarmCreasePath].filter(Boolean),
      foregroundDetailsMarkup: `${pocketsAndTrim}${collar}${backDetails.join('')}`,
    })}
  </g>`;
}

export function renderAnBottoms(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const botId = character.parts.bottoms;
  const cx = rig.cx + rig.pelvisShiftX;
  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const fill = palette.bottomsPrimary.base;
  const shade = palette.bottomsPrimary.dark;
  const trim = palette.bottomsSecondary.base;
  const waistY = rig.waistY + 2;
  const wHalf = rig.waistHalfW + 3.2;

  const pocketSlits = [
    rig.leftHandMode === 'pocket'
      ? `<line x1="${(rig.leftWrist.x - 4).toFixed(1)}" y1="${(rig.leftWrist.y - 4).toFixed(1)}" x2="${(rig.leftWrist.x + 5).toFixed(1)}" y2="${(rig.leftWrist.y + 10.5).toFixed(1)}" stroke="${ink}" stroke-width="1.25" stroke-linecap="round"/>`
      : '',
    rig.rightHandMode === 'pocket'
      ? `<line x1="${(rig.rightWrist.x + 4).toFixed(1)}" y1="${(rig.rightWrist.y - 4).toFixed(1)}" x2="${(rig.rightWrist.x - 5).toFixed(1)}" y2="${(rig.rightWrist.y + 10.5).toFixed(1)}" stroke="${ink}" stroke-width="1.25" stroke-linecap="round"/>`
      : '',
  ].join('');

  const isSkirt =
    botId === 'pleatedMidi' ||
    botId === 'pencilSkirt' ||
    botId === 'mamianSkirt' ||
    botId === 'qiPaoSlitSkirt';

  if (isSkirt) {
    const isMini = botId === 'pencilSkirt';
    const isPleated = botId === 'pleatedMidi' || botId === 'mamianSkirt';
    const hemY = isMini
      ? rig.crotchY + 42
      : botId === 'pleatedMidi'
        ? rig.crotchY + 54
        : rig.kneeY + 34;
    const baseFlare = isMini ? rig.hipHalfW + 6 : isPleated ? rig.hipHalfW + 17 : rig.hipHalfW + 11;
    // 动态校验裙摆宽度，确保二次元错膝/外展站姿下双膝与双踝均不穿出中长裙摆
    const flare = clampSkirtHemFlare({
      hipCx: cx,
      hipHalfW: 0,
      baseFlare,
      rig,
      isLongSkirt: !isMini,
    });

    // Crisp anime thigh cast shadow right underneath skirt hem
    const thighShadow = `<rect x="${(cx - flare + 6).toFixed(1)}" y="${(hemY - 1).toFixed(1)}" width="${((flare - 6) * 2).toFixed(1)}" height="9" rx="3" fill="${palette.skinCelShadow}" opacity="0.52"/>`;

    const skirtD = `M${(cx - wHalf).toFixed(1)},${waistY}
      L${(cx + wHalf).toFixed(1)},${waistY}
      C${(cx + rig.hipHalfW + 3).toFixed(1)},${(rig.hipY + 2).toFixed(1)} ${(cx + flare).toFixed(1)},${(hemY - 18).toFixed(1)} ${(cx + flare).toFixed(1)},${hemY.toFixed(1)}
      Q${cx.toFixed(1)},${(hemY + 7).toFixed(1)} ${(cx - flare).toFixed(1)},${hemY.toFixed(1)}
      C${(cx - flare).toFixed(1)},${(hemY - 18).toFixed(1)} ${(cx - rig.hipHalfW - 3).toFixed(1)},${(rig.hipY + 2).toFixed(1)} ${(cx - wHalf).toFixed(1)},${waistY} Z`;

    const pleats: string[] = [];
    if (isPleated) {
      const count = 6;
      for (let i = -2; i <= 2; i += 1) {
        const topX = cx + (i / count) * wHalf * 1.9;
        const botX = cx + (i / count) * flare * 2.0;
        pleats.push(
          `<polygon points="${topX.toFixed(1)},${(waistY + 12).toFixed(1)} ${(botX - 4.5).toFixed(1)},${(hemY + 2).toFixed(1)} ${(botX + 1.5).toFixed(1)},${(hemY + 3).toFixed(1)}" fill="${shade}" opacity="0.34"/>`,
          `<line x1="${topX.toFixed(1)}" y1="${(waistY + 11).toFixed(1)}" x2="${botX.toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${ink}" stroke-width="1.0" opacity="0.68"/>`
        );
      }
      if (botId === 'pleatedMidi') {
        pleats.push(
          `<path d="M${(cx - flare + 3).toFixed(1)},${(hemY - 9).toFixed(1)} Q${cx.toFixed(1)},${(hemY - 2).toFixed(1)} ${(cx + flare - 3).toFixed(1)},${(hemY - 9).toFixed(1)}" fill="none" stroke="${trim}" stroke-width="2.4" opacity="0.88"/>`
        );
      }
    } else {
      // Sleek A-line mini skirt pocket & center seam (echoing Card C)
      pleats.push(
        `<line x1="${cx.toFixed(1)}" y1="${(waistY + 11).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(hemY + 3).toFixed(1)}" stroke="${ink}" stroke-width="0.95" opacity="0.52"/>`,
        `<path d="M${(cx + flare - 14).toFixed(1)},${(waistY + 18).toFixed(1)} L${(cx + flare - 2).toFixed(1)},${(hemY - 2).toFixed(1)} L${(cx + flare - 14).toFixed(1)},${(hemY + 1).toFixed(1)} Z" fill="${shade}" opacity="0.28"/>`
      );
    }

    return `<g>
      ${thighShadow}
      <path d="${skirtD}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${pleats.join('')}
      ${pocketSlits}
      <rect x="${(cx - wHalf).toFixed(1)}" y="${waistY}" width="${(wHalf * 2).toFixed(1)}" height="10" rx="1.5" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <rect x="${(cx - 5).toFixed(1)}" y="${(waistY + 1.5).toFixed(1)}" width="10" height="7" rx="1.2" fill="${trim}" stroke="${ink}" stroke-width="0.95"/>
    </g>`;
  }

  // Shorts or Trousers
  const isShorts = botId === 'tailoredShorts';
  const isWide = botId === 'wideJeans' || botId === 'songKuWidePants' || botId === 'cargoPants';
  const isCropped = botId === 'croppedSlacks';

  const endRatio = isShorts ? 0.34 : isCropped ? 0.86 : 0.99;
  const leftEnd = isShorts
    ? lerpPt(rig.leftHipJoint, rig.leftKnee, 0.56)
    : lerpPt(rig.leftKnee, rig.leftAnkle, endRatio);
  const rightEnd = isShorts
    ? lerpPt(rig.rightHipJoint, rig.rightKnee, 0.56)
    : lerpPt(rig.rightKnee, rig.rightAnkle, endRatio);

  const lWTop = rig.thighHalfW + 3.2;
  const lWMid = isWide ? rig.thighHalfW + 3.0 : rig.calfHalfW + 4.4;
  const lWEnd = isShorts ? rig.thighHalfW + 1.8 : isWide ? rig.thighHalfW + 3.5 : rig.calfHalfW + 3.0;

  const leftLegD = isShorts
    ? buildSegmentedLimbPath(rig.leftHipJoint, lerpPt(rig.leftHipJoint, leftEnd, 0.5), leftEnd, lWTop, lWTop, lWEnd)
    : buildSegmentedLimbPath(rig.leftHipJoint, rig.leftKnee, leftEnd, lWTop, lWMid, lWEnd);
  const rightLegD = isShorts
    ? buildSegmentedLimbPath(rig.rightHipJoint, lerpPt(rig.rightHipJoint, rightEnd, 0.5), rightEnd, lWTop, lWTop, lWEnd)
    : buildSegmentedLimbPath(rig.rightHipJoint, rig.rightKnee, rightEnd, lWTop, lWMid, lWEnd);

  const pelvisD = `M${(cx - wHalf).toFixed(1)},${waistY}
    L${(cx + wHalf).toFixed(1)},${waistY}
    L${(cx + rig.hipHalfW + 3).toFixed(1)},${(rig.hipY + 10).toFixed(1)}
    L${cx.toFixed(1)},${(rig.crotchY + 8).toFixed(1)}
    L${(cx - rig.hipHalfW - 3).toFixed(1)},${(rig.hipY + 10).toFixed(1)} Z`;

  return `<g>
    <path d="${leftLegD}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${rightLegD}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="${pelvisD}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${pocketSlits}
    <rect x="${(cx - wHalf).toFixed(1)}" y="${waistY}" width="${(wHalf * 2).toFixed(1)}" height="9.5" rx="1.5" fill="${trim}" stroke="${ink}" stroke-width="${sw}"/>
    <line x1="${cx.toFixed(1)}" y1="${(waistY + 10).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(rig.crotchY + 3).toFixed(1)}" stroke="${ink}" stroke-width="1.05" opacity="0.65"/>
  </g>`;
}

export function renderAnSocks(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const sockId = character.parts.socks;
  if (sockId === 'none') return '';

  const sw = palette.strokeWidth;
  const ink = palette.animeInk;
  const isKnee = sockId === 'kneeSocks';
  const fill = isKnee ? palette.bottomsSecondary.base : '#F4F0E8';
  const shade = isKnee ? palette.bottomsSecondary.dark : '#DDD6CA';

  const drawSock = (
    knee: { x: number; y: number },
    ankle: { x: number; y: number },
    perspective: FootStanceMode
  ) => {
    const start = lerpPt(knee, ankle, isKnee ? 0.24 : 0.58);
    const mid = lerpPt(start, ankle, 0.55);
    const wTop = isKnee ? rig.calfHalfW + 1.8 : rig.calfHalfW + 1.6;
    const wBot = rig.calfHalfW * 0.68 + (isKnee ? 1.2 : 2.2);
    const d = buildSegmentedLimbPath(start, mid, { x: ankle.x, y: ankle.y + 3 }, wTop, wBot, wBot);

    // 脚背袜套顺着 3/4 裸足轮廓延伸进浅口玛丽珍/板鞋内部，杜绝脚踝与鞋口间的露肤断层
    const footSock = renderModelFootSock({
      ankle,
      rig,
      perspective,
      fill,
      stroke: ink,
      strokeWidth: sw,
    });

    const ribPos1 = lerpPt(start, ankle, 0.45);
    const ribPos2 = lerpPt(start, ankle, 0.72);
    const ribPos3 = lerpPt(start, ankle, 0.9);
    const ribs = !isKnee
      ? `<path d="M${(ribPos1.x - wBot + 1).toFixed(1)},${ribPos1.y.toFixed(1)} Q${ribPos1.x.toFixed(1)},${(ribPos1.y + 3.5).toFixed(1)} ${(ribPos1.x + wBot - 1).toFixed(1)},${ribPos1.y.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.05" opacity="0.62"/>
         <path d="M${(ribPos2.x - wBot + 0.5).toFixed(1)},${ribPos2.y.toFixed(1)} Q${ribPos2.x.toFixed(1)},${(ribPos2.y + 3.5).toFixed(1)} ${(ribPos2.x + wBot - 0.5).toFixed(1)},${ribPos2.y.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.05" opacity="0.62"/>
         <path d="M${(ribPos3.x - wBot).toFixed(1)},${ribPos3.y.toFixed(1)} Q${ribPos3.x.toFixed(1)},${(ribPos3.y + 3.5).toFixed(1)} ${(ribPos3.x + wBot).toFixed(1)},${ribPos3.y.toFixed(1)}" fill="none" stroke="${shade}" stroke-width="2.0" opacity="0.72"/>`
      : `<line x1="${(start.x - wTop + 1).toFixed(1)}" y1="${(start.y + 5).toFixed(1)}" x2="${(start.x + wTop - 1).toFixed(1)}" y2="${(start.y + 5).toFixed(1)}" stroke="#FFFFFF" stroke-width="2.2" opacity="0.88"/>`;

    return `<g>
      ${footSock}
      <path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${ribs}
    </g>`;
  };

  return `<g>${drawSock(rig.leftKnee, rig.leftAnkle, rig.leftFootMode)}${drawSock(rig.rightKnee, rig.rightAnkle, rig.rightFootMode)}</g>`;
}

export function renderAnShoes(ctx: AnimeRenderContext): string {
  const { character, rig, palette } = ctx;
  const shoeId = character.parts.shoes;
  const bottomsId = character.parts.bottoms;

  // 二次元立绘双足 3/4 视角与离地勾脚态自适应
  const leftShoe = renderAnimeModelShoe({
    shoeId,
    bottomsId,
    ankle: rig.leftAnkle,
    rig,
    perspective: rig.leftFootMode,
    primaryBase: palette.shoesPrimary.base,
    primaryDark: palette.shoesPrimary.dark,
    secondaryBase: palette.shoesSecondary.base,
    ink: palette.animeInk,
    strokeWidth: palette.strokeWidth,
  });
  const rightShoe = renderAnimeModelShoe({
    shoeId,
    bottomsId,
    ankle: rig.rightAnkle,
    rig,
    perspective: rig.rightFootMode,
    primaryBase: palette.shoesPrimary.base,
    primaryDark: palette.shoesPrimary.dark,
    secondaryBase: palette.shoesSecondary.base,
    ink: palette.animeInk,
    strokeWidth: palette.strokeWidth,
  });

  return `<g>${leftShoe}${rightShoe}</g>`;
}
