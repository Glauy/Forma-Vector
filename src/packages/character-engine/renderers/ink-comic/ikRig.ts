import { resolveEffectivePoseDescriptor } from '../../core/poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from '../../core/poseSolver';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type { FigureCharacter, SolvedAnatomyRig } from '../../types';

export interface InkComicRig extends SolvedAnatomyRig {
  /** +1 = relaxed 3/4 facing viewer-right */
  facing: 1 | -1;
  /** Subtle forward head shift for expressive editorial comic posture */
  headCx: number;
  neckTopX: number;
  nearShoulderW: number;
  farShoulderW: number;
}

/**
 * 黑白手绘墨线独立骨相解算器（5.7H~5.9H Open Peeps 多元群像骨骼系统）。
 * 画布坐标系：320 x 680（完整兼容所有镜头与导出）。
 *
 * 独立骨相设计原则（彻底告别千篇一律的细长纸娃娃）：
 * - 紧凑亲和的 ~5.8H 漫画头身（微放大头部 1.05x + 扎实接地腿长，鞋底 y=594~608）；
 * - 3 种高度差异化的真实漫画体型：圆润丰盈 / 紧凑日常 / 厚实壮硕；
 * - 接入统一姿态联合解算器，完整支持 10 种骨骼姿态与参考图提姿微调。
 */
export function solveInkComicRig(character: FigureCharacter): InkComicRig {
  const cx = 158;
  const facing: 1 | -1 = 1;
  const { silhouette, pose, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  const descriptor = resolveEffectivePoseDescriptor(character, pose);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 10.6,
          shoulderHalfW: 43.0,
          chestHalfW: 41.5,
          waistHalfW: 37.5,
          hipHalfW: 48.5,
          armWidth: 15.6,
          thighHalfW: 24.6,
          calfHalfW: 16.4,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 14.6,
            shoulderHalfW: 56.5,
            chestHalfW: 50.5,
            waistHalfW: 44.5,
            hipHalfW: 45.5,
            armWidth: 18.4,
            thighHalfW: 24.6,
            calfHalfW: 16.8,
          }
        : {
            neckHalfW: 12.0,
            shoulderHalfW: 47.0,
            chestHalfW: 42.5,
            waistHalfW: 36.2,
            hipHalfW: 42.2,
            armWidth: 15.6,
            thighHalfW: 21.8,
            calfHalfW: 14.8,
          };

  const vertical =
    silhouette === 'feminine'
      ? {
          headTopY: 48,
          headCenterY: 92,
          chinY: 135,
          neckBaseY: 157,
          shoulderY: 174,
          chestY: 230,
          waistY: 294,
          hipY: 342,
          crotchY: 370,
          kneeY: 478,
          ankleY: 560,
          soleY: 594,
        }
      : silhouette === 'athletic'
        ? {
            headTopY: 46,
            headCenterY: 90,
            chinY: 133,
            neckBaseY: 156,
            shoulderY: 174,
            chestY: 234,
            waistY: 298,
            hipY: 346,
            crotchY: 374,
            kneeY: 488,
            ankleY: 574,
            soleY: 608,
          }
        : {
            headTopY: 48,
            headCenterY: 92,
            chinY: 135,
            neckBaseY: 157,
            shoulderY: 174,
            chestY: 232,
            waistY: 296,
            hipY: 344,
            crotchY: 372,
            kneeY: 484,
            ankleY: 568,
            soleY: 602,
          };

  const {
    headTopY,
    headCenterY,
    chinY,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    crotchY,
    kneeY,
    ankleY,
    soleY,
  } = vertical;

  const nearShoulderW = dims.shoulderHalfW * 1.06;
  const farShoulderW = dims.shoulderHalfW * 0.88;
  const headCx = cx + facing * 5;
  const neckTopX = cx + facing * 1.8;

  const profile: StyleRigProfile = {
    cx,
    headTopY,
    headCenterY,
    chinY,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    crotchY,
    kneeY,
    ankleY,
    soleY,
    ...dims,
    leftShoulderOffset: nearShoulderW,
    rightShoulderOffset: farShoulderW,
    shoulderDropY: 6,
    stanceHalf: Math.max(22, dims.hipHalfW * 0.54),
    maxPelvisShiftX: 6.0,
    elbowBaseY: shoulderY + 86,
    wristBaseY: hipY + 10,
    propCarryWristY: chestY + 20,
    propCarryWristDx: 14,
    propCarryElbowDx: 23,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  // Open Peeps 漫画原生亲和头身放大因子（1.05x），凸显紧凑头身与面部表情张力
  const baseHeadScale = 1.05;
  const clampedScale = Math.max(0.88, Math.min(1.34, (character.headScale || 1) * baseHeadScale));
  const clampedTilt = Math.max(-14, Math.min(14, (character.headTilt || 0) + solved.headTiltDeg));
  const transforms: string[] = [];
  if (Math.abs(clampedTilt) > 0.01) {
    transforms.push(`rotate(${clampedTilt.toFixed(1)} ${headCx.toFixed(1)} ${neckBaseY})`);
  }
  if (Math.abs(clampedScale - 1) > 0.005) {
    transforms.push(
      `translate(${headCx.toFixed(1)} ${neckBaseY}) scale(${clampedScale.toFixed(3)}) translate(${(-headCx).toFixed(1)} ${-neckBaseY})`
    );
  }
  const headTransformAttr = transforms.length > 0 ? ` transform="${transforms.join(' ')}"` : '';

  return {
    cx,
    facing,
    headCx,
    neckTopX,
    nearShoulderW,
    farShoulderW,
    headTopY,
    headCenterY,
    chinY,
    neckBaseY,
    shoulderY,
    chestY,
    waistY,
    hipY,
    crotchY,
    kneeY,
    ankleY,
    soleY,
    ...dims,
    ...solved,
    headTransformAttr,
  };
}

export { buildAnatomicalLegPath, buildSegmentedLimbPath };
