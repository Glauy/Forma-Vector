import { resolveSafePoseForEngine } from '../../core/capabilities';
import { resolveEffectivePoseDescriptor } from '../../core/poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from '../../core/poseSolver';
import { buildAnatomicalLegPath, buildSegmentedLimbPath } from '../../core/rig';
import type { FigureCharacter, SolvedAnatomyRig } from '../../types';

export interface AnimeCelRig extends SolvedAnatomyRig {
  /** 精致二次元近正面微侧头部中心 */
  headCx: number;
  neckTopX: number;
}

/**
 * 精致二次元立绘 6.4H~6.8H 阶梯身高素体解算器（Layered-Wardrobe 分层换装驱动架构）。
 * 统一画布坐标系：320 x 680。
 *
 * 独立骨相定位：
 * - 3 种原生二次元体格自带真实身高与肩宽阶梯：
 *   1. 娇俏少女（6.4H，窄肩 33.5、纤踝 9.4、鞋底 y=618）
 *   2. 清瘦少年（6.6H，轻盈修长、鞋底 y=628）
 *   3. 修长青年（6.8H，宽肩挺拔、鞋底 y=638）
 * - 接入统一姿态联合解算器，锁定 3 个零穿模二次元招牌立绘站姿以保证服设与发丝完整度。
 */
export function solveAnimeCelRig(character: FigureCharacter): AnimeCelRig {
  const cx = 160;
  const { silhouette, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  // 严格收敛至二次元立绘设计师钦定的 3 个零穿模招牌站姿
  const safePose = resolveSafePoseForEngine('anime-cel', character.parts.pose, hasProp);
  const descriptor = resolveEffectivePoseDescriptor(character, safePose, false);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 7.2,
          shoulderHalfW: 33.5,
          chestHalfW: 27.0,
          waistHalfW: 18.6,
          hipHalfW: 33.2,
          armWidth: 8.8,
          thighHalfW: 16.0,
          calfHalfW: 9.4,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 10.6,
            shoulderHalfW: 47.0,
            chestHalfW: 37.5,
            waistHalfW: 26.8,
            hipHalfW: 35.2,
            armWidth: 12.2,
            thighHalfW: 18.6,
            calfHalfW: 11.4,
          }
        : {
            neckHalfW: 8.6,
            shoulderHalfW: 39.5,
            chestHalfW: 31.5,
            waistHalfW: 23.0,
            hipHalfW: 33.4,
            armWidth: 10.6,
            thighHalfW: 17.2,
            calfHalfW: 10.6,
          };

  // 二次元专属三档真实身高阶梯（娇俏少女 6.4H / 清瘦少年 6.6H / 修长青年 6.8H）
  const vertical =
    silhouette === 'feminine'
      ? {
          headTopY: 46,
          headCenterY: 90,
          chinY: 134,
          neckBaseY: 155,
          shoulderY: 172,
          chestY: 224,
          waistY: 284,
          hipY: 330,
          crotchY: 354,
          kneeY: 478,
          ankleY: 582,
          soleY: 618,
        }
      : silhouette === 'athletic'
        ? {
            headTopY: 40,
            headCenterY: 84,
            chinY: 128,
            neckBaseY: 150,
            shoulderY: 168,
            chestY: 222,
            waistY: 284,
            hipY: 332,
            crotchY: 356,
            kneeY: 488,
            ankleY: 600,
            soleY: 638,
          }
        : {
            headTopY: 44,
            headCenterY: 88,
            chinY: 132,
            neckBaseY: 154,
            shoulderY: 171,
            chestY: 225,
            waistY: 287,
            hipY: 335,
            crotchY: 360,
            kneeY: 486,
            ankleY: 590,
            soleY: 628,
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

  const headCx = cx;
  const neckTopX = cx;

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
    leftShoulderOffset: dims.shoulderHalfW,
    rightShoulderOffset: dims.shoulderHalfW,
    shoulderDropY: 6,
    stanceHalf: 19.5,
    maxPelvisShiftX: 6.8,
    elbowBaseY: shoulderY + 94,
    wristBaseY: waistY + 58,
    propCarryWristY: waistY - 34,
    propCarryWristDx: 13,
    propCarryElbowDx: 21,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  const clampedScale = Math.max(0.86, Math.min(1.28, character.headScale || 1));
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
    headCx,
    neckTopX,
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
