import { resolveBootShaftTopY, resolveFootSoleY } from '../../../geometry/footGeometry';
import { renderAnatomicalHand, type AnatomicalHandMode } from '../../../geometry/handGeometry';
import type { BodySilhouetteId, FigureCharacter, FootStanceMode, Point2D } from '../../../types';
import type { IkRenderContext } from '../ikAnatomy';
import type {
  InkBuildMetrics,
  InkOutfitStyle,
  InkOuterVariant,
  InkPoseGeometry,
  InkTopVariant,
} from './types';

/** 判断色值明度是否偏深（深色墨块衣服需自动切换为高反差米白衣褶线，延续 Open Peeps 视觉标志） */
export function isDarkInkTone(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.3;
}

export function resolveInkBuildMetrics(silhouette: BodySilhouetteId): InkBuildMetrics {
  if (silhouette === 'feminine') {
    return {
      hipScale: 1.12,
      waistScale: 0.98,
      shoulderScale: 0.92,
      legThickness: 1.08,
      armThickness: 0.96,
    };
  }
  if (silhouette === 'athletic') {
    return {
      hipScale: 0.98,
      waistScale: 1.1,
      shoulderScale: 1.14,
      legThickness: 1.06,
      armThickness: 1.12,
    };
  }
  return {
    hipScale: 1.0,
    waistScale: 1.0,
    shoulderScale: 1.0,
    legThickness: 1.0,
    armThickness: 1.0,
  };
}

export function resolveInkOutfitStyle(character: FigureCharacter): InkOutfitStyle {
  const { innerTop, outerwear, bottoms } = character.parts;

  let topVariant: InkTopVariant = 'crew';
  if (innerTop === 'knitTank' || innerTop === 'pipaVestTop') topVariant = 'sleeveless';
  else if (innerTop === 'ribbedTurtleneck') topVariant = 'turtleneck';
  else if (innerTop === 'buttonShirt' || innerTop === 'zhongshanShirt' || innerTop === 'poloKnit')
    topVariant = 'shirt';
  else if (innerTop === 'bretonStriped') topVariant = 'breton';
  else if (innerTop === 'relaxedHoodie') topVariant = 'hoodie';
  else if (innerTop === 'mandarinCollarTop' || innerTop === 'qipaoStandTop')
    topVariant = 'chineseStand';
  else if (innerTop === 'songCrossCollarTop' || innerTop === 'mingAoShirt')
    topVariant = 'chineseCross';
  else if (innerTop === 'victorianLaceBlouse') topVariant = 'lace';

  let outerVariant: InkOuterVariant = 'none';
  if (outerwear === 'tailoredBlazer') outerVariant = 'openBlazer';
  else if (
    outerwear === 'longTrench' ||
    outerwear === 'capeCoat' ||
    outerwear === 'tweedHerringboneCoat'
  ) {
    outerVariant = 'openLongCoat';
  } else if (
    outerwear === 'motoJacket' ||
    outerwear === 'denimJacket' ||
    outerwear === 'windbreakerParka' ||
    outerwear === 'knitCardigan'
  ) {
    outerVariant = outerwear === 'knitCardigan' ? 'openBlazer' : 'croppedJacket';
  } else if (outerwear === 'chineseWrapCoat' || outerwear === 'songBeizi' || outerwear === 'mingPifeng') {
    outerVariant = 'chineseLongCoat';
  } else if (outerwear === 'tangJacket' || outerwear === 'quiltedChineseCoat') {
    outerVariant = 'chineseJacket';
  } else if (outerwear === 'chineseBijiVest' || outerwear === 'mingBijiaLong') {
    outerVariant = 'vest';
  }

  let bottomVariant: InkOutfitStyle['bottomVariant'] = 'pants';
  if (bottoms === 'pleatedMidi' || bottoms === 'pencilSkirt') {
    bottomVariant = bottoms === 'pencilSkirt' ? 'skirtMini' : 'skirtLong';
  } else if (
    bottoms === 'mamianSkirt' ||
    bottoms === 'qiPaoSlitSkirt' ||
    bottoms === 'mingMamianLong'
  ) {
    bottomVariant = 'skirtLong';
  } else if (bottoms === 'tailoredShorts') {
    bottomVariant = 'shorts';
  } else if (bottoms === 'croppedSlacks') {
    bottomVariant = 'croppedPants';
  } else if (
    bottoms === 'wideJeans' ||
    bottoms === 'songKuWidePants' ||
    bottoms === 'lanternCuffPants'
  ) {
    bottomVariant = 'widePants';
  }

  return {
    topVariant,
    isShortSleeve:
      innerTop === 'crewTee' || innerTop === 'poloKnit' || innerTop === 'qipaoStandTop',
    isWideSleeveTop: innerTop === 'songCrossCollarTop' || innerTop === 'mingAoShirt',
    isLongHemTop:
      innerTop === 'mingAoShirt' ||
      innerTop === 'songCrossCollarTop' ||
      innerTop === 'mandarinCollarTop' ||
      innerTop === 'qipaoStandTop' ||
      innerTop === 'zhongshanShirt',
    outerVariant,
    isWideSleeveOuter:
      outerwear === 'mingPifeng' || outerwear === 'songBeizi' || outerwear === 'capeCoat',
    isChineseOuter:
      outerVariant === 'chineseLongCoat' ||
      outerVariant === 'chineseJacket' ||
      outerVariant === 'vest',
    bottomVariant,
    isLongSkirt:
      bottoms === 'mamianSkirt' || bottoms === 'qiPaoSlitSkirt' || bottoms === 'mingMamianLong',
    isMingLongSkirt: bottoms === 'mingMamianLong',
    isPleatedSkirt:
      bottoms === 'pleatedMidi' || bottoms === 'mamianSkirt' || bottoms === 'mingMamianLong',
    isSlitSkirt: bottoms === 'qiPaoSlitSkirt',
    hasBelt: bottoms !== 'pleatedTrouserSuspenders',
    hasSuspenders: bottoms === 'pleatedTrouserSuspenders',
    hasCargoPockets: bottoms === 'cargoPants',
  };
}

/** 绘制与头部完美衔接的漫画粗线颈部与下颌落影 */
export function renderTemplateTorsoBase(ctx: IkRenderContext, geom: InkPoseGeometry): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const shift = geom.torsoShiftX;
  const cx = rig.cx + shift;
  const neckTopX = rig.neckTopX + shift * 0.45;
  const lShY = rig.shoulderY + 3 - geom.shoulderTiltY * 0.5;
  const rShY = rig.shoulderY + 3 + geom.shoulderTiltY * 0.5;

  const neckPath = `
    M ${(neckTopX - rig.neckHalfW - 1.5).toFixed(1)} ${(rig.chinY - 13).toFixed(1)}
    C ${(neckTopX - rig.neckHalfW - 3.2).toFixed(1)} ${(rig.neckBaseY - 4).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.2).toFixed(1)} ${(rig.neckBaseY + 6).toFixed(1)},
      ${(cx - rig.neckHalfW - 4.6).toFixed(1)} ${(rig.neckBaseY + 13).toFixed(1)}
    Q ${(cx + 1).toFixed(1)} ${(rig.neckBaseY + 23).toFixed(1)} ${(cx + rig.neckHalfW + 3.4).toFixed(1)} ${(rig.neckBaseY + 12).toFixed(1)}
    C ${(neckTopX + rig.neckHalfW + 1).toFixed(1)} ${(rig.neckBaseY - 2).toFixed(1)},
      ${(neckTopX + rig.neckHalfW).toFixed(1)} ${(rig.chinY - 10).toFixed(1)},
      ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 13).toFixed(1)}
    Z
  `;

  const neckShadow = `
    <path d="M ${(neckTopX - rig.neckHalfW + 0.5).toFixed(1)} ${(rig.chinY + 1).toFixed(1)}
      Q ${(neckTopX + 2).toFixed(1)} ${(rig.chinY + 8.5).toFixed(1)} ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY + 0.5).toFixed(1)}
      L ${(neckTopX + rig.neckHalfW - 0.5).toFixed(1)} ${(rig.chinY - 5).toFixed(1)}
      L ${(neckTopX - rig.neckHalfW + 0.5).toFixed(1)} ${(rig.chinY - 5).toFixed(1)} Z"
      fill="${ink}" opacity="0.18"/>
  `;

  const torsoPath = `
    M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(rig.neckBaseY + 5).toFixed(1)}
    C ${(cx - rig.nearShoulderW * 0.58).toFixed(1)} ${(lShY - 2).toFixed(1)},
      ${(geom.leftShoulder.x + 2).toFixed(1)} ${(lShY - 1).toFixed(1)},
      ${(geom.leftShoulder.x + 1).toFixed(1)} ${(lShY + 18).toFixed(1)}
    C ${(cx - rig.chestHalfW * 1.04).toFixed(1)} ${rig.chestY.toFixed(1)},
      ${(geom.waistCx - rig.waistHalfW - 2).toFixed(1)} ${(rig.waistY - 12).toFixed(1)},
      ${(geom.waistCx - rig.waistHalfW).toFixed(1)} ${rig.waistY.toFixed(1)}
    C ${(geom.hipCx - rig.hipHalfW - 2).toFixed(1)} ${(rig.hipY - 12).toFixed(1)},
      ${(geom.hipCx - rig.hipHalfW).toFixed(1)} ${(rig.hipY + 14).toFixed(1)},
      ${(geom.hipCx - rig.hipHalfW * 0.85).toFixed(1)} ${(rig.crotchY + 8).toFixed(1)}
    Q ${geom.hipCx.toFixed(1)} ${(rig.crotchY + 18).toFixed(1)} ${(geom.hipCx + rig.hipHalfW * 0.82).toFixed(1)} ${(rig.crotchY + 8).toFixed(1)}
    C ${(geom.hipCx + rig.hipHalfW * 0.96).toFixed(1)} ${(rig.hipY + 14).toFixed(1)},
      ${(geom.hipCx + rig.hipHalfW * 0.98).toFixed(1)} ${(rig.hipY - 12).toFixed(1)},
      ${(geom.waistCx + rig.waistHalfW * 0.92).toFixed(1)} ${rig.waistY.toFixed(1)}
    C ${(geom.waistCx + rig.waistHalfW * 0.96 + 2).toFixed(1)} ${(rig.waistY - 12).toFixed(1)},
      ${(cx + rig.chestHalfW * 0.92).toFixed(1)} ${rig.chestY.toFixed(1)},
      ${(geom.rightShoulder.x - 1).toFixed(1)} ${(rShY + 18).toFixed(1)}
    C ${(geom.rightShoulder.x - 2).toFixed(1)} ${(rShY - 1).toFixed(1)},
      ${(cx + rig.farShoulderW * 0.56).toFixed(1)} ${(rShY - 2).toFixed(1)},
      ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(rig.neckBaseY + 5).toFixed(1)}
    Z
  `;

  const collarTicks = `
    <path d="M ${(cx - 15).toFixed(1)} ${(rig.neckBaseY + 18).toFixed(1)} Q ${(cx - 6).toFixed(1)} ${(rig.neckBaseY + 21).toFixed(1)} ${(cx - 1).toFixed(1)} ${(rig.neckBaseY + 19).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(cx + 5).toFixed(1)} ${(rig.neckBaseY + 19).toFixed(1)} Q ${(cx + 11).toFixed(1)} ${(rig.neckBaseY + 21).toFixed(1)} ${(cx + 16).toFixed(1)} ${(rig.neckBaseY + 18).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-ik="tpl-torso">
      <path d="${torsoPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${neckPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${neckShadow}
      ${collarTicks}
    </g>
  `;
}

/** 渲染 Open Peeps 领口、门襟、条纹、盘扣与衣褶反光记号 */
export function renderTemplateInnerTopDetails(params: {
  ctx: IkRenderContext;
  style: InkOutfitStyle;
  geom: InkPoseGeometry;
  hemY: number;
}): { interiorMarkup: string; foregroundMarkup: string } {
  const { ctx, style, geom, hemY } = params;
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.topPrimary.base;
  const accent = palette.topSecondary.base;
  const cx = rig.cx + geom.torsoShiftX;
  const waistCx = geom.waistCx;
  const creaseColor = isDarkInkTone(fill) ? '#FAF9F5' : ink;
  const creaseOpacity = isDarkInkTone(fill) ? '0.62' : '0.88';

  const interiorMarkup = `
    <path d="M ${(waistCx - rig.waistHalfW * 0.72).toFixed(1)} ${(rig.waistY - 4).toFixed(1)} Q ${(waistCx - rig.waistHalfW * 0.35).toFixed(1)} ${(rig.waistY + 2).toFixed(1)} ${(waistCx - rig.waistHalfW * 0.12).toFixed(1)} ${(rig.waistY - 2).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
    <path d="M ${(waistCx + rig.waistHalfW * 0.68).toFixed(1)} ${(rig.waistY + 5).toFixed(1)} Q ${(waistCx + rig.waistHalfW * 0.36).toFixed(1)} ${(rig.waistY + 9).toFixed(1)} ${(waistCx + rig.waistHalfW * 0.16).toFixed(1)} ${(rig.waistY + 6).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
  `;

  let foregroundMarkup = '';
  const { topVariant } = style;

  if (topVariant === 'turtleneck') {
    foregroundMarkup = `
      <path d="M ${(cx - rig.neckHalfW - 4).toFixed(1)} ${(rig.neckBaseY - 12).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY - 6).toFixed(1)} ${(cx + rig.neckHalfW + 3).toFixed(1)} ${(rig.neckBaseY - 12).toFixed(1)}
        L ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 11).toFixed(1)}
        Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 19).toFixed(1)} ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 11).toFixed(1)} Z"
        fill="${accent}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(rig.neckBaseY - 8).toFixed(1)}" x2="${(cx - 5).toFixed(1)}" y2="${(rig.neckBaseY + 12).toFixed(1)}" stroke="${ink}" stroke-width="1.5" opacity="0.45"/>
      <line x1="${(cx + 6).toFixed(1)}" y1="${(rig.neckBaseY - 8).toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${(rig.neckBaseY + 12).toFixed(1)}" stroke="${ink}" stroke-width="1.5" opacity="0.45"/>
    `;
  } else if (topVariant === 'shirt') {
    const placketEndY = ctx.character.parts.innerTop === 'poloKnit' ? rig.chestY + 24 : hemY - 2;
    foregroundMarkup = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(rig.neckBaseY + 2).toFixed(1)} L ${(cx - 10).toFixed(1)} ${(rig.neckBaseY + 26).toFixed(1)} L ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 15).toFixed(1)} L ${(cx + 15).toFixed(1)} ${(rig.neckBaseY + 25).toFixed(1)} L ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 2).toFixed(1)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(cx + 2).toFixed(1)}" y1="${(rig.neckBaseY + 15).toFixed(1)}" x2="${(waistCx + 3).toFixed(1)}" y2="${placketEndY.toFixed(1)}" stroke="${creaseColor}" stroke-width="${dw}" opacity="${creaseOpacity}"/>
      <circle cx="${(cx + 2.5).toFixed(1)}" cy="${(rig.neckBaseY + 42).toFixed(1)}" r="2" fill="${creaseColor}"/>
      <circle cx="${(cx + 2.8).toFixed(1)}" cy="${(rig.neckBaseY + 72).toFixed(1)}" r="2" fill="${creaseColor}"/>
      <circle cx="${(waistCx + 3).toFixed(1)}" cy="${(rig.neckBaseY + 102).toFixed(1)}" r="2" fill="${creaseColor}"/>
    `;
  } else if (topVariant === 'hoodie') {
    foregroundMarkup = `
      <path d="M ${(cx - 26).toFixed(1)} ${(rig.neckBaseY + 8).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 34).toFixed(1)} ${(cx + 26).toFixed(1)} ${(rig.neckBaseY + 8).toFixed(1)} Q ${(cx + 22).toFixed(1)} ${(rig.neckBaseY - 4).toFixed(1)} ${(cx + 12).toFixed(1)} ${(rig.neckBaseY - 2).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 14).toFixed(1)} ${(cx - 14).toFixed(1)} ${(rig.neckBaseY - 2).toFixed(1)} Q ${(cx - 24).toFixed(1)} ${(rig.neckBaseY - 4).toFixed(1)} ${(cx - 26).toFixed(1)} ${(rig.neckBaseY + 8).toFixed(1)} Z" fill="${accent}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(rig.neckBaseY + 24).toFixed(1)}" x2="${(cx - 7).toFixed(1)}" y2="${(rig.chestY + 28).toFixed(1)}" stroke="${creaseColor}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="${(cx + 9).toFixed(1)}" y1="${(rig.neckBaseY + 24).toFixed(1)}" x2="${(cx + 11).toFixed(1)}" y2="${(rig.chestY + 26).toFixed(1)}" stroke="${creaseColor}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M ${(waistCx - 24).toFixed(1)} ${(rig.waistY + 16).toFixed(1)} L ${(waistCx + 24).toFixed(1)} ${(rig.waistY + 16).toFixed(1)} L ${(waistCx + 28).toFixed(1)} ${(hemY - 6).toFixed(1)} L ${(waistCx - 28).toFixed(1)} ${(hemY - 6).toFixed(1)} Z" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linejoin="round" opacity="${creaseOpacity}"/>
    `;
  } else if (topVariant === 'chineseStand') {
    foregroundMarkup = `
      <rect x="${(cx - rig.neckHalfW - 2).toFixed(1)}" y="${(rig.neckBaseY - 4).toFixed(1)}" width="${(rig.neckHalfW * 2 + 4).toFixed(1)}" height="12" rx="3" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 8).toFixed(1)} Q ${(cx + 22).toFixed(1)} ${(rig.neckBaseY + 22).toFixed(1)} ${(cx + 24).toFixed(1)} ${(rig.chestY + 16).toFixed(1)} L ${(waistCx + 23).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
      <line x1="${(cx + 12).toFixed(1)}" y1="${(rig.neckBaseY + 17).toFixed(1)}" x2="${(cx + 22).toFixed(1)}" y2="${(rig.neckBaseY + 17).toFixed(1)}" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="${(cx + 17).toFixed(1)}" y1="${(rig.neckBaseY + 35).toFixed(1)}" x2="${(cx + 27).toFixed(1)}" y2="${(rig.neckBaseY + 35).toFixed(1)}" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="${(cx + 18).toFixed(1)}" y1="${(rig.neckBaseY + 53).toFixed(1)}" x2="${(cx + 28).toFixed(1)}" y2="${(rig.neckBaseY + 53).toFixed(1)}" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (topVariant === 'chineseCross') {
    foregroundMarkup = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)} L ${(cx + 24).toFixed(1)} ${(rig.chestY + 24).toFixed(1)} L ${(waistCx + 24).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${accent}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)} L ${(cx + 24).toFixed(1)} ${(rig.chestY + 24).toFixed(1)} L ${(waistCx + 24).toFixed(1)} ${hemY.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(rig.neckBaseY + 4).toFixed(1)} L ${(cx + 3).toFixed(1)} ${(rig.neckBaseY + 34).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;
  } else if (topVariant === 'lace') {
    foregroundMarkup = `
      <rect x="${(cx - rig.neckHalfW - 2).toFixed(1)}" y="${(rig.neckBaseY - 4).toFixed(1)}" width="${(rig.neckHalfW * 2 + 4).toFixed(1)}" height="11" rx="2.5" fill="${accent}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${(cx - 8).toFixed(1)} ${(rig.neckBaseY + 10).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 38).toFixed(1)} ${(cx + 12).toFixed(1)} ${(rig.neckBaseY + 10).toFixed(1)}" fill="${accent}" stroke="${ink}" stroke-width="${dw}"/>
    `;
  } else if (topVariant !== 'sleeveless') {
    foregroundMarkup = `
      <path d="M ${(cx - rig.neckHalfW - 5).toFixed(1)} ${(rig.neckBaseY + 5).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 22).toFixed(1)} ${(cx + rig.neckHalfW + 4).toFixed(1)} ${(rig.neckBaseY + 5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    `;
  }

  return { interiorMarkup, foregroundMarkup };
}

/** Open Peeps 统一无缝开口手部绘制（由 comic-mitten 语法内部应用开放手腕与前臂相融） */
export function renderTemplateHand(params: {
  side: 'left' | 'right';
  elbow: Point2D;
  wrist: Point2D;
  mode: AnatomicalHandMode;
  ctx: IkRenderContext;
}): string {
  const { side, elbow, wrist, mode, ctx } = params;
  const { palette } = ctx;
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
      styleTag: 'ink-comic-template',
    },
  });
}

/** 渲染 Open Peeps 模板袜套 */
export function renderTemplateSocks(ctx: IkRenderContext, geom: InkPoseGeometry): string {
  const { rig, palette, character } = ctx;
  const id = character.parts.socks;
  if (id === 'none') return '';

  const sw = palette.strokeWidth * 0.9;
  const ink = palette.ink;
  const fill = palette.accentPrimary.base;
  const trim = palette.accentSecondary.base;
  const topOffset = id === 'kneeSocks' ? -72 : -38;

  const drawSock = (ankle: Point2D, footMode: FootStanceMode) => {
    const topY = ankle.y + topOffset;
    const tilt = footMode === 'lifted-pointed' ? ` transform="rotate(-14 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"` : '';
    return `
      <g${tilt}>
        <path d="M ${(ankle.x - 9.5).toFixed(1)} ${topY.toFixed(1)}
          L ${(ankle.x + 9.5).toFixed(1)} ${topY.toFixed(1)}
          L ${(ankle.x + 8.5).toFixed(1)} ${(ankle.y + 8).toFixed(1)}
          L ${(ankle.x - 8.5).toFixed(1)} ${(ankle.y + 8).toFixed(1)} Z"
          fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="${(ankle.x - 9).toFixed(1)}" y1="${(topY + 6).toFixed(1)}" x2="${(ankle.x + 9).toFixed(1)}" y2="${(topY + 6).toFixed(1)}" stroke="${trim}" stroke-width="3.2"/>
      </g>
    `;
  };

  return `<g data-ik="tpl-socks">${drawSock(geom.leftAnkle, geom.leftFootMode)}${drawSock(geom.rightAnkle, geom.rightFootMode)}</g>`;
}

/** 渲染 Open Peeps 圆润写意 3/4 墨线鞋履（支持避让长裙长裤靴筒高度 + 步态/勾脚旋转透视） */
export function renderTemplateShoes(ctx: IkRenderContext, geom: InkPoseGeometry): string {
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

  const drawShoe = (ankle: Point2D, side: 'left' | 'right', footMode: FootStanceMode) => {
    const footSoleY = resolveFootSoleY(ankle, rig);
    const desiredCollarY = isBoot ? ankle.y - 22 : isFlat ? ankle.y + 6 : ankle.y - 4;
    const collarY = isBoot
      ? resolveBootShaftTopY(bottomsId, ankle, desiredCollarY, rig)
      : desiredCollarY;

    const toeReach = footMode === 'side-three-quarter' ? 31 : side === 'left' ? 24 : 28;
    const heelBack = footMode === 'side-three-quarter' ? -13 : -12;
    const toeTipX = ankle.x + toeReach;
    const toeTipY = isUpturned ? footSoleY - 12 : footSoleY - 6;

    const shoeBody = `
      M ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)}
      L ${(ankle.x + 9.5).toFixed(1)} ${collarY.toFixed(1)}
      C ${(ankle.x + 15).toFixed(1)} ${(footSoleY - 21).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${(footSoleY - 17).toFixed(1)}, ${toeTipX.toFixed(1)} ${toeTipY.toFixed(1)}
      C ${(toeTipX + 2.5).toFixed(1)} ${(footSoleY - 1).toFixed(1)}, ${(toeTipX - 4).toFixed(1)} ${footSoleY.toFixed(1)}, ${(toeTipX - 10).toFixed(1)} ${footSoleY.toFixed(1)}
      L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)}
      C ${(ankle.x + heelBack - 2.5).toFixed(1)} ${(footSoleY - 2).toFixed(1)}, ${(ankle.x + heelBack - 2.5).toFixed(1)} ${(footSoleY - 12).toFixed(1)}, ${(ankle.x + heelBack).toFixed(1)} ${collarY.toFixed(1)}
      Z
    `;

    const soleStrip = `
      <path d="M ${(ankle.x + heelBack).toFixed(1)} ${(footSoleY - 5.5).toFixed(1)} L ${(toeTipX - 1).toFixed(1)} ${(footSoleY - 5.5).toFixed(1)} L ${(toeTipX - 3).toFixed(1)} ${footSoleY.toFixed(1)} L ${(ankle.x + heelBack + 1).toFixed(1)} ${footSoleY.toFixed(1)} Z" fill="${sole}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
    `;

    let detail = '';
    if (id === 'minimalSneakers' || id === 'highTops') {
      detail = `
        <line x1="${(ankle.x + 4).toFixed(1)}" y1="${(footSoleY - 20).toFixed(1)}" x2="${(ankle.x + 12).toFixed(1)}" y2="${(footSoleY - 18).toFixed(1)}" stroke="${sole}" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="${(ankle.x + 7).toFixed(1)}" y1="${(footSoleY - 15).toFixed(1)}" x2="${(ankle.x + 15).toFixed(1)}" y2="${(footSoleY - 13).toFixed(1)}" stroke="${sole}" stroke-width="2.4" stroke-linecap="round"/>
      `;
    } else if (id === 'leatherLoafers' || id === 'oxfordBrogues') {
      detail = `
        <path d="M ${(ankle.x + 1).toFixed(1)} ${(footSoleY - 18).toFixed(1)} Q ${(ankle.x + 9).toFixed(1)} ${(footSoleY - 15).toFixed(1)} ${(ankle.x + 15).toFixed(1)} ${(footSoleY - 18).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      `;
    } else if (id === 'buckleMaryJanes' || id === 'strappyFlats') {
      detail = `
        <line x1="${(ankle.x - 4).toFixed(1)}" y1="${(footSoleY - 16).toFixed(1)}" x2="${(ankle.x + 10).toFixed(1)}" y2="${(footSoleY - 16).toFixed(1)}" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${(ankle.x + 8).toFixed(1)}" cy="${(footSoleY - 16).toFixed(1)}" r="2.2" fill="${sole}" stroke="${ink}" stroke-width="1.4"/>
      `;
    } else if (id === 'embroideredFlats' || id === 'qiaoTouShoes') {
      detail = `
        <circle cx="${(toeTipX - 8).toFixed(1)}" cy="${(footSoleY - 10).toFixed(1)}" r="2.8" fill="${sole}" stroke="${ink}" stroke-width="1.4"/>
      `;
    }

    const liftTransform =
      footMode === 'lifted-pointed'
        ? ` transform="rotate(-17 ${ankle.x.toFixed(1)} ${ankle.y.toFixed(1)})"`
        : '';

    return `
      <g data-ik="tpl-shoe-${side}"${liftTransform}>
        <path d="${shoeBody}" fill="${upper}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${soleStrip}
        ${detail}
      </g>
    `;
  };

  return `
    <g data-ik="tpl-shoes">
      ${drawShoe(geom.leftAnkle, 'left', geom.leftFootMode)}
      ${drawShoe(geom.rightAnkle, 'right', geom.rightFootMode)}
    </g>
  `;
}
