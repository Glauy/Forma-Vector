import { hasSleevedOuterwear } from '../../../core/capabilities';
import { buildAnatomicalLegPath, buildSegmentedLimbPaths } from '../../../core/rig';
import {
  buildFusedTorsoGarmentPath,
  buildTailoredSleevePaths,
  computeArmElevation,
  computeSleeveCuffPoint,
  renderSeamlessFrontLimb,
  renderTwoPassFusedGarment,
  solveOpenPanelShoulderSide,
} from '../../../geometry/garmentFusion';
import type { CategoryId, HandGripMode, Point2D } from '../../../types';
import type { IkRenderContext } from '../ikAnatomy';
import { buildSegmentedLimbPath } from '../ikRig';
import {
  isDarkInkTone,
  renderTemplateHand,
  renderTemplateInnerTopDetails,
  renderTemplateShoes,
  renderTemplateSocks,
  renderTemplateTorsoBase,
} from './inkGarmentDetails';
import type {
  InkBuildMetrics,
  InkOutfitStyle,
  InkPoseGeometry,
  InkTemplateLayers,
} from './types';

function lerpPt(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/**
 * 为每种预设姿态构造 Open Peeps 原生整身锚点与动态边界（支持 3 种体格与裙摆防穿模约束）。
 */
function solveInkPoseGeometry(
  ctx: IkRenderContext,
  style: InkOutfitStyle,
  build: InkBuildMetrics
): InkPoseGeometry {
  const { rig, character } = ctx;
  const poseId = character.parts.pose;
  const hasProp = rig.rightHandMode === 'grip';
  const isSkirt = style.bottomVariant === 'skirtMini' || style.bottomVariant === 'skirtLong';

  const torsoShiftX = poseId === 'stride' ? 4 : poseId === 'handOnHip' ? -2 : 0;
  const cx = rig.cx + torsoShiftX;
  const hipCx = cx + rig.pelvisShiftX * 0.9;
  const waistCx = cx + rig.pelvisShiftX * 0.55;

  const nearOff = rig.nearShoulderW * build.shoulderScale;
  const farOff = rig.farShoulderW * build.shoulderScale;
  const lShY = rig.shoulderY + 4 - rig.shoulderTiltY * 0.5;
  const rShY = rig.shoulderY + 4 + rig.shoulderTiltY * 0.5;
  const leftShoulder: Point2D = { x: cx - nearOff, y: lShY };
  const rightShoulder: Point2D = { x: cx + farOff, y: rShY };

  // 基于当前 rig 足部解算，再针对 Open Peeps 特定动态姿势微调腿部与步态
  let leftKnee: Point2D = { ...rig.leftKnee };
  let rightKnee: Point2D = { ...rig.rightKnee };
  let leftAnkle: Point2D = { ...rig.leftAnkle };
  let rightAnkle: Point2D = { ...rig.rightAnkle };
  let leftFootMode = rig.leftFootMode;
  let rightFootMode = rig.rightFootMode;

  if (poseId === 'stride') {
    const strideScale = isSkirt ? 0.62 : 1.0;
    leftKnee = { x: hipCx - 20 * strideScale, y: rig.kneeY - 2 };
    leftAnkle = { x: hipCx - 35 * strideScale, y: rig.ankleY - 6 };
    leftFootMode = 'lifted-pointed';
    rightKnee = { x: hipCx + 22 * strideScale, y: rig.kneeY - 4 };
    rightAnkle = { x: hipCx + 32 * strideScale, y: rig.ankleY + 2 };
    rightFootMode = 'side-three-quarter';
  } else if (poseId === 'symmetricalStand') {
    const stance = Math.max(20, rig.hipHalfW * 0.52 * build.hipScale);
    leftKnee = { x: hipCx - stance * 0.92, y: rig.kneeY };
    rightKnee = { x: hipCx + stance * 0.92, y: rig.kneeY };
    leftAnkle = { x: hipCx - stance, y: rig.ankleY };
    rightAnkle = { x: hipCx + stance, y: rig.ankleY };
    leftFootMode = 'front-three-quarter';
    rightFootMode = 'side-three-quarter';
  }

  const minLeftClearX =
    hipCx - rig.hipHalfW * build.hipScale - rig.armWidth * 0.58 * build.armThickness - 3.0;
  const minRightClearX =
    hipCx + rig.hipHalfW * build.hipScale + rig.armWidth * 0.58 * build.armThickness + 3.0;

  let leftElbow: Point2D = { ...rig.leftElbow };
  let rightElbow: Point2D = { ...rig.rightElbow };
  let leftWrist: Point2D = { ...rig.leftWrist };
  let rightWrist: Point2D = { ...rig.rightWrist };
  let leftArmFront = rig.leftArmFront;
  let rightArmFront = rig.rightArmFront;
  let leftHandPocket = false;
  let rightHandPocket = false;
  let isCrossedArms = false;

  switch (poseId) {
    case 'handOnHip': {
      leftArmFront = true;
      leftElbow = { x: leftShoulder.x - 24, y: rig.waistY - 8 };
      leftWrist = { x: waistCx - rig.waistHalfW * build.waistScale - 3, y: rig.hipY - 8 };
      if (!hasProp) {
        rightArmFront = false;
        const rWx = Math.max(rightShoulder.x + 15, minRightClearX);
        rightElbow = { x: Math.max(rightShoulder.x + 13, rWx - 2), y: rig.chestY + 26 };
        rightWrist = { x: rWx, y: rig.hipY + 8 };
      }
      break;
    }
    case 'handInPocket': {
      leftArmFront = true;
      leftHandPocket = true;
      leftElbow = { x: leftShoulder.x - 18, y: rig.waistY - 6 };
      leftWrist = { x: hipCx - rig.hipHalfW * build.hipScale + 8, y: rig.hipY - 2 };
      rightArmFront = hasProp ? rig.rightArmFront : false;
      rightHandPocket = !hasProp;
      rightElbow = hasProp ? { ...rig.rightElbow } : { x: rightShoulder.x + 13, y: rig.waistY - 4 };
      rightWrist = hasProp
        ? { ...rig.rightWrist }
        : { x: hipCx + rig.hipHalfW * build.hipScale - 7, y: rig.hipY - 1 };
      break;
    }
    case 'crossedArms': {
      isCrossedArms = !hasProp;
      leftArmFront = true;
      rightArmFront = true;
      break;
    }
    case 'stride': {
      leftArmFront = true;
      leftElbow = { x: leftShoulder.x - 24, y: rig.chestY + 24 };
      leftWrist = { x: leftShoulder.x - 2, y: rig.waistY + 14 };
      if (!hasProp) {
        rightArmFront = false;
        rightElbow = { x: rightShoulder.x + 24, y: rig.chestY + 16 };
        rightWrist = { x: Math.max(rightShoulder.x + 36, minRightClearX + 10), y: rig.waistY + 2 };
      }
      break;
    }
    case 'presentProp': {
      leftArmFront = true;
      const lWx = Math.min(leftShoulder.x - 12, minLeftClearX);
      leftElbow = { x: Math.min(leftShoulder.x - 15, lWx - 2), y: rig.chestY + 28 };
      leftWrist = { x: lWx, y: rig.hipY + 8 };
      rightArmFront = true;
      // 与 ikAccessories 手持道具坐标精确对齐，保证咖啡杯/折扇/书本稳稳握在手里
      rightWrist = { ...rig.rightWrist };
      rightElbow = { x: rightShoulder.x + 18, y: rig.waistY - 14 };
      break;
    }
    case 'symmetricalStand': {
      leftArmFront = true;
      const lWx = Math.min(leftShoulder.x - 15, minLeftClearX);
      leftElbow = { x: Math.min(leftShoulder.x - 14, lWx + 1), y: rig.chestY + 24 };
      leftWrist = { x: lWx, y: rig.hipY + 12 };
      if (!hasProp) {
        rightArmFront = true;
        const rWx = Math.max(rightShoulder.x + 14, minRightClearX);
        rightElbow = { x: Math.max(rightShoulder.x + 13, rWx - 1), y: rig.chestY + 24 };
        rightWrist = { x: rWx, y: rig.hipY + 12 };
      }
      break;
    }
    case 'hairTouchHip': {
      // 左臂后置绕至耳后撩发，右臂前侧扶胯（与背袖双遍共融彻底消除腋下割裂）
      leftArmFront = false;
      leftElbow = { x: leftShoulder.x - 32, y: rig.shoulderY - 22 };
      leftWrist = { x: rig.headCx - 30, y: rig.headCenterY - 10 };
      if (!hasProp) {
        rightArmFront = true;
        rightElbow = { x: rightShoulder.x + 24, y: rig.waistY - 4 };
        rightWrist = { x: waistCx + rig.waistHalfW * build.waistScale + 2, y: rig.hipY - 6 };
      }
      break;
    }
    case 'neckTouchThigh': {
      rightArmFront = false;
      rightElbow = { x: rightShoulder.x + 26, y: rig.shoulderY - 10 };
      rightWrist = hasProp ? { ...rig.rightWrist } : { x: cx + 10, y: rig.neckBaseY + 4 };
      leftArmFront = true;
      leftElbow = { x: leftShoulder.x - 14, y: rig.waistY - 4 };
      leftWrist = { x: hipCx - 16, y: rig.crotchY + 20 };
      break;
    }
    case 'hairTouchKick': {
      rightArmFront = false;
      rightElbow = { x: rightShoulder.x + 30, y: rig.shoulderY - 20 };
      rightWrist = hasProp
        ? { ...rig.rightWrist }
        : { x: rig.headCx + 24, y: rig.headCenterY - 4 };
      leftArmFront = true;
      const lWx = Math.min(leftShoulder.x - 20, minLeftClearX);
      leftElbow = { x: Math.min(leftShoulder.x - 17, lWx + 2), y: rig.chestY + 26 };
      leftWrist = { x: lWx, y: rig.hipY + 10 };
      break;
    }
    case 'atEase':
    default: {
      leftArmFront = true;
      const lWx = Math.min(leftShoulder.x - 13, minLeftClearX);
      leftElbow = { x: Math.min(leftShoulder.x - 15, lWx - 2), y: rig.chestY + 25 };
      leftWrist = { x: lWx, y: rig.hipY + 12 };
      if (!hasProp) {
        rightArmFront = false;
        const rWx = Math.max(rightShoulder.x + 12, minRightClearX);
        rightElbow = { x: Math.max(rightShoulder.x + 13, rWx + 1), y: rig.chestY + 23 };
        rightWrist = { x: rWx, y: rig.hipY + 10 };
      }
      break;
    }
  }

  return {
    poseId,
    torsoShiftX,
    hipCx,
    waistCx,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftWrist,
    rightWrist,
    leftArmFront,
    rightArmFront,
    leftHandPocket,
    rightHandPocket,
    isCrossedArms,
    leftKnee,
    rightKnee,
    leftAnkle,
    rightAnkle,
    leftFootMode,
    rightFootMode,
    shoulderTiltY: rig.shoulderTiltY,
    hipTiltY: rig.hipTiltY,
  };
}

/** 渲染模板双腿裸肤底图（兼容踢腿、阔步与裙装遮蔽） */
function renderTemplateLegs(
  ctx: IkRenderContext,
  geom: InkPoseGeometry,
  build: InkBuildMetrics
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;

  const thighW = rig.thighHalfW * build.legThickness;
  const calfW = rig.calfHalfW * build.legThickness + 1.0;
  const ankleW = rig.calfHalfW * build.legThickness * 0.62;

  const leftLeg = buildAnatomicalLegPath(
    'left',
    { x: geom.hipCx - rig.hipHalfW * 0.44 * build.hipScale, y: rig.hipY + 8 },
    geom.leftKnee,
    geom.leftAnkle,
    thighW,
    calfW,
    ankleW
  );
  const rightLeg = buildAnatomicalLegPath(
    'right',
    { x: geom.hipCx + rig.hipHalfW * 0.44 * build.hipScale, y: rig.hipY + 8 },
    geom.rightKnee,
    geom.rightAnkle,
    thighW,
    calfW,
    ankleW
  );

  const kneeTicks = `
    <path d="M ${(geom.leftKnee.x - 4.5).toFixed(1)} ${(geom.leftKnee.y - 0.5).toFixed(1)} Q ${(geom.leftKnee.x + 1).toFixed(1)} ${(geom.leftKnee.y + 3.2).toFixed(1)} ${(geom.leftKnee.x + 5.5).toFixed(1)} ${(geom.leftKnee.y - 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
    <path d="M ${(geom.rightKnee.x - 4.5).toFixed(1)} ${(geom.rightKnee.y - 0.5).toFixed(1)} Q ${(geom.rightKnee.x + 1).toFixed(1)} ${(geom.rightKnee.y + 3.2).toFixed(1)} ${(geom.rightKnee.x + 5.5).toFixed(1)} ${(geom.rightKnee.y - 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
  `;

  return `
    <g data-ik="tpl-legs">
      <path d="${leftLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${rightLeg}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
      ${kneeTicks}
    </g>
  `;
}

/** 渲染随步态与裙摆宽度自适应的下装（长裤/阔腿裤/短裤/半身裙），并按需生成插兜口细节 */
function renderTemplateBottoms(
  ctx: IkRenderContext,
  style: InkOutfitStyle,
  geom: InkPoseGeometry,
  build: InkBuildMetrics
): string {
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.bottomsPrimary.base;
  const accent = palette.bottomsSecondary.base;
  const hipCx = geom.hipCx;
  const waistHalfW = rig.waistHalfW * build.waistScale;
  const hipHalfW = rig.hipHalfW * build.hipScale;
  const waistTopY = rig.waistY + 6;
  const creaseColor = isDarkInkTone(fill) ? '#FAF9F5' : ink;
  const creaseOpacity = isDarkInkTone(fill) ? '0.52' : '0.86';

  const pocketSlits = `
    ${
      geom.leftHandPocket
        ? `<path d="M ${(hipCx - hipHalfW + 2).toFixed(1)} ${(rig.hipY - 10).toFixed(1)} Q ${(hipCx - hipHalfW + 8).toFixed(1)} ${(rig.hipY + 2).toFixed(1)} ${(hipCx - hipHalfW + 10).toFixed(1)} ${(rig.hipY + 13).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${sw * 0.9}" stroke-linecap="round"/>`
        : ''
    }
    ${
      geom.rightHandPocket
        ? `<path d="M ${(hipCx + hipHalfW - 2).toFixed(1)} ${(rig.hipY - 10).toFixed(1)} Q ${(hipCx + hipHalfW - 8).toFixed(1)} ${(rig.hipY + 2).toFixed(1)} ${(hipCx + hipHalfW - 10).toFixed(1)} ${(rig.hipY + 13).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${sw * 0.9}" stroke-linecap="round"/>`
        : ''
    }
  `;

  if (style.bottomVariant === 'skirtMini' || style.bottomVariant === 'skirtLong') {
    const hemY = style.isMingLongSkirt
      ? rig.ankleY - 4
      : style.isLongSkirt
        ? rig.ankleY - 26
        : style.bottomVariant === 'skirtMini'
          ? rig.kneeY + 10
          : rig.kneeY + 34;

    const baseFlare =
      style.bottomVariant === 'skirtMini' || style.isSlitSkirt
        ? 6
        : style.isMingLongSkirt || style.isLongSkirt
          ? 28
          : 20;

    // 校验跨步或勾腿时下摆横向宽度，防止双腿穿出裙面
    const leftLegReach = Math.max(0, hipCx - (geom.leftAnkle.x - rig.calfHalfW - 6) - hipHalfW);
    const rightLegReach = Math.max(0, geom.rightAnkle.x + rig.calfHalfW + 6 - hipCx - hipHalfW);
    const leftFlare = Math.max(baseFlare, leftLegReach);
    const rightFlare = Math.max(baseFlare, rightLegReach);

    const skirtPath = `
      M ${(hipCx - waistHalfW - 3).toFixed(1)} ${waistTopY.toFixed(1)}
      L ${(hipCx + waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
      C ${(hipCx + hipHalfW + 6).toFixed(1)} ${(rig.hipY + 8).toFixed(1)},
        ${(hipCx + hipHalfW + rightFlare).toFixed(1)} ${(hemY - 30).toFixed(1)},
        ${(hipCx + hipHalfW + rightFlare).toFixed(1)} ${hemY.toFixed(1)}
      Q ${hipCx.toFixed(1)} ${(hemY + 11).toFixed(1)} ${(hipCx - hipHalfW - leftFlare).toFixed(1)} ${hemY.toFixed(1)}
      C ${(hipCx - hipHalfW - leftFlare).toFixed(1)} ${(hemY - 30).toFixed(1)},
        ${(hipCx - hipHalfW - 6).toFixed(1)} ${(rig.hipY + 8).toFixed(1)},
        ${(hipCx - waistHalfW - 3).toFixed(1)} ${waistTopY.toFixed(1)}
      Z
    `;

    let skirtDetails = '';
    if (style.isLongSkirt && style.isPleatedSkirt) {
      skirtDetails = `
        <path d="M ${(hipCx - 14).toFixed(1)} ${(waistTopY + 12).toFixed(1)} L ${(hipCx - 17).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 19).toFixed(1)} ${(hemY + 4).toFixed(1)} L ${(hipCx + 15).toFixed(1)} ${(waistTopY + 12).toFixed(1)} Z" fill="${fill}" stroke="${creaseColor}" stroke-width="${dw}" opacity="${creaseOpacity}"/>
        <path d="M ${(hipCx - hipHalfW - leftFlare + 2).toFixed(1)} ${(hemY - 14).toFixed(1)} Q ${hipCx.toFixed(1)} ${(hemY - 4).toFixed(1)} ${(hipCx + hipHalfW + rightFlare - 2).toFixed(1)} ${(hemY - 14).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="5.5"/>
      `;
    } else if (style.isPleatedSkirt) {
      skirtDetails = `
        <line x1="${(hipCx - 22).toFixed(1)}" y1="${(rig.hipY + 6).toFixed(1)}" x2="${(hipCx - 30).toFixed(1)}" y2="${(hemY + 2).toFixed(1)}" stroke="${creaseColor}" stroke-width="${dw}" opacity="${creaseOpacity}"/>
        <line x1="${(hipCx - 4).toFixed(1)}" y1="${(rig.hipY + 6).toFixed(1)}" x2="${(hipCx - 6).toFixed(1)}" y2="${(hemY + 5).toFixed(1)}" stroke="${creaseColor}" stroke-width="${dw}" opacity="${creaseOpacity}"/>
        <line x1="${(hipCx + 16).toFixed(1)}" y1="${(rig.hipY + 6).toFixed(1)}" x2="${(hipCx + 20).toFixed(1)}" y2="${(hemY + 4).toFixed(1)}" stroke="${creaseColor}" stroke-width="${dw}" opacity="${creaseOpacity}"/>
      `;
    } else if (style.isSlitSkirt) {
      skirtDetails = `
        <path d="M ${(hipCx + 22).toFixed(1)} ${(hemY + 2).toFixed(1)} L ${(hipCx + 19).toFixed(1)} ${(rig.kneeY + 14).toFixed(1)} L ${(hipCx + 27).toFixed(1)} ${(hemY + 2).toFixed(1)}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
      `;
    }

    return `
      <g data-ik="tpl-bottoms-skirt">
        <path d="${skirtPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${skirtDetails}
        ${pocketSlits}
      </g>
    `;
  }

  const isShorts = style.bottomVariant === 'shorts';
  const isCropped = style.bottomVariant === 'croppedPants';
  const isWide = style.bottomVariant === 'widePants';
  const legW = (isWide ? 24 : style.hasCargoPockets ? 21 : 18.5) * build.legThickness;
  const kneeW = (isWide ? 23 : 17.5) * build.legThickness;

  const lEndY = isShorts
    ? rig.kneeY - 46
    : isCropped
      ? geom.leftAnkle.y - 22
      : geom.leftAnkle.y + 4;
  const rEndY = isShorts
    ? rig.kneeY - 46
    : isCropped
      ? geom.rightAnkle.y - 22
      : geom.rightAnkle.y + 4;

  const lOutHipX = hipCx - hipHalfW - 4;
  const rOutHipX = hipCx + hipHalfW + 3;
  const lKneeX = geom.leftKnee.x;
  const rKneeX = geom.rightKnee.x;
  const lHemX = isShorts
    ? lerpPt({ x: hipCx - hipHalfW * 0.45, y: rig.hipY }, geom.leftKnee, 0.56).x
    : isCropped
      ? lerpPt(geom.leftKnee, geom.leftAnkle, 0.78).x
      : geom.leftAnkle.x;
  const rHemX = isShorts
    ? lerpPt({ x: hipCx + hipHalfW * 0.45, y: rig.hipY }, geom.rightKnee, 0.56).x
    : isCropped
      ? lerpPt(geom.rightKnee, geom.rightAnkle, 0.78).x
      : geom.rightAnkle.x;

  const pantsPath = `
    M ${(hipCx - waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    L ${(hipCx + waistHalfW + 2).toFixed(1)} ${waistTopY.toFixed(1)}
    C ${(rOutHipX + 2).toFixed(1)} ${(rig.hipY - 8).toFixed(1)},
      ${(rOutHipX + 4).toFixed(1)} ${(rig.hipY + 26).toFixed(1)},
      ${(rKneeX + kneeW).toFixed(1)} ${(isShorts ? rEndY - 10 : geom.rightKnee.y).toFixed(1)}
    L ${(rHemX + legW).toFixed(1)} ${rEndY.toFixed(1)}
    Q ${rHemX.toFixed(1)} ${(rEndY + 5).toFixed(1)} ${(rHemX - legW + 4).toFixed(1)} ${rEndY.toFixed(1)}
    L ${(hipCx + 2).toFixed(1)} ${(rig.crotchY + 12).toFixed(1)}
    L ${(lHemX + legW - 4).toFixed(1)} ${lEndY.toFixed(1)}
    Q ${lHemX.toFixed(1)} ${(lEndY + 5).toFixed(1)} ${(lHemX - legW).toFixed(1)} ${lEndY.toFixed(1)}
    L ${(lKneeX - kneeW).toFixed(1)} ${(isShorts ? lEndY - 10 : geom.leftKnee.y).toFixed(1)}
    C ${(lOutHipX - 4).toFixed(1)} ${(rig.hipY + 26).toFixed(1)},
      ${(lOutHipX - 2).toFixed(1)} ${(rig.hipY - 8).toFixed(1)},
      ${(hipCx - waistHalfW - 2).toFixed(1)} ${waistTopY.toFixed(1)}
    Z
  `;

  const kneeBreaks = isShorts
    ? ''
    : `
      <path d="M ${(lKneeX - 8).toFixed(1)} ${(geom.leftKnee.y - 2).toFixed(1)} Q ${lKneeX.toFixed(1)} ${(geom.leftKnee.y + 3).toFixed(1)} ${(lKneeX + 7).toFixed(1)} ${(geom.leftKnee.y - 3).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
      <path d="M ${(rKneeX - 7).toFixed(1)} ${(geom.rightKnee.y + 1).toFixed(1)} Q ${rKneeX.toFixed(1)} ${(geom.rightKnee.y + 5).toFixed(1)} ${(rKneeX + 8).toFixed(1)} ${geom.rightKnee.y.toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
    `;

  const cargoPockets = style.hasCargoPockets
    ? `
      <rect x="${(lKneeX - kneeW - 1).toFixed(1)}" y="${(geom.leftKnee.y - 56).toFixed(1)}" width="13" height="22" rx="2" fill="${fill}" stroke="${ink}" stroke-width="${dw}"/>
      <rect x="${(rKneeX + kneeW - 12).toFixed(1)}" y="${(geom.rightKnee.y - 56).toFixed(1)}" width="13" height="22" rx="2" fill="${fill}" stroke="${ink}" stroke-width="${dw}"/>
    `
    : '';

  const suspenders = style.hasSuspenders
    ? `
      <line x1="${(hipCx - 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(geom.leftShoulder.x + 14).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="${(hipCx + 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(geom.rightShoulder.x - 12).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${accent}" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="${(hipCx - 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(geom.leftShoulder.x + 14).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="${(hipCx + 16).toFixed(1)}" y1="${waistTopY.toFixed(1)}" x2="${(geom.rightShoulder.x - 12).toFixed(1)}" y2="${(rig.shoulderY + 6).toFixed(1)}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
    `
    : '';

  return `
    <g data-ik="tpl-bottoms-pants">
      ${suspenders}
      <path d="${pantsPath}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M ${(hipCx + 1).toFixed(1)} ${(waistTopY + 6).toFixed(1)} L ${(hipCx + 1).toFixed(1)} ${(rig.crotchY + 4).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
      <rect x="${(hipCx - waistHalfW - 2).toFixed(1)}" y="${waistTopY.toFixed(1)}" width="${(waistHalfW * 2 + 4).toFixed(1)}" height="9" rx="2" fill="${accent}" stroke="${ink}" stroke-width="${dw}"/>
      ${kneeBreaks}
      ${pocketSlits}
      ${cargoPockets}
    </g>
  `;
}

/** 构造 Open Peeps 无缝袖片几何路径对（实心填充轮廓 + 无肩切线开放描边） */
function buildTemplateSleevePaths(params: {
  side: 'left' | 'right';
  torsoCenterX: number;
  shoulder: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  rig: IkRenderContext['rig'];
  build: InkBuildMetrics;
  isShort: boolean;
  isWide: boolean;
  isOuter: boolean;
  isPocket: boolean;
  isPuffed: boolean;
  isFront: boolean;
  shoulderTopTarget?: Point2D;
  underVest?: boolean;
}): { fillPath: string; openStrokePath: string; cuffPoint: Point2D } {
  const {
    side,
    torsoCenterX,
    shoulder,
    elbow,
    wrist,
    rig,
    build,
    isShort,
    isWide,
    isOuter,
    isPocket,
    isPuffed,
    isFront,
    shoulderTopTarget,
    underVest = false,
  } = params;
  const rShoulder =
    rig.armWidth * build.armThickness * (isOuter ? (isWide ? 1.12 : 0.96) : isWide ? 0.96 : isPuffed ? 0.95 : 0.85);
  const rElbow =
    rig.armWidth * build.armThickness * (isOuter ? (isWide ? 1.18 : 0.88) : isWide ? 1.04 : 0.74);
  const rWrist =
    rig.armWidth * build.armThickness * (isOuter ? (isWide ? 1.3 : 0.72) : isWide ? 1.22 : 0.58);

  const length: 'short' | 'long' = isShort ? 'short' : 'long';
  const effectiveWrist = isPocket ? lerpPt(elbow, wrist, 0.84) : wrist;
  const sleeve = buildTailoredSleevePaths({
    shoulder,
    elbow,
    wrist: effectiveWrist,
    length,
    rShoulder,
    rElbow,
    rWrist,
    isPuffed,
    isFront,
    side,
    torsoCenterX,
    shoulderTopTarget,
    underVest,
  });
  const cuffPoint = computeSleeveCuffPoint(shoulder, elbow, effectiveWrist, length);
  return { fillPath: sleeve.fillPath, openStrokePath: sleeve.openStrokePath, cuffPoint };
}

/** 渲染单侧开放手腕裸臂 + 拆分出的 Open Peeps 漫画手掌（前景臂启用开肩开放描边消除纸娃娃割裂） */
function renderTemplateArmWithHand(params: {
  side: 'left' | 'right';
  ctx: IkRenderContext;
  geom: InkPoseGeometry;
  build: InkBuildMetrics;
}): { armMarkup: string; handMarkup: string } {
  const { side, ctx, geom, build } = params;
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const shoulder = side === 'left' ? geom.leftShoulder : geom.rightShoulder;
  const elbow = side === 'left' ? geom.leftElbow : geom.rightElbow;
  const wrist = side === 'left' ? geom.leftWrist : geom.rightWrist;
  const isFront = side === 'left' ? geom.leftArmFront : geom.rightArmFront;
  const isPocket = side === 'left' ? geom.leftHandPocket : geom.rightHandPocket;
  const hasProp = side === 'right' && rig.rightHandMode === 'grip';
  const dir = side === 'left' ? -1 : 1;
  const cx = rig.cx + geom.torsoShiftX;

  const targetWrist = isPocket ? lerpPt(elbow, wrist, 0.88) : wrist;
  const elev = computeArmElevation(shoulder, elbow, side);

  const innerDir = side === 'left' ? 1 : -1;
  const elbowTick =
    elev.liftRatio < 0.28
      ? `<path d="M ${(elbow.x + innerDir * 1.2).toFixed(1)} ${(elbow.y - 3.5).toFixed(1)} Q ${(elbow.x + innerDir * 5.2).toFixed(1)} ${(elbow.y - 0.8).toFixed(1)} ${(elbow.x + innerDir * 6.8).toFixed(1)} ${(elbow.y - 4.4).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`
      : '';

  let handMode: HandGripMode = 'relaxed';
  if (hasProp) handMode = 'grip';
  else if (isPocket) handMode = 'pocket';
  else if (geom.poseId === 'handOnHip') {
    handMode = side === 'left' ? 'hip' : 'relaxed';
  } else if (geom.poseId === 'hairTouchHip') {
    handMode = side === 'left' ? 'touchHair' : 'hip';
  } else if (geom.poseId === 'neckTouchThigh') {
    handMode = side === 'right' ? 'touchNeck' : 'restOnThigh';
  } else if (geom.poseId === 'hairTouchKick') {
    handMode = side === 'right' ? 'touchHair' : 'relaxed';
  } else if (geom.poseId === 'presentProp' && side === 'right') {
    handMode = 'openShow';
  }

  const handRenderMode = handMode === 'grip' ? 'grip-back' : handMode;
  const handMarkup = renderTemplateHand({
    side,
    elbow,
    wrist: targetWrist,
    mode: handRenderMode,
    ctx,
  });

  if (isFront) {
    // 前景裸臂采用无肩切线开放描边并与肩坡对齐，保证无袖背心与短袖下肩臂自然相连
    const alignWeight = elev.liftRatio < 0.4 ? Math.max(0, 1 - elev.liftRatio / 0.4) : 0;
    const armPaths = buildSegmentedLimbPaths(
      shoulder,
      elbow,
      targetWrist,
      rig.armWidth * 0.65 * build.armThickness,
      rig.armWidth * 0.55 * build.armThickness,
      rig.armWidth * 0.42 * build.armThickness,
      {
        capStart: true,
        capEnd: false,
        upperBulge: 0.08,
        lowerBulge: 0.08,
        side,
        torsoCenterX: cx,
        alignOuterStartTo:
          alignWeight > 0 ? { x: shoulder.x + dir * 0.4, y: shoulder.y + 1.5 } : undefined,
        alignWeight,
        underarmRetract: 0.16,
      }
    );

    return {
      armMarkup: `
        <g data-ik="tpl-arm-${side}">
          ${renderSeamlessFrontLimb({
            fillPath: armPaths.fillPath,
            openStrokePath: armPaths.openStrokePath,
            fill: palette.skin.base,
            ink,
            strokeWidth: sw,
            interiorMarkup: elbowTick,
          })}
        </g>
      `,
      handMarkup,
    };
  }

  const shoulderStart = elev.liftRatio >= 0.25 ? shoulder : lerpPt(shoulder, elbow, 0.04);
  const armPath = buildSegmentedLimbPath(
    shoulderStart,
    elbow,
    targetWrist,
    rig.armWidth * 0.65 * build.armThickness,
    rig.armWidth * 0.55 * build.armThickness,
    rig.armWidth * 0.42 * build.armThickness,
    { capStart: elev.liftRatio < 0.25, capEnd: false, upperBulge: 0.08, lowerBulge: 0.08 }
  );

  return {
    armMarkup: `
      <g data-ik="tpl-arm-${side}">
        <path d="${armPath}" fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>
        ${elbowTick}
      </g>
    `,
    handMarkup,
  };
}

/**
 * 抱臂（crossedArms）专属 Open Peeps 前景交叠双臂模块：
 * 同时生成「裸肤抱臂」或「短袖/长袖/外套穿戴抱臂」，并将双手拆出至手部前景平面，避免长袖遮挡手指。
 */
function renderCrossedArmsBlock(params: {
  ctx: IkRenderContext;
  style: InkOutfitStyle;
  geom: InkPoseGeometry;
  build: InkBuildMetrics;
  mode: 'bare' | 'innerTop' | 'outerwear';
}): { armMarkup: string; leftHandMarkup: string; rightHandMarkup: string } {
  const { ctx, style, geom, build, mode } = params;
  const { rig, palette } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const cx = rig.cx + geom.torsoShiftX;
  const chestY = rig.chestY + 12;
  const waistY = rig.waistY - 6;

  if (mode === 'innerTop' && style.topVariant === 'sleeveless') {
    return { armMarkup: '', leftHandMarkup: '', rightHandMarkup: '' };
  }
  if (mode === 'outerwear' && (style.outerVariant === 'none' || style.outerVariant === 'vest')) {
    return { armMarkup: '', leftHandMarkup: '', rightHandMarkup: '' };
  }

  const fill =
    mode === 'outerwear'
      ? palette.outerPrimary.base
      : mode === 'innerTop'
        ? palette.topPrimary.base
        : palette.skin.base;
  const creaseColor = isDarkInkTone(fill) ? '#FAF9F5' : ink;
  const creaseOpacity = isDarkInkTone(fill) ? '0.62' : '0.88';
  const rArm = rig.armWidth * build.armThickness * (mode === 'outerwear' ? 0.92 : mode === 'innerTop' ? 0.8 : 0.65);

  const lS = geom.leftShoulder;
  const rS = geom.rightShoulder;
  const lE: Point2D = { x: lS.x - 18, y: chestY + 26 };
  const rE: Point2D = { x: rS.x + 17, y: chestY + 24 };

  const drawBretonOverlay = (paths: string[], clipSuffix: string) => {
    if (mode !== 'innerTop' || style.topVariant !== 'breton') return '';
    const clipId = `${ctx.clipPrefix}-ik-tpl-crossed-breton-${clipSuffix}`;
    const stripes: string[] = [];
    for (let y = rig.shoulderY + 10; y <= waistY + 18; y += 14) {
      stripes.push(
        `<rect x="${(cx - 125).toFixed(1)}" y="${y.toFixed(1)}" width="250" height="5.5" fill="${palette.topSecondary.base}"/>`
      );
    }
    return `
      <defs><clipPath id="${clipId}">${paths.map((d) => `<path d="${d}"/>`).join('')}</clipPath></defs>
      <g clip-path="url(#${clipId})">${stripes.join('')}</g>
    `;
  };

  // 如果是短袖（crewTee 等）且为内搭层，只画双侧上臂短袖（无肩切线开放描边），前臂保持裸肤
  if (mode === 'innerTop' && style.isShortSleeve && style.outerVariant === 'none') {
    const lShort = buildTailoredSleevePaths({
      shoulder: lS,
      elbow: lE,
      wrist: { x: cx + 20, y: chestY + 18 },
      length: 'short',
      rShoulder: rArm,
      rElbow: rArm * 0.94,
      rWrist: rArm * 0.9,
      isFront: true,
      side: 'left',
      torsoCenterX: cx,
      shoulderTopTarget: { x: lS.x - 1.4, y: rig.shoulderY + 3.5 - geom.shoulderTiltY * 0.5 },
    });
    const rShort = buildTailoredSleevePaths({
      shoulder: rS,
      elbow: rE,
      wrist: { x: cx - 18, y: chestY + 20 },
      length: 'short',
      rShoulder: rArm,
      rElbow: rArm * 0.94,
      rWrist: rArm * 0.9,
      isFront: true,
      side: 'right',
      torsoCenterX: cx,
      shoulderTopTarget: { x: rS.x + 1.4, y: rig.shoulderY + 3.5 + geom.shoulderTiltY * 0.5 },
    });
    const bretonL = drawBretonOverlay([lShort.fillPath], 'short-l');
    const bretonR = drawBretonOverlay([rShort.fillPath], 'short-r');
    return {
      armMarkup: `
        <g data-ik="tpl-crossed-short-sleeves">
          ${renderSeamlessFrontLimb({
            fillPath: lShort.fillPath,
            openStrokePath: lShort.openStrokePath,
            fill,
            ink,
            strokeWidth: sw,
            interiorMarkup: bretonL,
          })}
          ${renderSeamlessFrontLimb({
            fillPath: rShort.fillPath,
            openStrokePath: rShort.openStrokePath,
            fill,
            ink,
            strokeWidth: sw,
            interiorMarkup: bretonR,
          })}
        </g>
      `,
      leftHandMarkup: '',
      rightHandMarkup: '',
    };
  }

  // 右手顺着左臂下方斜揽，左前臂在前景横向环抱胸前（描边路径省略横切肩头/腋窝闭合弦，保持无接缝肩廓）
  const rWrapBody = `
    M ${(rS.x - 6).toFixed(1)} ${(rS.y + 4).toFixed(1)}
    C ${(rE.x + 8).toFixed(1)} ${(chestY + 4).toFixed(1)},
      ${(rE.x + 6).toFixed(1)} ${(waistY - 4).toFixed(1)},
      ${(rE.x - 6).toFixed(1)} ${(waistY + 6).toFixed(1)}
    Q ${cx.toFixed(1)} ${(waistY + 11).toFixed(1)} ${(lE.x + 16).toFixed(1)} ${(waistY - 1).toFixed(1)}
    L ${(lE.x + 19).toFixed(1)} ${(chestY + 14).toFixed(1)}
    Q ${(cx + 4).toFixed(1)} ${(chestY + 24).toFixed(1)} ${(rS.x - 11).toFixed(1)} ${(chestY + 14).toFixed(1)}
  `;
  const rWrapArm = `${rWrapBody} Z`;

  const lCrossOpenBody = `
    M ${(lS.x + 6).toFixed(1)} ${(lS.y + 4).toFixed(1)}
    C ${(lE.x - 9).toFixed(1)} ${(chestY + 4).toFixed(1)},
      ${(lE.x - 10).toFixed(1)} ${(waistY - 2).toFixed(1)},
      ${(lE.x + 4).toFixed(1)} ${(waistY + 8).toFixed(1)}
    L ${(rE.x - 18).toFixed(1)} ${(waistY - 4).toFixed(1)}
    C ${(rE.x - 12).toFixed(1)} ${(waistY - 12).toFixed(1)},
      ${(rE.x - 15).toFixed(1)} ${(chestY + 12).toFixed(1)},
      ${(rE.x - 24).toFixed(1)} ${(chestY + 12).toFixed(1)}
    L ${(lE.x + 15).toFixed(1)} ${(chestY + 20).toFixed(1)}
  `;
  const lCrossForearm = `
    ${lCrossOpenBody}
    Q ${(lS.x + 10).toFixed(1)} ${(chestY + 14).toFixed(1)} ${(lS.x + 6).toFixed(1)} ${(lS.y + 4).toFixed(1)}
    Z
  `;

  // 如果是裸肤模式，双手从袖面拆分到 handLeftFront / handRightFront 平面，保证穿长袖/外套时指尖始终清晰外露
  const leftHandMarkup =
    mode === 'bare'
      ? `
        <g data-ik="tpl-crossed-hand-left">
          <path d="M ${(rE.x - 21).toFixed(1)} ${(waistY - 12).toFixed(1)}
            C ${(rE.x - 11).toFixed(1)} ${(waistY - 15).toFixed(1)},
              ${(rE.x - 8).toFixed(1)} ${(waistY - 3).toFixed(1)},
              ${(rE.x - 19).toFixed(1)} ${(waistY - 1).toFixed(1)} Z"
            fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw * 0.85}" stroke-linejoin="round"/>
          <path d="M ${(rE.x - 15).toFixed(1)} ${(waistY - 9.5).toFixed(1)} L ${(rE.x - 11.5).toFixed(1)} ${(waistY - 9).toFixed(1)} M ${(rE.x - 14.5).toFixed(1)} ${(waistY - 6).toFixed(1)} L ${(rE.x - 11).toFixed(1)} ${(waistY - 5.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round"/>
        </g>
      `
      : '';
  const rightHandMarkup =
    mode === 'bare'
      ? `
        <g data-ik="tpl-crossed-hand-right">
          <path d="M ${(lE.x + 13).toFixed(1)} ${(waistY + 2).toFixed(1)}
            C ${(lE.x + 6).toFixed(1)} ${(waistY + 10).toFixed(1)},
              ${(lE.x + 17).toFixed(1)} ${(waistY + 14).toFixed(1)},
              ${(lE.x + 24).toFixed(1)} ${(waistY + 5).toFixed(1)} Z"
            fill="${palette.skin.base}" stroke="${ink}" stroke-width="${sw * 0.85}" stroke-linejoin="round"/>
          <path d="M ${(lE.x + 13.5).toFixed(1)} ${(waistY + 7.5).toFixed(1)} L ${(lE.x + 16.5).toFixed(1)} ${(waistY + 10).toFixed(1)} M ${(lE.x + 17).toFixed(1)} ${(waistY + 6.5).toFixed(1)} L ${(lE.x + 19.8).toFixed(1)} ${(waistY + 9).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(dw * 0.85).toFixed(2)}" stroke-linecap="round"/>
        </g>
      `
      : '';

  const folds = `
    <path d="M ${(lE.x + 18).toFixed(1)} ${(waistY - 2).toFixed(1)} Q ${(cx - 4).toFixed(1)} ${(waistY - 6).toFixed(1)} ${(rE.x - 28).toFixed(1)} ${(waistY - 7).toFixed(1)}" fill="none" stroke="${creaseColor}" stroke-width="${dw}" stroke-linecap="round" opacity="${creaseOpacity}"/>
  `;

  if (
    mode === 'bare' &&
    (!style.isShortSleeve || hasSleevedOuterwear(ctx.character.parts.outerwear)) &&
    style.topVariant !== 'sleeveless'
  ) {
    return { armMarkup: '', leftHandMarkup, rightHandMarkup };
  }

  const bretonWrap = drawBretonOverlay([rWrapArm], 'wrap');
  const bretonForearm = drawBretonOverlay([lCrossForearm], 'forearm');
  return {
    armMarkup: `
      <g data-ik="tpl-crossed-${mode}">
        ${renderSeamlessFrontLimb({
          fillPath: rWrapArm,
          openStrokePath: rWrapBody,
          fill,
          ink,
          strokeWidth: sw,
          interiorMarkup: bretonWrap,
        })}
        ${renderSeamlessFrontLimb({
          fillPath: lCrossForearm,
          openStrokePath: lCrossOpenBody,
          fill,
          ink,
          strokeWidth: sw,
          interiorMarkup: bretonForearm,
        })}
        ${folds}
      </g>
    `,
    leftHandMarkup,
    rightHandMarkup,
  };
}

/**
 * 构建整身 Open Peeps 姿势绑定模板的多平面图层。
 * 核心特征：
 * - 所有后置手臂/衣袖通过 `renderTwoPassFusedGarment` 无缝融合进躯干大轮廓，彻底杜绝腋下黑线与垫肩；
 * - 全身线条粗细、深色高反差衣褶、开口手腕漫画手掌、防穿模裙摆均由统一几何状态驱动。
 */
export function buildInkPoseTemplateLayers(
  ctx: IkRenderContext,
  style: InkOutfitStyle,
  build: InkBuildMetrics
): InkTemplateLayers {
  const { rig, palette, character } = ctx;
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;

  const geom = solveInkPoseGeometry(ctx, style, build);
  const cx = rig.cx + geom.torsoShiftX;
  const waistHalfW = rig.waistHalfW * build.waistScale;
  const hipHalfW = rig.hipHalfW * build.hipScale;
  const chestHalfW = rig.chestHalfW * build.shoulderScale;

  const legsBase = renderTemplateLegs(ctx, geom, build);
  const torsoBase = renderTemplateTorsoBase(ctx, geom);
  const socks = renderTemplateSocks(ctx, geom);
  const bottoms = renderTemplateBottoms(ctx, style, geom, build);
  const shoesFront = renderTemplateShoes(ctx, geom);

  // ---------------------- INNER TOP + BACK SLEEVES (FUSED) ----------------------
  const hemY = style.isLongHemTop ? rig.hipY + 24 : rig.hipY + 2;
  const isTank = style.topVariant === 'sleeveless';
  const hideInnerSleeves = hasSleevedOuterwear(character.parts.outerwear);

  const fusedTorso = isTank
    ? null
    : buildFusedTorsoGarmentPath({
        cx,
        neckBaseY: rig.neckBaseY,
        shoulderY: rig.shoulderY,
        chestY: rig.chestY,
        waistY: rig.waistY,
        hipY: rig.hipY,
        neckHalfW: rig.neckHalfW + 1.2,
        chestHalfW,
        waistHalfW,
        hipHalfW,
        pelvisShiftX: geom.hipCx - cx,
        shoulderTiltY: geom.shoulderTiltY,
        hipTiltY: geom.hipTiltY,
        leftShoulder: geom.leftShoulder,
        rightShoulder: geom.rightShoulder,
        leftElbow: geom.leftElbow,
        rightElbow: geom.rightElbow,
        leftArmFront: geom.leftArmFront,
        rightArmFront: geom.rightArmFront,
        hemOffset: hemY - rig.hipY,
        flare: 2,
        shoulderOutset: 1.4,
        armpitDrop: 17,
      });

  let innerLeftSleeveFront = '';
  let innerRightSleeveFront = '';
  let innerCrossedSleeves = '';
  const innerBackSleevePaths: string[] = [];

  if (!isTank && !hideInnerSleeves && fusedTorso) {
    if (geom.isCrossedArms) {
      innerCrossedSleeves = renderCrossedArmsBlock({ ctx, style, geom, build, mode: 'innerTop' })
        .armMarkup;
    } else {
      const underVest = style.outerVariant === 'vest';
      const buildSideSleeve = (side: 'left' | 'right', isFront: boolean, isPocket: boolean) => {
        const s = side === 'left' ? geom.leftShoulder : geom.rightShoulder;
        const e = side === 'left' ? geom.leftElbow : geom.rightElbow;
        const w = side === 'left' ? geom.leftWrist : geom.rightWrist;
        const shoulderTopTarget =
          side === 'left'
            ? fusedTorso.leftShoulderResult.shoulderTop
            : fusedTorso.rightShoulderResult.shoulderTop;
        const res = buildTemplateSleevePaths({
          side,
          torsoCenterX: cx,
          shoulder: s,
          elbow: e,
          wrist: w,
          rig,
          build,
          isShort: style.isShortSleeve,
          isWide: style.isWideSleeveTop,
          isOuter: false,
          isPocket,
          isPuffed: style.topVariant === 'lace',
          isFront,
          shoulderTopTarget,
          underVest,
        });
        if (!res.fillPath) return;
        if (isFront) {
          let bretonStripes = '';
          if (style.topVariant === 'breton') {
            const sleeveClipId = `${ctx.clipPrefix}-ik-tpl-breton-slv-${side}`;
            const maxY = Math.max(s.y, e.y, w.y) + 20;
            const stripes: string[] = [];
            for (let y = rig.shoulderY + 10; y <= maxY; y += 14) {
              stripes.push(
                `<rect x="0" y="${y.toFixed(1)}" width="320" height="5.5" fill="${palette.topSecondary.base}"/>`
              );
            }
            bretonStripes = `
              <defs><clipPath id="${sleeveClipId}"><path d="${res.fillPath}"/></clipPath></defs>
              <g clip-path="url(#${sleeveClipId})">${stripes.join('')}</g>
            `;
          }
          const markup = `
            <g data-ik="tpl-inner-sleeve-${side}">
              ${renderSeamlessFrontLimb({
                fillPath: res.fillPath,
                openStrokePath: res.openStrokePath,
                fill: palette.topPrimary.base,
                ink,
                strokeWidth: sw,
                interiorMarkup: bretonStripes,
              })}
            </g>
          `;
          if (side === 'left') innerLeftSleeveFront = markup;
          else innerRightSleeveFront = markup;
        } else {
          innerBackSleevePaths.push(res.fillPath);
        }
      };
      buildSideSleeve('left', geom.leftArmFront, geom.leftHandPocket);
      buildSideSleeve('right', geom.rightArmFront, geom.rightHandPocket);
    }
  }

  let innerTopMarkup = '';
  const topDetails = renderTemplateInnerTopDetails({ ctx, style, geom, hemY });

  if (isTank || !fusedTorso) {
    const lShY = rig.shoulderY + 3 - geom.shoulderTiltY * 0.5;
    const rShY = rig.shoulderY + 3 + geom.shoulderTiltY * 0.5;
    const hemL = geom.waistCx - hipHalfW - 4;
    const hemR = geom.waistCx + hipHalfW + 1;
    const tankPath = `
      M ${(cx - 19).toFixed(1)} ${(rig.neckBaseY + 12).toFixed(1)}
      L ${(cx - 28).toFixed(1)} ${(lShY + 6).toFixed(1)}
      C ${(cx - 32).toFixed(1)} ${(rig.chestY - 2).toFixed(1)}, ${(hemL + 2).toFixed(1)} ${(rig.waistY + 6).toFixed(1)}, ${hemL.toFixed(1)} ${hemY.toFixed(1)}
      Q ${geom.waistCx.toFixed(1)} ${(hemY + 7).toFixed(1)} ${hemR.toFixed(1)} ${hemY.toFixed(1)}
      C ${(hemR - 2).toFixed(1)} ${(rig.waistY + 6).toFixed(1)}, ${(cx + 30).toFixed(1)} ${(rig.chestY - 2).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(rShY + 6).toFixed(1)}
      L ${(cx + 18).toFixed(1)} ${(rig.neckBaseY + 12).toFixed(1)}
      Q ${(cx + 2).toFixed(1)} ${(rig.neckBaseY + 30).toFixed(1)} ${(cx - 19).toFixed(1)} ${(rig.neckBaseY + 12).toFixed(1)}
      Z
    `;
    innerTopMarkup = `
      <g data-ik="tpl-inner-tank">
        <path d="${tankPath}" fill="${palette.topPrimary.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${topDetails.interiorMarkup}
        ${topDetails.foregroundMarkup}
      </g>
    `;
  } else {
    let bretonInterior = '';
    if (style.topVariant === 'breton') {
      const clipId = `${ctx.clipPrefix}-ik-tpl-breton`;
      const stripes: string[] = [];
      for (let y = rig.shoulderY + 10; y < hemY + 6; y += 14) {
        stripes.push(
          `<rect x="${(cx - 115).toFixed(1)}" y="${y.toFixed(1)}" width="230" height="5.5" fill="${palette.topSecondary.base}"/>`
        );
      }
      const clipPaths = [...innerBackSleevePaths, fusedTorso.path]
        .map((d) => `<path d="${d}"/>`)
        .join('');
      bretonInterior = `
        <defs><clipPath id="${clipId}">${clipPaths}</clipPath></defs>
        <g clip-path="url(#${clipId})">${stripes.join('')}</g>
      `;
    }

    innerTopMarkup = `
      <g data-ik="tpl-inner-top">
        ${renderTwoPassFusedGarment({
          backSleevePaths: innerBackSleevePaths,
          torsoPaths: [fusedTorso.path],
          fill: palette.topPrimary.base,
          ink,
          strokeWidth: sw,
          detailStrokeWidth: dw,
          underarmCreasePaths: fusedTorso.underarmCreasePaths,
          interiorOverlayMarkup: `${bretonInterior}${topDetails.interiorMarkup}`,
          foregroundDetailsMarkup: topDetails.foregroundMarkup,
        })}
      </g>
    `;
  }

  // ---------------------- OUTERWEAR + BACK SLEEVES (FUSED) ----------------------
  let outerwearBack = '';
  let outerwearFront = '';
  let outerLeftSleeveFront = '';
  let outerRightSleeveFront = '';
  let outerCrossedSleeves = '';

  if (style.outerVariant !== 'none') {
    const outFill = palette.outerPrimary.base;
    const outDark = palette.outerPrimary.dark;
    const outTrim = palette.outerSecondary.base;
    const outCrease = isDarkInkTone(outFill) ? '#FAF9F5' : ink;
    const isLongCoat =
      style.outerVariant === 'openLongCoat' || style.outerVariant === 'chineseLongCoat';
    const outerHemY =
      character.parts.outerwear === 'mingPifeng' ||
      character.parts.outerwear === 'songBeizi' ||
      character.parts.outerwear === 'mingBijiaLong'
        ? rig.kneeY + 52
        : isLongCoat
          ? rig.kneeY + 24
          : rig.hipY + 26;

    if (isLongCoat) {
      outerwearBack = `
        <g data-ik="tpl-outer-back">
          <path d="M ${(geom.hipCx - hipHalfW - 14).toFixed(1)} ${(rig.hipY - 8).toFixed(1)}
            L ${(geom.hipCx - hipHalfW - 22).toFixed(1)} ${outerHemY.toFixed(1)}
            Q ${geom.hipCx.toFixed(1)} ${(outerHemY + 10).toFixed(1)} ${(geom.hipCx + hipHalfW + 20).toFixed(1)} ${outerHemY.toFixed(1)}
            L ${(geom.hipCx + hipHalfW + 12).toFixed(1)} ${(rig.hipY - 8).toFixed(1)} Z"
            fill="${outDark}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        </g>
      `;
    }

    // 无袖比甲/马甲收窄肩带至真实肩窝，防止掩盖肩袖过渡
    const outShoulderOutset = style.outerVariant === 'vest' ? -3.4 : 4.0;
    const leftOutRes = solveOpenPanelShoulderSide({
      side: 'left',
      neckEdge: { x: cx - rig.neckHalfW - 6, y: rig.neckBaseY + 3 },
      shoulder: geom.leftShoulder,
      elbow: geom.leftElbow,
      baseShoulderTopY: rig.shoulderY + 1 - geom.shoulderTiltY * 0.5,
      chestEdgeX: cx - chestHalfW - 2.5 + (geom.hipCx - cx) * 0.2,
      chestY: rig.chestY,
      armFront: geom.leftArmFront,
      shoulderOutset: outShoulderOutset,
      baseArmpitDrop: 16,
    });
    const rightOutRes = solveOpenPanelShoulderSide({
      side: 'right',
      neckEdge: { x: cx + rig.neckHalfW + 5, y: rig.neckBaseY + 3 },
      shoulder: geom.rightShoulder,
      elbow: geom.rightElbow,
      baseShoulderTopY: rig.shoulderY + 1 + geom.shoulderTiltY * 0.5,
      chestEdgeX: cx + chestHalfW + 2.5 + (geom.hipCx - cx) * 0.2,
      chestY: rig.chestY,
      armFront: geom.rightArmFront,
      shoulderOutset: outShoulderOutset,
      baseArmpitDrop: 16,
    });

    const outerBackSleevePaths: string[] = [];
    if (style.outerVariant !== 'vest') {
      if (geom.isCrossedArms) {
        outerCrossedSleeves = renderCrossedArmsBlock({ ctx, style, geom, build, mode: 'outerwear' })
          .armMarkup;
      } else {
        const buildOuterSide = (side: 'left' | 'right', isFront: boolean, isPocket: boolean) => {
          const s = side === 'left' ? geom.leftShoulder : geom.rightShoulder;
          const e = side === 'left' ? geom.leftElbow : geom.rightElbow;
          const w = side === 'left' ? geom.leftWrist : geom.rightWrist;
          const shoulderTopTarget =
            side === 'left' ? leftOutRes.shoulderApex : rightOutRes.shoulderApex;
          const res = buildTemplateSleevePaths({
            side,
            torsoCenterX: cx,
            shoulder: s,
            elbow: e,
            wrist: w,
            rig,
            build,
            isShort: false,
            isWide: style.isWideSleeveOuter,
            isOuter: true,
            isPocket,
            isPuffed: false,
            isFront,
            shoulderTopTarget,
          });
          if (!res.fillPath) return;
          if (isFront) {
            const markup = `
              <g data-ik="tpl-outer-sleeve-${side}">
                ${renderSeamlessFrontLimb({
                  fillPath: res.fillPath,
                  openStrokePath: res.openStrokePath,
                  fill: outFill,
                  ink,
                  strokeWidth: sw,
                })}
              </g>
            `;
            if (side === 'left') outerLeftSleeveFront = markup;
            else outerRightSleeveFront = markup;
          } else {
            outerBackSleevePaths.push(res.fillPath);
          }
        };
        buildOuterSide('left', geom.leftArmFront, geom.leftHandPocket);
        buildOuterSide('right', geom.rightArmFront, geom.rightHandPocket);
      }
    }

    const leftOutX = geom.hipCx - hipHalfW - (isLongCoat ? 16 : 9);
    const rightOutX = geom.hipCx + hipHalfW + (isLongCoat ? 14 : 7);
    const isClosedChinese = style.outerVariant === 'chineseJacket';
    const openGapLeft = isClosedChinese ? cx + 1 : cx - 10;
    const openGapRight = isClosedChinese ? cx + 2 : cx + 15;

    const leftPanel = `
      M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)}
      Q ${leftOutRes.shoulderCap.x.toFixed(1)} ${leftOutRes.shoulderCap.y.toFixed(1)},
        ${leftOutRes.shoulderApex.x.toFixed(1)} ${leftOutRes.shoulderApex.y.toFixed(1)}
      C ${leftOutRes.underarmEntry.x.toFixed(1)} ${leftOutRes.underarmEntry.y.toFixed(1)},
        ${leftOutRes.armpitPivot.x.toFixed(1)} ${(leftOutRes.armpitPivot.y - 2).toFixed(1)},
        ${leftOutRes.armpitPivot.x.toFixed(1)} ${leftOutRes.armpitPivot.y.toFixed(1)}
      C ${(leftOutX - 2).toFixed(1)} ${(rig.waistY + 4).toFixed(1)},
        ${(leftOutX - 4).toFixed(1)} ${(outerHemY - 36).toFixed(1)},
        ${leftOutX.toFixed(1)} ${outerHemY.toFixed(1)}
      L ${openGapLeft.toFixed(1)} ${(outerHemY + 3).toFixed(1)}
      L ${(openGapLeft - 2).toFixed(1)} ${(rig.chestY + 10).toFixed(1)}
      L ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} Z
    `;

    const rightPanel = `
      M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)}
      Q ${rightOutRes.shoulderCap.x.toFixed(1)} ${rightOutRes.shoulderCap.y.toFixed(1)},
        ${rightOutRes.shoulderApex.x.toFixed(1)} ${rightOutRes.shoulderApex.y.toFixed(1)}
      C ${rightOutRes.underarmEntry.x.toFixed(1)} ${rightOutRes.underarmEntry.y.toFixed(1)},
        ${rightOutRes.armpitPivot.x.toFixed(1)} ${(rightOutRes.armpitPivot.y - 2).toFixed(1)},
        ${rightOutRes.armpitPivot.x.toFixed(1)} ${rightOutRes.armpitPivot.y.toFixed(1)}
      C ${(rightOutX + 2).toFixed(1)} ${(rig.waistY + 4).toFixed(1)},
        ${(rightOutX + 4).toFixed(1)} ${(outerHemY - 36).toFixed(1)},
        ${rightOutX.toFixed(1)} ${outerHemY.toFixed(1)}
      L ${openGapRight.toFixed(1)} ${(outerHemY + 3).toFixed(1)}
      L ${(openGapRight + 1).toFixed(1)} ${(rig.chestY + 10).toFixed(1)}
      L ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} Z
    `;

    const collarAndDetails = style.isChineseOuter
      ? `
        <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(openGapLeft - 2).toFixed(1)} ${(rig.chestY + 10).toFixed(1)} L ${openGapLeft.toFixed(1)} ${(outerHemY + 3).toFixed(1)}" fill="none" stroke="${outTrim}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(openGapRight + 1).toFixed(1)} ${(rig.chestY + 10).toFixed(1)} L ${openGapRight.toFixed(1)} ${(outerHemY + 3).toFixed(1)}" fill="none" stroke="${outTrim}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(openGapLeft - 2).toFixed(1)} ${(rig.chestY + 10).toFixed(1)} L ${openGapLeft.toFixed(1)} ${(outerHemY + 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(openGapRight + 1).toFixed(1)} ${(rig.chestY + 10).toFixed(1)} L ${openGapRight.toFixed(1)} ${(outerHemY + 3).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linejoin="round"/>
        <line x1="${(openGapLeft - 6).toFixed(1)}" y1="${(rig.chestY + 16).toFixed(1)}" x2="${(openGapRight + 6).toFixed(1)}" y2="${(rig.chestY + 16).toFixed(1)}" stroke="${outTrim}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${(cx + 2).toFixed(1)}" cy="${(rig.chestY + 16).toFixed(1)}" r="2.8" fill="${outTrim}" stroke="${ink}" stroke-width="1.6"/>
      `
      : `
        <path d="M ${(cx - rig.neckHalfW - 6).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(cx - 28).toFixed(1)} ${(rig.neckBaseY + 26).toFixed(1)} L ${(cx - 17).toFixed(1)} ${(rig.neckBaseY + 35).toFixed(1)} L ${(cx - 11).toFixed(1)} ${(rig.chestY + 12).toFixed(1)} Z" fill="${outFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M ${(cx + rig.neckHalfW + 5).toFixed(1)} ${(rig.neckBaseY + 3).toFixed(1)} L ${(cx + 29).toFixed(1)} ${(rig.neckBaseY + 25).toFixed(1)} L ${(cx + 20).toFixed(1)} ${(rig.neckBaseY + 35).toFixed(1)} L ${(cx + 15).toFixed(1)} ${(rig.chestY + 12).toFixed(1)} Z" fill="${outFill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <rect x="${(leftOutX + 12).toFixed(1)}" y="${(rig.waistY + 16).toFixed(1)}" width="18" height="20" rx="2.5" fill="none" stroke="${outCrease}" stroke-width="${dw}"/>
        <rect x="${(rightOutX - 28).toFixed(1)}" y="${(rig.waistY + 16).toFixed(1)}" width="16" height="20" rx="2.5" fill="none" stroke="${outCrease}" stroke-width="${dw}"/>
        <circle cx="${(openGapLeft - 6).toFixed(1)}" cy="${(rig.chestY + 34).toFixed(1)}" r="2.4" fill="${outTrim}" stroke="${ink}" stroke-width="1.6"/>
        <circle cx="${(openGapLeft - 6).toFixed(1)}" cy="${(rig.waistY + 2).toFixed(1)}" r="2.4" fill="${outTrim}" stroke="${ink}" stroke-width="1.6"/>
      `;

    outerwearFront = `
      <g data-ik="tpl-outer-front">
        ${renderTwoPassFusedGarment({
          backSleevePaths: outerBackSleevePaths,
          torsoPaths: [leftPanel, rightPanel],
          fill: outFill,
          ink,
          strokeWidth: sw,
          detailStrokeWidth: dw,
          underarmCreasePaths: [leftOutRes.underarmCreasePath, rightOutRes.underarmCreasePath].filter(
            Boolean
          ),
          foregroundDetailsMarkup: collarAndDetails,
        })}
      </g>
    `;
  }

  // ---------------------- BARE ARMS & HANDS ----------------------
  let armLeftBack = '';
  let armRightBack = '';
  let armLeftFront = '';
  let armRightFront = '';
  let handLeftFront = '';
  let handRightFront = '';
  const poseHighlightChunks: string[] = [];

  if (geom.isCrossedArms) {
    const crossedBare = renderCrossedArmsBlock({ ctx, style, geom, build, mode: 'bare' });
    armLeftFront = crossedBare.armMarkup;
    handLeftFront = crossedBare.leftHandMarkup;
    handRightFront = crossedBare.rightHandMarkup;
    poseHighlightChunks.push(
      crossedBare.armMarkup,
      crossedBare.leftHandMarkup,
      crossedBare.rightHandMarkup
    );
  } else {
    const leftRes = renderTemplateArmWithHand({ side: 'left', ctx, geom, build });
    const rightRes = renderTemplateArmWithHand({ side: 'right', ctx, geom, build });
    if (geom.leftArmFront) {
      armLeftFront = leftRes.armMarkup;
      handLeftFront = leftRes.handMarkup;
    } else {
      armLeftBack = `<g data-ik="tpl-arm-wrap-left">${leftRes.armMarkup}${leftRes.handMarkup}</g>`;
    }

    if (geom.rightArmFront) {
      armRightFront = rightRes.armMarkup;
      handRightFront = rightRes.handMarkup;
    } else {
      armRightBack = `<g data-ik="tpl-arm-wrap-right">${rightRes.armMarkup}${rightRes.handMarkup}</g>`;
    }

    poseHighlightChunks.push(
      leftRes.armMarkup,
      leftRes.handMarkup,
      rightRes.armMarkup,
      rightRes.handMarkup
    );
  }

  // 抱臂模式下前景内搭/外套袖片置于 innerLeftSleeveFront / outerLeftSleeveFront 维持准确点击类目
  if (geom.isCrossedArms) {
    innerLeftSleeveFront = innerCrossedSleeves;
    outerLeftSleeveFront = outerCrossedSleeves;
  }

  const highlightByCategory: Partial<Record<CategoryId, string[]>> = {
    silhouette: [legsBase, torsoBase],
    pose: poseHighlightChunks.filter(Boolean),
    innerTop: [innerTopMarkup, innerLeftSleeveFront, innerRightSleeveFront].filter(Boolean),
    outerwear: [outerwearBack, outerwearFront, outerLeftSleeveFront, outerRightSleeveFront].filter(
      Boolean
    ),
    bottoms: [bottoms],
    socks: [socks],
    shoes: [shoesFront],
  };

  return {
    outerwearBack,
    legsBase,
    socks,
    torsoBase,
    bottoms,
    shoesFront,
    innerTop: innerTopMarkup,
    outerwearFront,
    armLeftBack,
    armRightBack,
    armLeftFront,
    innerLeftSleeveFront,
    outerLeftSleeveFront,
    handLeftFront,
    armRightFront,
    innerRightSleeveFront,
    outerRightSleeveFront,
    handRightFront,
    highlightByCategory,
  };
}
