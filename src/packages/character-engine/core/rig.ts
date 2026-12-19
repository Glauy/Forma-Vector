import { resolveSafePoseForEngine } from './capabilities';
import { resolveEffectivePoseDescriptor } from './poseDescriptor';
import {
  resolveBottomsSkirtRestriction,
  solvePoseJoints,
  type StyleRigProfile,
} from './poseSolver';
import type { FigureCharacter, Point2D, SolvedAnatomyRig } from '../types';

/**
 * 商业时装插画 7.8 头身秀场素体解算器（Layered-Wardrobe 分层换装驱动架构）。
 * 统一画布坐标系：320 x 680（高腰线 + 修长下肢，头顶 y=42，鞋底 y=636~640）。
 *
 * 独立骨相定位：
 * - 6 套画风中最修长高挑的商业时装画册比例（7.8H~7.9H，腿长占全身 ~50%）；
 * - 3 种原生体型：秀场纤腰（高腰极细腰臀比）/ 时装标准 / 宽肩男模（倒三角 V 型肩腰差）；
 * - 接入统一姿态联合解算器，锁定 3 个零穿模商业秀场招牌站姿以确保高精服装版型贴合。
 */
export function solveAnatomyRig(character: FigureCharacter): SolvedAnatomyRig {
  const cx = 160;
  const { silhouette, prop, bottoms } = character.parts;
  const hasProp = prop !== 'none';
  // 严格收敛至时装插画设计师钦定的 3 个零穿模招牌站姿，并锁定不启用自由扭关节
  const safePose = resolveSafePoseForEngine('editorial-fashion', character.parts.pose, hasProp);
  const descriptor = resolveEffectivePoseDescriptor(character, safePose, false);

  const dims =
    silhouette === 'feminine'
      ? {
          neckHalfW: 9.8,
          shoulderHalfW: 38.5,
          chestHalfW: 32.8,
          waistHalfW: 21.2,
          hipHalfW: 39.0,
          armWidth: 10.8,
          thighHalfW: 18.8,
          calfHalfW: 11.4,
        }
      : silhouette === 'athletic'
        ? {
            neckHalfW: 13.8,
            shoulderHalfW: 53.5,
            chestHalfW: 45.2,
            waistHalfW: 33.2,
            hipHalfW: 39.2,
            armWidth: 15.6,
            thighHalfW: 21.6,
            calfHalfW: 14.2,
          }
        : {
            neckHalfW: 11.6,
            shoulderHalfW: 45.0,
            chestHalfW: 37.8,
            waistHalfW: 28.4,
            hipHalfW: 38.2,
            armWidth: 12.8,
            thighHalfW: 19.8,
            calfHalfW: 12.6,
          };

  // 7.8H 秀场高腰长腿标尺：小巧精致头型 + 高腰线 + 延展下肢
  const headTopY = 42;
  const headCenterY = 81;
  const chinY = 118;
  const neckBaseY = 144;
  const shoulderY = 156;
  const chestY = 210;
  const waistY = 268;
  const hipY = 314;
  const crotchY = 338;
  const kneeY = 478;
  const ankleY = silhouette === 'athletic' ? 606 : silhouette === 'feminine' ? 602 : 604;
  const soleY = ankleY + 34;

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
    shoulderDropY: 5,
    stanceHalf: 18.5,
    maxPelvisShiftX: 7.5,
    elbowBaseY: shoulderY + 90,
    wristBaseY: waistY + 64,
    propCarryWristY: waistY + 20,
    propCarryWristDx: 10,
    propCarryElbowDx: 18,
    skirtRestriction: resolveBottomsSkirtRestriction(bottoms),
  };

  const solved = solvePoseJoints(character, profile, descriptor, hasProp);

  // 时装插画原生小头比例因子（0.96），叠加用户头身调节及姿态倾角后锚定于颈根 (cx, neckBaseY)
  const baseHeadScale = 0.96;
  const clampedScale = Math.max(0.84, Math.min(1.26, (character.headScale || 1) * baseHeadScale));
  const clampedTilt = Math.max(-14, Math.min(14, (character.headTilt || 0) + solved.headTiltDeg));
  const transforms: string[] = [];
  if (Math.abs(clampedTilt) > 0.01) {
    transforms.push(`rotate(${clampedTilt.toFixed(1)} ${cx} ${neckBaseY})`);
  }
  if (Math.abs(clampedScale - 1) > 0.005) {
    transforms.push(
      `translate(${cx} ${neckBaseY}) scale(${clampedScale.toFixed(3)}) translate(${-cx} ${-neckBaseY})`
    );
  }
  const headTransformAttr = transforms.length > 0 ? ` transform="${transforms.join(' ')}"` : '';

  return {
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
    ...solved,
    headTransformAttr,
  };
}

function vecUnit(a: Point2D, b: Point2D): { ux: number; uy: number; nx: number; ny: number; len: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return { ux, uy, nx: -uy, ny: ux, len };
}

function lerpPt(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function fmt(p: Point2D): string {
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}

export interface SegmentedLimbPaths {
  /** 闭合填充路径（用于实心铺底与条纹 clipPath） */
  fillPath: string;
  /** 开放外轮廓描边路径（从肩顶外缘绕腕部返回腋下止点，省略横切肩头的人偶圆帽线） */
  openStrokePath: string;
  /** 肩端外侧（斜方肌-三角肌交界）起点 */
  outerStart: Point2D;
  /** 肩端内侧（腋窝侧）起点 */
  innerStart: Point2D;
}

export interface SegmentedLimbOptions {
  capStart?: boolean;
  capEnd?: boolean;
  upperBulge?: number;
  lowerBulge?: number;
  /** 肩端圆帽外凸倍率（前景袖片使用较小值避免肩头鼓包） */
  startCapScale?: number;
  /** 指定左右侧以自动识别「肩顶外缘 vs 腋窝内缘」，生成无纸娃娃割裂感的开放描边 */
  side?: 'left' | 'right';
  /** 躯干中线 X（默认 160），用于准确判别抬臂/下垂态下哪一侧贴近腋窝 */
  torsoCenterX?: number;
  /** 若提供，将肩端外缘起点平顺贴齐至衣身肩顶斜坡 */
  alignOuterStartTo?: Point2D;
  /** 对齐肩顶斜坡时的生效权重（0~1，高抬臂时自动淡出保持自然肩轴） */
  alignWeight?: number;
  /** 腋下内缘描边回退系数（0~0.24，避免内缘描边刺入胸廓内部） */
  underarmRetract?: number;
}

/**
 * 分段解剖肢体/衣袖几何构建器（返回填充闭合路径 + 开放无接缝描边路径）：
 * - 通过 `alignOuterStartTo` 让前景袖片/手臂外缘严丝合缝衔接斜方肌肩顶斜坡；
 * - 通过 `openStrokePath` 彻底省略横切三角肌的纸娃娃半圆帽线，消除“纸娃娃贴纸插销感”。
 */
export function buildSegmentedLimbPaths(
  rawP0: Point2D,
  p1: Point2D,
  p2: Point2D,
  r0: number,
  r1: number,
  r2: number,
  options?: SegmentedLimbOptions
): SegmentedLimbPaths {
  const capStart = options?.capStart ?? true;
  const capEnd = options?.capEnd ?? false;
  const upperBulge = options?.upperBulge ?? 0.08;
  const lowerBulge = options?.lowerBulge ?? 0.08;
  const startCapScale = options?.startCapScale ?? 0.72;
  const torsoCenterX = options?.torsoCenterX ?? 160;
  const underarmRetract = Math.max(0, Math.min(0.28, options?.underarmRetract ?? 0.14));

  const rawS1 = vecUnit(rawP0, p1);
  // 判定哪一侧法向 (+n vs -n) 为外肩顶缘、哪一侧贴近腋窝/胸廓
  const rawA0: Point2D = { x: rawP0.x + rawS1.nx * r0, y: rawP0.y + rawS1.ny * r0 };
  const rawB0: Point2D = { x: rawP0.x - rawS1.nx * r0, y: rawP0.y - rawS1.ny * r0 };
  const chestRef: Point2D = { x: torsoCenterX, y: rawP0.y + 34 };
  const plusIsUnderarm =
    Math.hypot(rawA0.x - chestRef.x, rawA0.y - chestRef.y) <=
    Math.hypot(rawB0.x - chestRef.x, rawB0.y - chestRef.y);

  // 如开启肩顶斜坡贴合，将肩心轻微向内下方移入肩窝，使外肩顶边恰好吻合衣身 shoulderTop
  let p0 = rawP0;
  const alignTarget = options?.alignOuterStartTo;
  const alignWeight = options?.alignWeight ?? 0;
  if (alignTarget && alignWeight > 0.01) {
    const outNx = plusIsUnderarm ? -rawS1.nx : rawS1.nx;
    const outNy = plusIsUnderarm ? -rawS1.ny : rawS1.ny;
    const alignedP0: Point2D = {
      x: alignTarget.x - outNx * r0,
      y: alignTarget.y - outNy * r0,
    };
    p0 = lerpPt(rawP0, alignedP0, Math.max(0, Math.min(1, alignWeight)));
  }

  const s1 = vecUnit(p0, p1);
  const s2 = vecUnit(p1, p2);

  // Determine which side (+n or -n) is the outer bend vs inner crease
  const cross = s1.ux * s2.uy - s1.uy * s2.ux;
  const dot = Math.max(-0.92, Math.min(1, s1.ux * s2.ux + s1.uy * s2.uy));
  const bendStrength = Math.max(0, 1 - dot) * 0.5;

  // Compute bisector normal cleanly (fallback to s1.n if nearly antiparallel)
  let mx = s1.nx + s2.nx;
  let my = s1.ny + s2.ny;
  const mLen = Math.hypot(mx, my);
  if (mLen < 0.08) {
    mx = s1.nx;
    my = s1.ny;
  } else {
    mx /= mLen;
    my /= mLen;
  }

  const miterScale = Math.min(1.22, 1 / Math.max(0.72, Math.cos(Math.acos(dot) * 0.5)));
  const plusIsInner = cross > 0.06;
  const minusIsInner = cross < -0.06;

  // Start cap points at p0
  const a0: Point2D = { x: p0.x + s1.nx * r0, y: p0.y + s1.ny * r0 };
  const b0: Point2D = { x: p0.x - s1.nx * r0, y: p0.y - s1.ny * r0 };

  // End points at p2
  const a2: Point2D = { x: p2.x + s2.nx * r2, y: p2.y + s2.ny * r2 };
  const b2: Point2D = { x: p2.x - s2.nx * r2, y: p2.y - s2.ny * r2 };

  // Joint points along +n side
  const a1Pre: Point2D = {
    x: p1.x - s1.ux * (r1 * (0.42 + bendStrength * 0.35)) + s1.nx * r1,
    y: p1.y - s1.uy * (r1 * (0.42 + bendStrength * 0.35)) + s1.ny * r1,
  };
  const a1Post: Point2D = {
    x: p1.x + s2.ux * (r1 * (0.42 + bendStrength * 0.35)) + s2.nx * r1,
    y: p1.y + s2.uy * (r1 * (0.42 + bendStrength * 0.35)) + s2.ny * r1,
  };
  const a1Corner: Point2D = plusIsInner
    ? {
        x: p1.x + mx * (r1 * Math.max(0.58, 0.94 - bendStrength * 0.25)),
        y: p1.y + my * (r1 * Math.max(0.58, 0.94 - bendStrength * 0.25)),
      }
    : {
        x: p1.x + mx * (r1 * miterScale),
        y: p1.y + my * (r1 * miterScale),
      };

  // Joint points along -n side
  const b1Pre: Point2D = {
    x: p1.x - s1.ux * (r1 * (0.42 + bendStrength * 0.35)) - s1.nx * r1,
    y: p1.y - s1.uy * (r1 * (0.42 + bendStrength * 0.35)) - s1.ny * r1,
  };
  const b1Post: Point2D = {
    x: p1.x + s2.ux * (r1 * (0.42 + bendStrength * 0.35)) - s2.nx * r1,
    y: p1.y + s2.uy * (r1 * (0.42 + bendStrength * 0.35)) - s2.ny * r1,
  };
  const b1Corner: Point2D = minusIsInner
    ? {
        x: p1.x - mx * (r1 * Math.max(0.58, 0.94 - bendStrength * 0.25)),
        y: p1.y - my * (r1 * Math.max(0.58, 0.94 - bendStrength * 0.25)),
      }
    : {
        x: p1.x - mx * (r1 * miterScale),
        y: p1.y - my * (r1 * miterScale),
      };

  const upMid = lerpPt(p0, p1, 0.45);
  const lowMid = lerpPt(p1, p2, 0.32);
  const rUpMid = (r0 * 0.58 + r1 * 0.42) * (1 + upperBulge);
  const rLowMid = (r1 * 0.65 + r2 * 0.35) * (1 + lowerBulge);

  const aUpCtrl: Point2D = { x: upMid.x + s1.nx * rUpMid, y: upMid.y + s1.ny * rUpMid };
  const bUpCtrl: Point2D = { x: upMid.x - s1.nx * rUpMid, y: upMid.y - s1.ny * rUpMid };
  const aLowCtrl: Point2D = { x: lowMid.x + s2.nx * rLowMid, y: lowMid.y + s2.ny * rLowMid };
  const bLowCtrl: Point2D = { x: lowMid.x - s2.nx * rLowMid, y: lowMid.y - s2.ny * rLowMid };

  const startCap = capStart
    ? `Q ${fmt({ x: p0.x - s1.ux * r0 * startCapScale, y: p0.y - s1.uy * r0 * startCapScale })} ${fmt(a0)}`
    : `L ${fmt(a0)}`;

  const endCap = capEnd
    ? `Q ${fmt({ x: p2.x + s2.ux * r2 * 0.5, y: p2.y + s2.uy * r2 * 0.5 })} ${fmt(b2)}`
    : `Q ${fmt({ x: p2.x + s2.ux * r2 * 0.18, y: p2.y + s2.uy * r2 * 0.18 })} ${fmt(b2)}`;

  const plusJointSegment = plusIsInner
    ? `Q ${fmt(aUpCtrl)} ${fmt(a1Corner)} Q ${fmt(aLowCtrl)} ${fmt(a2)}`
    : `Q ${fmt(aUpCtrl)} ${fmt(a1Pre)} Q ${fmt(a1Corner)} ${fmt(a1Post)} Q ${fmt(aLowCtrl)} ${fmt(a2)}`;

  const minusJointSegment = minusIsInner
    ? `Q ${fmt(bLowCtrl)} ${fmt(b1Corner)} Q ${fmt(bUpCtrl)} ${fmt(b0)}`
    : `Q ${fmt(bLowCtrl)} ${fmt(b1Post)} Q ${fmt(b1Corner)} ${fmt(b1Pre)} Q ${fmt(bUpCtrl)} ${fmt(b0)}`;

  const fillPath = [
    `M ${fmt(a0)}`,
    plusJointSegment,
    endCap,
    minusJointSegment,
    startCap,
    'Z',
  ].join(' ');

  // 开放无接缝描边：若处于腋窝一侧且设置了回退比例，则将内缘终点略微止步于腋下壁（不刺入胸腔内部）
  const isPlusArmpit =
    Math.hypot(a0.x - chestRef.x, a0.y - chestRef.y) <=
    Math.hypot(b0.x - chestRef.x, b0.y - chestRef.y);

  let openStrokePath: string;
  if (underarmRetract > 0.01 && isPlusArmpit) {
    const aUpperAnchor = plusIsInner ? a1Corner : a1Pre;
    const aArmpitStop = lerpPt(a0, aUpperAnchor, underarmRetract);
    const plusCtrlAdjusted = lerpPt(aArmpitStop, aUpCtrl, 0.72);
    const plusFromArmpit = plusIsInner
      ? `Q ${fmt(plusCtrlAdjusted)} ${fmt(a1Corner)} Q ${fmt(aLowCtrl)} ${fmt(a2)}`
      : `Q ${fmt(plusCtrlAdjusted)} ${fmt(a1Pre)} Q ${fmt(a1Corner)} ${fmt(a1Post)} Q ${fmt(aLowCtrl)} ${fmt(a2)}`;
    openStrokePath = `M ${fmt(aArmpitStop)} ${plusFromArmpit} ${endCap} ${minusJointSegment}`;
  } else if (underarmRetract > 0.01 && !isPlusArmpit) {
    const bUpperAnchor = minusIsInner ? b1Corner : b1Pre;
    const bArmpitStop = lerpPt(b0, bUpperAnchor, underarmRetract);
    const minusCtrlAdjusted = lerpPt(bArmpitStop, bUpCtrl, 0.72);
    const minusToArmpit = minusIsInner
      ? `Q ${fmt(bLowCtrl)} ${fmt(b1Corner)} Q ${fmt(minusCtrlAdjusted)} ${fmt(bArmpitStop)}`
      : `Q ${fmt(bLowCtrl)} ${fmt(b1Post)} Q ${fmt(b1Corner)} ${fmt(b1Pre)} Q ${fmt(minusCtrlAdjusted)} ${fmt(bArmpitStop)}`;
    openStrokePath = `M ${fmt(a0)} ${plusJointSegment} ${endCap} ${minusToArmpit}`;
  } else {
    openStrokePath = `M ${fmt(a0)} ${plusJointSegment} ${endCap} ${minusJointSegment}`;
  }

  return {
    fillPath,
    openStrokePath,
    outerStart: isPlusArmpit ? b0 : a0,
    innerStart: isPlusArmpit ? a0 : b0,
  };
}

/**
 * True 2-Segment Anatomical Arm / Sleeve Geometry Builder (backwards-compatible single path wrapper).
 */
export function buildSegmentedLimbPath(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  r0: number,
  r1: number,
  r2: number,
  options?: SegmentedLimbOptions
): string {
  return buildSegmentedLimbPaths(p0, p1, p2, r0, r1, r2, options).fillPath;
}

/**
 * Dedicated Anatomical Leg Silhouette Builder (used for bare legs and tailored/slim trousers).
 * Captures real thigh outer curve, inner-thigh taper, knee pinch, and asymmetric gastrocnemius
 * calf curve (outer calf peaks higher, inner calf peaks slightly lower) tapering to slender ankle.
 */
export function buildAnatomicalLegPath(
  side: 'left' | 'right',
  hip: Point2D,
  knee: Point2D,
  ankle: Point2D,
  rThigh: number,
  rKnee: number,
  rAnkle: number,
  garmentEase = 0
): string {
  const isLeft = side === 'left';
  const outSign = isLeft ? -1 : 1; // outer lateral side of leg in canvas X

  const s1 = vecUnit(hip, knee);
  const s2 = vecUnit(knee, ankle);

  // Pick lateral-out normal consistent with left/right side
  const n1Out = s1.nx * outSign >= 0 ? { x: s1.nx, y: s1.ny } : { x: -s1.nx, y: -s1.ny };
  const n2Out = s2.nx * outSign >= 0 ? { x: s2.nx, y: s2.ny } : { x: -s2.nx, y: -s2.ny };

  const pt = (base: Point2D, n: Point2D, offset: number): Point2D => ({
    x: base.x + n.x * offset,
    y: base.y + n.y * offset,
  });

  const rt = rThigh + garmentEase;
  const rk = rKnee + garmentEase * 0.92;
  const ra = rAnkle + garmentEase * 0.95;

  // Anatomical calf fullness (more subtle when garmentEase is large for straight/wide pants)
  const calfShapeFactor = Math.max(0.18, 1 - garmentEase * 0.08);
  const rCalfOut = (rk * 0.94 + 2.4 * calfShapeFactor);
  const rCalfIn = (rk * 0.9 + 2.8 * calfShapeFactor);

  // Outer contour: hip -> upper-outer thigh curve -> knee -> outer calf peak (34%) -> ankle
  const hipOut = pt(hip, n1Out, rt * 1.04);
  const thighOut = pt(lerpPt(hip, knee, 0.36), n1Out, rt * 0.96);
  const kneeOut = pt(knee, n1Out, rk * 0.96);
  const calfOutPeak = pt(lerpPt(knee, ankle, 0.34), n2Out, rCalfOut);
  const shinOutLow = pt(lerpPt(knee, ankle, 0.74), n2Out, ra * 1.18);
  const ankleOut = pt(ankle, n2Out, ra);

  // Inner contour: ankle -> inner calf peak (44%) -> inner knee pinch -> inner thigh -> hip
  const ankleIn = pt(ankle, n2Out, -ra);
  const shinInLow = pt(lerpPt(knee, ankle, 0.74), n2Out, -(ra * 1.15));
  const calfInPeak = pt(lerpPt(knee, ankle, 0.44), n2Out, -rCalfIn);
  const kneeIn = pt(knee, n1Out, -(rk * 0.92));
  const thighIn = pt(lerpPt(hip, knee, 0.34), n1Out, -(rt * 0.92));
  const hipIn = pt(hip, n1Out, -(rt * 0.96));

  return [
    `M ${fmt(hipOut)}`,
    `C ${fmt(thighOut)}, ${fmt(pt(lerpPt(hip, knee, 0.78), n1Out, rk * 1.04))}, ${fmt(kneeOut)}`,
    `C ${fmt(calfOutPeak)}, ${fmt(shinOutLow)}, ${fmt(ankleOut)}`,
    `Q ${fmt({ x: ankle.x, y: ankle.y + 3.2 })} ${fmt(ankleIn)}`,
    `C ${fmt(shinInLow)}, ${fmt(calfInPeak)}, ${fmt(kneeIn)}`,
    `C ${fmt(pt(lerpPt(hip, knee, 0.76), n1Out, -(rk * 0.98)))}, ${fmt(thighIn)}, ${fmt(hipIn)}`,
    'Z',
  ].join(' ');
}

/**
 * Backwards-compatible alias delegating to the segmented anatomical limb builder.
 */
export function buildTaperedLimbPath(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  r0: number,
  r1: number,
  r2: number
): string {
  return buildSegmentedLimbPath(p0, p1, p2, r0, r1, r2, {
    capStart: true,
    capEnd: false,
    upperBulge: 0.08,
    lowerBulge: 0.06,
  });
}
