import { resolveEffectivePoseDescriptor } from '../../core/poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from '../../core/poseSolver';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type { FigureCharacter, SolvedAnatomyRig } from '../../types';

export interface CityPopRig extends SolvedAnatomyRig {
  /** +1 = relaxed 3/4 facing viewer-right */
  facing: 1 | -1;
  /** Slightly forward-set 3/4 head center for approachable magazine editorial posture */
  headCx: number;
  neckTopX: number;
  /** Asymmetric dropped-shoulder 3/4 widths */
  nearShoulderW: number;
  farShoulderW: number;
}

/**
 * 都市漫志清线独立骨相解算器（5.5H~5.7H 东京独立杂志落肩宽廓骨骼系统）。
 * 画布坐标系：320 x 680（完整兼容所有镜头与导出）。
 */
export function solveCityPopRig(character: FigureCharacter): CityPopRig {
  const cx = 158;
  const facing: 1 | -1 = 1;
  const { silhouette, pose, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  const descriptor = resolveEffectivePoseDescriptor(character, pose);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 10.8,
          shoulderHalfW: 47.0,
          chestHalfW: 42.0,
          waistHalfW: 36.0,
          hipHalfW: 44.5,
          armWidth: 14.8,
          thighHalfW: 22.0,
          calfHalfW: 15.0,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 14.8,
            shoulderHalfW: 60.0,
            chestHalfW: 54.0,
            waistHalfW: 49.0,
            hipHalfW: 48.5,
            armWidth: 18.8,
            thighHalfW: 25.0,
            calfHalfW: 17.0,
          }
        : {
            neckHalfW: 12.8,
            shoulderHalfW: 54.0,
            chestHalfW: 48.0,
            waistHalfW: 43.0,
            hipHalfW: 45.5,
            armWidth: 16.6,
            thighHalfW: 23.0,
            calfHalfW: 15.8,
          };

  const vertical =
    silhouette === 'feminine'
      ? {
          headTopY: 44,
          headCenterY: 93,
          chinY: 142,
          neckBaseY: 166,
          shoulderY: 184,
          chestY: 242,
          waistY: 304,
          hipY: 352,
          crotchY: 380,
          kneeY: 478,
          ankleY: 560,
          soleY: 596,
        }
      : silhouette === 'athletic'
        ? {
            headTopY: 42,
            headCenterY: 91,
            chinY: 140,
            neckBaseY: 165,
            shoulderY: 184,
            chestY: 244,
            waistY: 308,
            hipY: 356,
            crotchY: 384,
            kneeY: 486,
            ankleY: 572,
            soleY: 608,
          }
        : {
            headTopY: 44,
            headCenterY: 93,
            chinY: 142,
            neckBaseY: 166,
            shoulderY: 184,
            chestY: 242,
            waistY: 306,
            hipY: 354,
            crotchY: 382,
            kneeY: 482,
            ankleY: 566,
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

  const nearShoulderW = dims.shoulderHalfW * 1.09;
  const farShoulderW = dims.shoulderHalfW * 0.87;
  const headCx = cx + facing * 5.0;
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
    shoulderDropY: 8,
    stanceHalf: Math.max(24, dims.hipHalfW * 0.54),
    maxPelvisShiftX: 6.5,
    elbowBaseY: shoulderY + 88,
    wristBaseY: hipY + 10,
    propCarryWristY: chestY + 20,
    propCarryWristDx: 13,
    propCarryElbowDx: 23,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  // 都市漫志原生饱满头部放大因子（1.04x），强化大头短腿的东京杂志松弛比例
  const baseHeadScale = 1.04;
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
