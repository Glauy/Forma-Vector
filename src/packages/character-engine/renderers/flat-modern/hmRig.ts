import { resolveEffectivePoseDescriptor } from '../../core/poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from '../../core/poseSolver';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type { FigureCharacter, SolvedAnatomyRig } from '../../types';

export interface FlatModernRig extends SolvedAnatomyRig {
  facing: 1 | -1;
  headCx: number;
  neckTopX: number;
  nearShoulderW: number;
  farShoulderW: number;
}

/**
 * 现代扁平几何独立骨相解算器（8.0H Humaaans 小头雕塑几何骨骼系统）。
 * 画布坐标系：320 x 680。
 */
export function solveFlatModernRig(character: FigureCharacter): FlatModernRig {
  const cx = 158;
  const facing: 1 | -1 = 1;
  const { silhouette, pose, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  const descriptor = resolveEffectivePoseDescriptor(character, pose);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 8.6,
          shoulderHalfW: 41.0,
          chestHalfW: 43.5,
          waistHalfW: 45.0,
          hipHalfW: 51.0,
          armWidth: 14.5,
          thighHalfW: 23.0,
          calfHalfW: 12.6,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 12.0,
            shoulderHalfW: 59.0,
            chestHalfW: 50.5,
            waistHalfW: 36.0,
            hipHalfW: 41.0,
            armWidth: 17.2,
            thighHalfW: 22.8,
            calfHalfW: 13.8,
          }
        : {
            neckHalfW: 10.2,
            shoulderHalfW: 50.0,
            chestHalfW: 46.0,
            waistHalfW: 39.5,
            hipHalfW: 43.5,
            armWidth: 15.2,
            thighHalfW: 21.6,
            calfHalfW: 12.8,
          };

  const headTopY = 52;
  const headCenterY = 91;
  const chinY = 128;
  const neckBaseY = 148;
  const shoulderY = 164;
  const chestY = 224;
  const waistY = 286;
  const hipY = 336;
  const crotchY = 364;
  const kneeY = 492;
  const ankleY = 602;
  const soleY = 636;

  const nearShoulderW = dims.shoulderHalfW * 1.06;
  const farShoulderW = dims.shoulderHalfW * 0.88;
  const headCx = cx + facing * 4.5;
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
    stanceHalf: Math.max(24, dims.hipHalfW * 0.54),
    maxPelvisShiftX: 6.8,
    elbowBaseY: shoulderY + 90,
    wristBaseY: hipY + 4,
    propCarryWristY: chestY + 20,
    propCarryWristDx: 15,
    propCarryElbowDx: 22,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  // Humaaans 标志性小头雕塑比例因子（0.88x），与大色块躯干形成强烈视觉反差
  const baseHeadScale = 0.88;
  const clampedScale = Math.max(0.76, Math.min(1.18, (character.headScale || 1) * baseHeadScale));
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
