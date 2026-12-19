import {
  buildForearmStrokePath,
  buildSmoothLimbPath,
  renderExposedWristAndHand,
  renderSingleArmSkin,
} from '../body';
import { fmt, lerpPoint } from '../shared/svgHelpers';
import type {
  BodyMetrics,
  CharacterPalette,
  ClothingStyleId,
  Point2D,
  PoseRig,
} from '../types';

export type TorsoCut = 'fitted' | 'coat' | 'dress' | 'mandarin' | 'mandarinCoat' | 'hanfuRobe';

export interface GarmentBlueprint {
  cut: TorsoCut;
  shortSleeve?: boolean;
  hasTrousers: boolean;
  torsoFill: string;
  sleeveFill: string;
  trouserFill: string;
  coatBottom?: number;
  collarOverlay?: string;
  skirtOverlay?: (rig: PoseRig, palette: CharacterPalette) => string;
  details: string;
}

export type GarmentBuilder = (
  palette: CharacterPalette,
  isPortraitBust: boolean,
  metrics: BodyMetrics
) => GarmentBlueprint;

function hashPathId(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `tc-${(h >>> 0).toString(36)}`;
}

/**
 * Unified trousers renderer skinned directly onto the parametric pelvis/knee/ankle rig.
 */
export function renderTrousers(
  rig: PoseRig,
  fill: string,
  palette: CharacterPalette
): string {
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);
  const ls = rig.metrics.limbScale;
  const socketInset = rig.metrics.hipHalf * 0.47;

  const socketL: Point2D = { x: rig.hipL.x + socketInset, y: rig.hipL.y + 4 };
  const socketR: Point2D = { x: rig.hipR.x - socketInset, y: rig.hipR.y + 4 };
  const pelvisBlock = `M${fmt(rig.hipL.x + 2)} ${fmt(rig.hipL.y - 8)} L${fmt(rig.hipR.x - 2)} ${fmt(rig.hipR.y - 8)} L${fmt(rig.hipR.x - 2)} ${fmt(rig.crotch.y - 1)} L${fmt(rig.crotch.x)} ${fmt(rig.crotch.y + 2)} L${fmt(rig.hipL.x + 2)} ${fmt(rig.crotch.y - 1)} Z`;

  const r0 = 14.0 * ls;
  const r1 = 11.0 * ls;
  const r2 = Math.max(7.2, Math.min(9.6, 8.2 * ls));

  const legPathL = buildSmoothLimbPath({
    p0: socketL,
    p1: rig.kneeL,
    p2: { x: rig.ankleL.x, y: rig.ankleL.y - 1 },
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });
  const legPathR = buildSmoothLimbPath({
    p0: socketR,
    p1: rig.kneeR,
    p2: { x: rig.ankleR.x, y: rig.ankleR.y - 1 },
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });

  return `
    <g>
      <path d="${pelvisBlock}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
      <path d="${legPathL}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
      <path d="${legPathR}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
      <path d="${legPathL}" fill="${fill}"/>
      <path d="${legPathR}" fill="${fill}"/>
      <path d="${pelvisBlock}" fill="${fill}"/>
      <line x1="${fmt(rig.pelvisCenter.x)}" y1="${fmt(rig.pelvisCenter.y - 1)}" x2="${fmt(rig.crotch.x)}" y2="${fmt(rig.crotch.y + 1)}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round"/>
    </g>
  `;
}

/**
 * Neo-Chinese pleated Mamianqun (Horse-face skirt) skinned proportionally onto waist->hip->mid-calf rig.
 */
export function renderMamianSkirt(
  rig: PoseRig,
  skirtFill: string,
  trimFill: string,
  palette: CharacterPalette
): string {
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const outerW = (sw * 2).toFixed(2);

  const wL = rig.waistL.x + 1;
  const wR = rig.waistR.x - 1;
  const wy = rig.waistL.y + 2;
  const hemY = Math.min(rig.ankleL.y, rig.ankleR.y) - 18;
  const cx = rig.pelvisCenter.x;
  const hemSpread = rig.metrics.hipHalf + 7.5;
  const wScale = rig.metrics.waistHalf / 28;
  const panelTopHalf = 9.5 * Math.max(0.82, wScale);
  const panelBotHalf = 12.5 * Math.max(0.85, hemSpread / 39.5);

  const skirtPath = `M${fmt(wL)} ${fmt(wy)} L${fmt(wR)} ${fmt(wy)} C${fmt(rig.hipR.x + 6)} ${fmt(rig.hipR.y)}, ${fmt(cx + hemSpread + 2)} ${fmt(hemY - 16)}, ${fmt(cx + hemSpread)} ${fmt(hemY)} Q${fmt(cx)} ${fmt(hemY + 4)} ${fmt(cx - hemSpread)} ${fmt(hemY)} C${fmt(cx - hemSpread - 2)} ${fmt(hemY - 16)}, ${fmt(rig.hipL.x - 6)} ${fmt(rig.hipL.y)}, ${fmt(wL)} ${fmt(wy)} Z`;

  return `
    <g>
      <path d="${skirtPath}" fill="none" stroke="${ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
      <path d="${skirtPath}" fill="${skirtFill}"/>
      <!-- Center Mamian front panel (马面门面) -->
      <path d="M${fmt(cx - panelTopHalf)} ${fmt(wy)} L${fmt(cx + panelTopHalf)} ${fmt(wy)} L${fmt(cx + panelBotHalf)} ${fmt(hemY + 1)} Q${fmt(cx)} ${fmt(hemY + 3)} ${fmt(cx - panelBotHalf)} ${fmt(hemY + 1)} Z" fill="${skirtFill}" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linejoin="round"/>
      <!-- Pleat lines scaled cleanly between panel and hem edge -->
      <line x1="${fmt(cx - panelTopHalf - 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx - hemSpread * 0.62)}" y2="${fmt(hemY)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      <line x1="${fmt(cx - panelTopHalf - 11)}" y1="${fmt(wy + 10)}" x2="${fmt(cx - hemSpread * 0.84)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      <line x1="${fmt(cx + panelTopHalf + 5)}" y1="${fmt(wy + 6)}" x2="${fmt(cx + hemSpread * 0.62)}" y2="${fmt(hemY)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      <line x1="${fmt(cx + panelTopHalf + 11)}" y1="${fmt(wy + 10)}" x2="${fmt(cx + hemSpread * 0.84)}" y2="${fmt(hemY - 1)}" stroke="${ink}" stroke-opacity="0.45" stroke-width="${(dw * 0.72).toFixed(2)}" stroke-linecap="round"/>
      <!-- Woven waist sash & gold-jade hem border (织金底襕) -->
      <path d="M${fmt(cx - hemSpread + 1)} ${fmt(hemY - 9)} Q${fmt(cx)} ${fmt(hemY - 6)} ${fmt(cx + hemSpread - 1)} ${fmt(hemY - 9)}" fill="none" stroke="${trimFill}" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="${fmt(wL - 1)}" y="${fmt(wy - 2)}" width="${fmt(wR - wL + 2)}" height="6.5" rx="2.5" fill="${trimFill}" stroke="${ink}" stroke-width="${(dw * 0.82).toFixed(2)}"/>
    </g>
  `;
}

interface ArmRenderLayers {
  sleevePath: string;
  forearmStrokePath: string;
  creaseSvg: string;
  armpitSeamSvg: string;
  underSkinAndHand: string;
}

function buildArmLayers(params: {
  side: 'left' | 'right';
  rig: PoseRig;
  palette: CharacterPalette;
  shortSleeve: boolean;
}): ArmRenderLayers {
  const { side, rig, palette, shortSleeve } = params;
  const shoulder = side === 'left' ? rig.shoulderL : rig.shoulderR;
  const elbow = side === 'left' ? rig.elbowL : rig.elbowR;
  const wrist = side === 'left' ? rig.wristL : rig.wristR;
  const waist = side === 'left' ? rig.waistL : rig.waistR;
  const gesture = side === 'left' ? rig.handGestureL : rig.handGestureR;
  const handAngle = side === 'left' ? rig.handAngleL : rig.handAngleR;
  const ls = rig.metrics.limbScale;

  const isHanging = elbow.y > shoulder.y + 18 && Math.abs(elbow.x - shoulder.x) < 26;
  const armpitSeamSvg = isHanging
    ? `<path d="M${fmt(shoulder.x + (side === 'left' ? 3.5 : -3.5))} ${fmt(shoulder.y + 14)} Q${fmt(waist.x + (side === 'left' ? 1 : -1))} ${fmt(shoulder.y + 23)} ${fmt(waist.x + (side === 'left' ? 1 : -1))} ${fmt(shoulder.y + 30)}" fill="none" stroke="${palette.ink}" stroke-opacity="0.44" stroke-width="${(palette.detailStrokeWidth * 0.82).toFixed(2)}" stroke-linecap="round"/>`
    : '';

  if (shortSleeve) {
    const mid = lerpPoint(shoulder, elbow, 0.38);
    const pMid = lerpPoint(shoulder, mid, 0.5);
    const r0 = 7.6 * ls;
    const r1 = 7.4 * ls;
    const r2 = 7.0 * ls;
    const sleevePath = buildSmoothLimbPath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
      startCap: 'round',
      endCap: 'cuff',
    });
    const forearmStrokePath = buildForearmStrokePath({
      p0: shoulder,
      p1: pMid,
      p2: mid,
      r0,
      r1,
      r2,
    });
    const skinAndHand = renderSingleArmSkin(side, rig, palette, true);
    return {
      sleevePath,
      forearmStrokePath,
      creaseSvg: '',
      armpitSeamSvg,
      underSkinAndHand: skinAndHand,
    };
  }

  const isPocketed = gesture === 'pocketTucked';
  const cuffPoint = isPocketed ? wrist : lerpPoint(elbow, wrist, 0.84);

  const r0 = 7.6 * ls;
  const r1 = 7.3 * ls;
  const r2 = Math.max(5.5, Math.min(7.8, 6.4 * ls));

  const sleevePath = buildSmoothLimbPath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
    startCap: 'round',
    endCap: 'cuff',
  });

  const forearmStrokePath = buildForearmStrokePath({
    p0: shoulder,
    p1: elbow,
    p2: cuffPoint,
    r0,
    r1,
    r2,
  });

  let creaseSvg = '';
  const v1x = shoulder.x - elbow.x;
  const v1y = shoulder.y - elbow.y;
  const v2x = cuffPoint.x - elbow.x;
  const v2y = cuffPoint.y - elbow.y;
  const l1 = Math.hypot(v1x, v1y) || 1;
  const l2 = Math.hypot(v2x, v2y) || 1;
  const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
  if (dot > -0.55) {
    const bx = v1x / l1 + v2x / l2;
    const by = v1y / l1 + v2y / l2;
    const bLen = Math.hypot(bx, by) || 1;
    const ux = bx / bLen;
    const uy = by / bLen;
    creaseSvg = `<line x1="${fmt(elbow.x + ux * r1)}" y1="${fmt(elbow.y + uy * r1)}" x2="${fmt(elbow.x + ux * (r1 * 0.46))}" y2="${fmt(elbow.y + uy * (r1 * 0.46))}" stroke="${palette.ink}" stroke-opacity="0.34" stroke-width="${(palette.strokeWidth * 0.68).toFixed(2)}" stroke-linecap="round"/>`;
  }

  const exposedWristAndHand = isPocketed
    ? ''
    : renderExposedWristAndHand({
        side,
        elbow,
        wrist,
        gesture,
        handAngle,
        palette,
        limbScale: ls,
      });

  return {
    sleevePath,
    forearmStrokePath,
    creaseSvg,
    armpitSeamSvg,
    underSkinAndHand: exposedWristAndHand,
  };
}

export function renderUnifiedTopWithArms(params: {
  rig: PoseRig;
  torsoPath: string;
  torsoFill: string;
  sleeveFill: string;
  palette: CharacterPalette;
  shortSleeve?: boolean;
  collarOverlay?: string;
  interiorDetails: string;
}): string {
  const {
    rig,
    torsoPath,
    torsoFill,
    sleeveFill,
    palette,
    shortSleeve = false,
    collarOverlay = '',
    interiorDetails,
  } = params;
  const sw = palette.strokeWidth;
  const outerW = (sw * 2).toFixed(2);
  const dx = fmt(rig.neckBase.x - 100);
  const dy = fmt(rig.neckBase.y - 140);
  const lean = fmt(rig.spineLean);
  const clipId = hashPathId(torsoPath);

  const leftBehind = rig.armsOrder.left === 'behind';
  const rightBehind = rig.armsOrder.right === 'behind';

  const leftArm = buildArmLayers({ side: 'left', rig, palette, shortSleeve });
  const rightArm = buildArmLayers({ side: 'right', rig, palette, shortSleeve });

  return `
    ${rightBehind ? rightArm.underSkinAndHand : ''}
    ${leftBehind ? leftArm.underSkinAndHand : ''}

    <!-- Pass 1: Unified outside ink contour across torso + BOTH shoulders/sleeves -->
    <path d="${rightArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
    <path d="${leftArm.sleevePath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>
    <path d="${torsoPath}" fill="none" stroke="${palette.ink}" stroke-width="${outerW}" stroke-linejoin="round"/>

    <!-- Pass 2: Seamless behind-arm + torso interior fill & crisp torso-clipped details -->
    ${rightBehind ? `<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/>${rightArm.creaseSvg}` : ''}
    ${leftBehind ? `<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/>${leftArm.creaseSvg}` : ''}
    <path d="${torsoPath}" fill="${torsoFill}"/>

    ${rightBehind ? rightArm.armpitSeamSvg : ''}
    ${leftBehind ? leftArm.armpitSeamSvg : ''}

    <defs>
      <clipPath id="${clipId}">
        <path d="${torsoPath}"/>
      </clipPath>
    </defs>
    <g clip-path="url(#${clipId})">
      <g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">
        ${interiorDetails}
      </g>
    </g>
    ${
      collarOverlay
        ? `<g transform="translate(${dx}, ${dy}) rotate(${lean}, 100, 140)">${collarOverlay}</g>`
        : ''
    }

    <!-- Pass 3: Front-crossing forearms & bare hands without shoulder ring seams -->
    ${!rightBehind ? `${rightArm.underSkinAndHand}<path d="${rightArm.sleevePath}" fill="${sleeveFill}"/><path d="${rightArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>${rightArm.creaseSvg}` : ''}
    ${!leftBehind ? `${leftArm.underSkinAndHand}<path d="${leftArm.sleevePath}" fill="${sleeveFill}"/><path d="${leftArm.forearmStrokePath}" fill="none" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>${leftArm.creaseSvg}` : ''}
  `;
}

export function buildTorsoPath(
  cut: TorsoCut,
  rig: PoseRig,
  isPortraitBust: boolean,
  coatBottom = 278
): string {
  const m = rig.metrics;
  const nl = fmt(rig.neckBase.x - 13 * m.neckScale);
  const nr = fmt(rig.neckBase.x + 13 * m.neckScale);
  const ny = fmt(rig.neckBase.y);
  const scoopMid = `${fmt(rig.neckBase.x)} ${fmt(rig.neckBase.y + 8.5)}`;

  // Tangent-aligned trapezius slope flowing smoothly into r0 = 7.6 * limbScale sleeve cap
  const ctrlInset = Math.max(7.5, m.shoulderHalf * 0.31);
  const shLCtrl = `${fmt(rig.shoulderL.x + ctrlInset)} ${fmt(rig.neckBase.y + 4.5)}`;
  const shL = `${fmt(rig.shoulderL.x - 3.5 * m.limbScale)} ${fmt(rig.shoulderL.y + 1.5 * m.limbScale)}`;
  const shRCtrl = `${fmt(rig.shoulderR.x - ctrlInset)} ${fmt(rig.neckBase.y + 4.5)}`;
  const shR = `${fmt(rig.shoulderR.x + 3.5 * m.limbScale)} ${fmt(rig.shoulderR.y + 1.5 * m.limbScale)}`;

  const collarTop = `M${fmt(rig.neckBase.x - 12.5 * m.neckScale)} ${fmt(rig.neckBase.y - 10)} Q${fmt(rig.neckBase.x)} ${fmt(rig.neckBase.y - 5)} ${fmt(rig.neckBase.x + 12.5 * m.neckScale)} ${fmt(rig.neckBase.y - 10)} L${nr} ${ny}`;

  if (isPortraitBust) {
    const pBottom = 232;
    const wL = fmt(rig.waistL.x - 3);
    const wR = fmt(rig.waistR.x + 3);
    const isMandarin = cut === 'mandarin' || cut === 'mandarinCoat' || cut === 'dress';
    return isMandarin
      ? `${collarTop} Q${shRCtrl} ${shR} L${wR} ${pBottom} L${wL} ${pBottom} L${shL} Q${shLCtrl} ${nl} ${ny} Z`
      : `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${shRCtrl} ${shR} L${wR} ${pBottom} L${wL} ${pBottom} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
  }

  switch (cut) {
    case 'coat':
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x + 1)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 4)} ${coatBottom} L${fmt(rig.hipL.x - 4)} ${coatBottom} L${fmt(rig.waistL.x - 1)} ${fmt(rig.waistL.y)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
    case 'mandarinCoat':
      return `${collarTop} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x + 1)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 4)} ${coatBottom} L${fmt(rig.hipL.x - 4)} ${coatBottom} L${fmt(rig.waistL.x - 1)} ${fmt(rig.waistL.y)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
    case 'hanfuRobe':
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x + 2)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 6)} ${coatBottom} L${fmt(rig.hipL.x - 6)} ${coatBottom} L${fmt(rig.waistL.x - 2)} ${fmt(rig.waistL.y)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
    case 'dress':
      return `${collarTop} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y)} L${fmt(rig.hipR.x + 4)} ${coatBottom} L${fmt(rig.hipL.x - 4)} ${coatBottom} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
    case 'mandarin':
      return `${collarTop} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y + 22)} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y + 22)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
    case 'fitted':
    default:
      return `M${nl} ${ny} Q${scoopMid} ${nr} ${ny} Q${shRCtrl} ${shR} L${fmt(rig.waistR.x)} ${fmt(rig.waistR.y + 22)} L${fmt(rig.waistL.x)} ${fmt(rig.waistL.y + 22)} L${shL} Q${shLCtrl} ${nl} ${ny} Z`;
  }
}

export type GarmentRegistry = Record<ClothingStyleId, GarmentBuilder>;
