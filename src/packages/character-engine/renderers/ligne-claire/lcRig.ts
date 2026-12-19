import { resolveEffectivePoseDescriptor } from '../../core/poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from '../../core/poseSolver';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type { FigureCharacter, SolvedAnatomyRig } from '../../types';

export interface LigneClaireRig extends SolvedAnatomyRig {
  /** +1 = 3/4 facing viewer-right (default), -1 = 3/4 facing viewer-left */
  facing: 1 | -1;
  /** Forward-shifted head center X for relaxed 3/4 editorial posture */
  headCx: number;
  /** Subtle head-neck connection X offset */
  neckTopX: number;
  /** Asymmetric 3/4 shoulder widths (near/back shoulder broader, far/front shoulder foreshortened) */
  nearShoulderW: number;
  farShoulderW: number;
}

/**
 * 经典欧漫清线独立骨相解算器（6.2H~6.4H 法比绘本冒险漫画比例）。
 * 画布坐标系：320 x 680（完整兼容所有镜头与导出）。
 */
export function solveLigneClaireRig(character: FigureCharacter): LigneClaireRig {
  const cx = 158;
  const facing: 1 | -1 = 1;
  const { silhouette, pose, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  const descriptor = resolveEffectivePoseDescriptor(character, pose);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 10.0,
          shoulderHalfW: 40.5,
          chestHalfW: 35.0,
          waistHalfW: 27.5,
          hipHalfW: 40.2,
          armWidth: 12.6,
          thighHalfW: 19.8,
          calfHalfW: 13.0,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 14.4,
            shoulderHalfW: 56.5,
            chestHalfW: 49.5,
            waistHalfW: 44.0,
            hipHalfW: 44.5,
            armWidth: 17.2,
            thighHalfW: 23.2,
            calfHalfW: 15.8,
          }
        : {
            neckHalfW: 12.0,
            shoulderHalfW: 47.5,
            chestHalfW: 41.2,
            waistHalfW: 34.5,
            hipHalfW: 40.6,
            armWidth: 14.4,
            thighHalfW: 20.8,
            calfHalfW: 14.0,
          };

  const vertical =
    silhouette === 'feminine'
      ? {
          headTopY: 48,
          headCenterY: 92,
          chinY: 135,
          neckBaseY: 158,
          shoulderY: 175,
          chestY: 231,
          waistY: 292,
          hipY: 338,
          crotchY: 364,
          kneeY: 478,
          ankleY: 572,
          soleY: 606,
        }
      : silhouette === 'athletic'
        ? {
            headTopY: 44,
            headCenterY: 89,
            chinY: 133,
            neckBaseY: 157,
            shoulderY: 174,
            chestY: 232,
            waistY: 296,
            hipY: 342,
            crotchY: 368,
            kneeY: 488,
            ankleY: 584,
            soleY: 620,
          }
        : {
            headTopY: 46,
            headCenterY: 91,
            chinY: 134,
            neckBaseY: 158,
            shoulderY: 175,
            chestY: 232,
            waistY: 294,
            hipY: 340,
            crotchY: 366,
            kneeY: 484,
            ankleY: 578,
            soleY: 614,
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

  const nearShoulderW = dims.shoulderHalfW * 1.08;
  const farShoulderW = dims.shoulderHalfW * 0.87;
  const headCx = cx + facing * 5.2;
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
    shoulderDropY: 7,
    stanceHalf: Math.max(22, dims.hipHalfW * 0.54),
    maxPelvisShiftX: 6.2,
    elbowBaseY: shoulderY + 91,
    wristBaseY: hipY + 12,
    propCarryWristY: chestY + 20,
    propCarryWristDx: 13,
    propCarryElbowDx: 23,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  const clampedScale = Math.max(0.86, Math.min(1.3, character.headScale || 1));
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
