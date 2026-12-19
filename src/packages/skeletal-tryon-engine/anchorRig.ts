import type { SolvedAnatomyRig } from '../character-engine/types';
import type {
  EditorialTryOnModelSpec,
  RunwayPoseSpec,
  SolvedTryOnRig,
  TryOnLiveTuning,
  Vec2,
} from './types';

/**
 * 画布坐标系与原版「时装插画（editorial-fashion）」保持像素级一致：
 * 320 × 680（7.8 头身商业秀场高腰长腿标尺）
 */
export const CANVAS_W = 320;
export const CANVAS_H = 680;
export const CX = 160;

/** 真实人体比例纵轴基准线（~7.2H 自然修长真人比例：手肘齐腰、自然垂腕齐胯下/大腿上段、裆部位于身高约 51%） */
const EDITORIAL_Y = {
  headTopY: 48,
  headCenterY: 86,
  chinY: 123,
  neckBaseY: 144,
  shoulderY: 158,
  chestY: 212,
  waistY: 270,
  hipY: 322,
  crotchY: 348,
  kneeY: 478,
  ankleY: 602,
  soleY: 634,
} as const;

/**
 * 真实人体两段式肢体守恒长度常数：
 * - 上臂 94px：自然垂臂时肘部精准落在腰线（158 + 94 = 252），彻底告别“短手霸王龙感”；
 * - 前臂 82px：自然垂臂时手腕落在胯下大腿上段（252 + 82 = 334），指尖自然垂至大腿中段（~364）；
 * - 大腿 158px + 小腿 128px：符合真实人体下肢比例与自然微屈膝态。
 */
const UPPER_ARM_LEN = 94;
const FOREARM_LEN = 82;
const THIGH_LEN = 158;
const SHIN_LEN = 128;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec2(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** 三次缓动函数，用于 10 套秀场姿势之间的 60fps 丝滑过渡 */
export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * 两段式解析反向运动学求解器（2-Bone Analytical IK）
 * 在严格保持上段与下段骨长守恒的前提下求解肘/膝关节点，
 * 避免动作插值时手脚出现拉伸或压缩变形。
 */
export function solveTwoBoneIk(
  root: Vec2,
  target: Vec2,
  l1: number,
  l2: number,
  bendDir: 1 | -1
): { joint: Vec2; end: Vec2 } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy) || 1;

  const minDist = Math.abs(l1 - l2) + 12;
  const maxDist = l1 + l2 - 1.2;
  const d = clamp(rawDist, minDist, maxDist);

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const clampedEnd: Vec2 = {
    x: root.x + ux * d,
    y: root.y + uy * d,
  };

  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));

  const nx = -uy * bendDir;
  const ny = ux * bendDir;

  const joint: Vec2 = {
    x: root.x + ux * a + nx * h,
    y: root.y + uy * a + ny * h,
  };

  return { joint, end: clampedEnd };
}

/**
 * 机制 A 核心求解器（v4.0 真实人体比例 + 2.5D 透视缩短 + 自然 Contrapposto）：
 * 1. 全面校准真实人体肩宽、胸廓、自然腰围与大腿/小腿肌肉体积，告别畸形细腰与“筷子腿”；
 * 2. 采用 176px 真实臂长（肘齐腰、腕齐胯下），让叉腰、插袋与摆臂呈现真正松弛自然的人体动态；
 * 3. 引入 2.5D 景深透视缩短与高抬臂防翻转法线，保证全部 10 套姿势与插值帧自然流畅。
 */
export function solveTryOnAnchorRig(
  pose: RunwayPoseSpec,
  model: EditorialTryOnModelSpec,
  tuning: TryOnLiveTuning = { extraTiltDeg: 0, extraWindSway: 0 }
): SolvedTryOnRig {
  // 真实真人模特横向维度（肩关节轴心位于三角肌内部，配合 r0=9.2 裸臂自然形成 ~99px 圆滑真人肩宽）
  const dims =
    model.silhouette === 'feminine'
      ? {
          neckHalfW: 9.8,
          shoulderHalfW: 40.5,
          chestHalfW: 35.0,
          waistHalfW: 25.5,
          hipHalfW: 42.5,
          armWidth: 16.4,
          thighHalfW: 21.2,
          calfHalfW: 13.4,
        }
      : {
          neckHalfW: 10.6,
          shoulderHalfW: 43.5,
          chestHalfW: 37.5,
          waistHalfW: 28.0,
          hipHalfW: 42.2,
          armWidth: 17.6,
          thighHalfW: 22.0,
          calfHalfW: 14.0,
        };

  const tiltDelta = tuning.extraTiltDeg;
  const pelvisShiftX = pose.pelvisShiftX + tiltDelta * 0.55;
  const chestShiftX = pose.chestCounterShiftX - tiltDelta * 0.22;
  const shoulderTiltY = pose.shoulderTiltY + tiltDelta * 0.65;
  const hipTiltY = pose.hipTiltY - tiltDelta * 0.35;
  const headTiltDeg = pose.headTiltDeg + tiltDelta * 0.9;

  // 真实 S 形脊柱曲线锚点（头颈微随胸廓、腰部顺滑过渡至送胯骨盆）
  const neckBase: Vec2 = { x: CX + chestShiftX * 0.72, y: EDITORIAL_Y.neckBaseY };
  const chestCenter: Vec2 = { x: CX + chestShiftX, y: EDITORIAL_Y.chestY };
  const waistCenter: Vec2 = { x: CX + lerp(chestShiftX, pelvisShiftX, 0.56), y: EDITORIAL_Y.waistY };
  const hipCenter: Vec2 = { x: CX + pelvisShiftX, y: EDITORIAL_Y.hipY };

  // 左右肩关节锚点（跟随 S 形胸廓与自然反向肩倾）
  const leftShoulder: Vec2 = {
    x: chestCenter.x - dims.shoulderHalfW,
    y: EDITORIAL_Y.shoulderY + 3.5 - shoulderTiltY * 0.5,
  };
  const rightShoulder: Vec2 = {
    x: chestCenter.x + dims.shoulderHalfW,
    y: EDITORIAL_Y.shoulderY + 3.5 + shoulderTiltY * 0.5,
  };

  // 2.5D 景深透视缩短系数（限制在合理人体投影区间 0.76..1.0）
  const leftF = clamp(pose.leftArmForeshorten ?? 0.96, 0.76, 1.0);
  const rightF = clamp(pose.rightArmForeshorten ?? 0.96, 0.76, 1.0);

  const leftWristGoal: Vec2 = {
    x: pose.leftWristTarget.x + pelvisShiftX * 0.24,
    y: pose.leftWristTarget.y - shoulderTiltY * 0.18,
  };
  const rightWristGoal: Vec2 = {
    x: pose.rightWristTarget.x + pelvisShiftX * 0.24,
    y: pose.rightWristTarget.y + shoulderTiltY * 0.18,
  };

  // 当手腕抬高过肩（轻抚鬓发）或向前抬至胸领（锁骨扶领）时，上臂与前臂向镜头前倾产生自然 2.5D 透视缩短，
  // 保持肘角舒展在 ~58°~72° 区间，彻底杜绝袖管锐角折叠自穿模
  const leftRaisedHigh = leftWristGoal.y < leftShoulder.y;
  const rightRaisedHigh = rightWristGoal.y < rightShoulder.y;
  const leftForwardCollar = !leftRaisedHigh && pose.leftHandMode === 'touchNeck';
  const rightForwardCollar = !rightRaisedHigh && pose.rightHandMode === 'touchNeck';

  const leftUpperScale = leftRaisedHigh ? leftF * 0.60 : leftForwardCollar ? leftF * 0.64 : leftF;
  const leftForeScale = leftRaisedHigh
    ? Math.min(0.80, leftF * 0.84)
    : leftForwardCollar
      ? leftF * 0.70
      : leftF;
  const rightUpperScale = rightRaisedHigh ? rightF * 0.60 : rightForwardCollar ? rightF * 0.64 : rightF;
  const rightForeScale = rightRaisedHigh
    ? Math.min(0.80, rightF * 0.84)
    : rightForwardCollar
      ? rightF * 0.70
      : rightF;

  // 两段式 IK 守恒解算左右臂（基于真实 176px 臂长 + 前置透视缩短）
  const leftArmSolved = solveTwoBoneIk(
    leftShoulder,
    leftWristGoal,
    UPPER_ARM_LEN * leftUpperScale,
    FOREARM_LEN * leftForeScale,
    leftRaisedHigh ? -1 : 1
  );
  const rightArmSolved = solveTwoBoneIk(
    rightShoulder,
    rightWristGoal,
    UPPER_ARM_LEN * rightUpperScale,
    FOREARM_LEN * rightForeScale,
    rightRaisedHigh ? 1 : -1
  );

  // 极克制的肘部艺术柔化（≤20% 微量，不破坏 IK 骨长比例）
  const leftElbow: Vec2 = {
    x: leftArmSolved.joint.x - pose.leftElbowFlare * 0.2,
    y: leftArmSolved.joint.y + Math.abs(pose.leftElbowFlare) * 0.14,
  };
  const rightElbow: Vec2 = {
    x: rightArmSolved.joint.x + pose.rightElbowFlare * 0.2,
    y: rightArmSolved.joint.y + Math.abs(pose.rightElbowFlare) * 0.14,
  };

  // 左右髋关节锚点（匹配真实骨盆宽度，双腿落位更稳健自然）
  const leftHipJoint: Vec2 = {
    x: hipCenter.x - 18.2,
    y: EDITORIAL_Y.hipY - hipTiltY * 0.48,
  };
  const rightHipJoint: Vec2 = {
    x: hipCenter.x + 18.2,
    y: EDITORIAL_Y.hipY + hipTiltY * 0.48,
  };

  const leftLegIk = solveTwoBoneIk(leftHipJoint, pose.leftAnkleTarget, THIGH_LEN, SHIN_LEN, 1);
  const rightLegIk = solveTwoBoneIk(rightHipJoint, pose.rightAnkleTarget, THIGH_LEN, SHIN_LEN, -1);

  const leftKnee: Vec2 = {
    x: lerp(leftHipJoint.x, leftLegIk.end.x, 0.52) + pose.leftKneeBiasX,
    y: lerp(leftHipJoint.y, leftLegIk.end.y, 0.53),
  };
  const rightKnee: Vec2 = {
    x: lerp(rightHipJoint.x, rightLegIk.end.x, 0.52) + pose.rightKneeBiasX,
    y: lerp(rightHipJoint.y, rightLegIk.end.y, 0.53),
  };

  // 头部旋转围绕颈根轴心，并轻微跟随胸廓横移，避免“头与脖子错位”
  const headDx = neckBase.x - CX;
  const headTransformParts: string[] = [];
  if (Math.abs(headDx) > 0.05) {
    headTransformParts.push(`translate(${headDx.toFixed(2)} 0)`);
  }
  if (Math.abs(headTiltDeg) > 0.05) {
    headTransformParts.push(
      `rotate(${headTiltDeg.toFixed(2)} ${CX.toFixed(1)} ${EDITORIAL_Y.chinY.toFixed(1)})`
    );
  }
  const headTransformAttr = headTransformParts.join(' ');

  const anatomy: SolvedAnatomyRig = {
    cx: CX,
    ...EDITORIAL_Y,
    ...dims,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftWrist: leftArmSolved.end,
    rightWrist: rightArmSolved.end,
    leftHipJoint,
    rightHipJoint,
    leftKnee,
    rightKnee,
    leftAnkle: leftLegIk.end,
    rightAnkle: rightLegIk.end,
    leftHandMode: pose.leftHandMode,
    rightHandMode: pose.rightHandMode,
    leftArmFront: pose.leftArmFront,
    rightArmFront: pose.rightArmFront,
    leftFootMode: pose.leftFootMode,
    rightFootMode: pose.rightFootMode,
    pelvisShiftX,
    shoulderTiltY,
    hipTiltY,
    headTransformAttr,
  };

  // 双轴跨步张力：兼容横向开步与巴黎一线猫步的前后纵深迈步（ankleDy）
  const ankleSpan = Math.abs(anatomy.rightAnkle.x - anatomy.leftAnkle.x);
  const ankleDy = Math.abs(anatomy.rightAnkle.y - anatomy.leftAnkle.y);
  const strideSpread = clamp(Math.max((ankleSpan - 24) / 56, (ankleDy - 8) / 14), 0, 1);

  return {
    anatomy,
    neckBase,
    chestCenter,
    waistCenter,
    hipCenter,
    gaze: pose.gaze,
    headTiltDeg,
    windSway: clamp(pose.naturalHemSway + tuning.extraWindSway, -1.5, 1.5),
    strideSpread,
    frontLegSide: pose.frontLegSide,
  };
}

/**
 * 机制 B 核心函数：局部柔体微风 FFD（仅作用于裙摆下沿、风衣衣角、丝绸飘带与轻纱尾端）
 */
export function applyHemWindFfd(
  pt: Vec2,
  anchorY: number,
  maxDrop: number,
  windSway: number,
  amplitude = 26
): Vec2 {
  if (pt.y <= anchorY || Math.abs(windSway) < 0.002) return pt;
  const ratio = clamp((pt.y - anchorY) / Math.max(40, maxDrop), 0, 1);
  const hang = Math.pow(ratio, 1.55);
  return {
    x: pt.x + windSway * amplitude * hang,
    y: pt.y - Math.abs(windSway) * 4.5 * hang,
  };
}

/** 在 10 套秀场姿势之间 60fps 平滑插值 */
export function interpolateRunwayPoses(
  from: RunwayPoseSpec,
  to: RunwayPoseSpec,
  rawT: number
): RunwayPoseSpec {
  const t = easeInOutCubic(rawT);
  return {
    ...to,
    pelvisShiftX: lerp(from.pelvisShiftX, to.pelvisShiftX, t),
    chestCounterShiftX: lerp(from.chestCounterShiftX, to.chestCounterShiftX, t),
    shoulderTiltY: lerp(from.shoulderTiltY, to.shoulderTiltY, t),
    hipTiltY: lerp(from.hipTiltY, to.hipTiltY, t),
    headTiltDeg: lerp(from.headTiltDeg, to.headTiltDeg, t),
    gaze: {
      dx: lerp(from.gaze.dx, to.gaze.dx, t),
      dy: lerp(from.gaze.dy, to.gaze.dy, t),
    },
    leftWristTarget: lerpVec2(from.leftWristTarget, to.leftWristTarget, t),
    rightWristTarget: lerpVec2(from.rightWristTarget, to.rightWristTarget, t),
    leftElbowFlare: lerp(from.leftElbowFlare, to.leftElbowFlare, t),
    rightElbowFlare: lerp(from.rightElbowFlare, to.rightElbowFlare, t),
    leftArmForeshorten: lerp(from.leftArmForeshorten, to.leftArmForeshorten, t),
    rightArmForeshorten: lerp(from.rightArmForeshorten, to.rightArmForeshorten, t),
    leftAnkleTarget: lerpVec2(from.leftAnkleTarget, to.leftAnkleTarget, t),
    rightAnkleTarget: lerpVec2(from.rightAnkleTarget, to.rightAnkleTarget, t),
    leftKneeBiasX: lerp(from.leftKneeBiasX, to.leftKneeBiasX, t),
    rightKneeBiasX: lerp(from.rightKneeBiasX, to.rightKneeBiasX, t),
    leftHandMode: t < 0.5 ? from.leftHandMode : to.leftHandMode,
    rightHandMode: t < 0.5 ? from.rightHandMode : to.rightHandMode,
    leftArmFront: t < 0.5 ? from.leftArmFront : to.leftArmFront,
    rightArmFront: t < 0.5 ? from.rightArmFront : to.rightArmFront,
    frontLegSide: t < 0.5 ? from.frontLegSide : to.frontLegSide,
    leftFootMode: t < 0.5 ? from.leftFootMode : to.leftFootMode,
    rightFootMode: t < 0.5 ? from.rightFootMode : to.rightFootMode,
    naturalHemSway: lerp(from.naturalHemSway, to.naturalHemSway, t),
  };
}

/**
 * 单侧「肩部-三角肌-解剖腋窝-衣身袖窿」单一真相几何契约（Single Source of Truth）：
 * 同时驱动 renderer.ts（一体化肩颈素体 + 裸臂）与 patternBlocks.ts（全部 18 套成衣衣身与袖管），
 * 彻底杜绝“素体腋窝锚定在移动大臂上导致抬臂出现巨大肉翼”与“衣身袖窿/袖山双头漂移”的原则性架构缺陷。
 */
export interface SolvedShoulderSideContract {
  side: 'left' | 'right';
  sign: -1 | 1;
  /** 肩关节中心 */
  p0: Vec2;
  /** 肘关节中心 */
  p1: Vec2;
  /** 腕关节中心 */
  p2: Vec2;
  /** 真实裸臂上臂半宽 */
  r0: number;
  /** 上臂单位方向向量（肩 -> 肘） */
  uAxis: Vec2;
  /** 裸臂外侧三角肌切点（斜方肌曲线 C1 汇入点） */
  outerStart: Vec2;
  /** 裸臂外侧单位法向（肩心 -> outerStart） */
  outerNormal: Vec2;
  /** 裸臂内侧肩端起点（肩心 - outerNormal * r0） */
  innerTop: Vec2;
  /** 连续抬臂系数 0..1（自然垂臂=0，水平抬臂≈0.55，高举过肩→1） */
  el: number;
  /**
   * 真实解剖胸廓侧壁腋窝锚点（严格锚定在胸廓肋壁上，绝不随大臂外飞！）
   * 抬臂时仅沿肋壁自然微升，彻底消除抬臂时躯干肤色被拉成巨大三角形肉翼的畸变。
   */
  torsoAxilla: Vec2;
  /** 成衣颈侧肩缝起点 */
  neckAnchor: Vec2;
  /** 成衣外肩顶缝点（随抬臂角度沿三角肌法向顺滑自适应，保持 1:1 咬合不脱节） */
  shOuter: Vec2;
  /** 成衣斜方肌贝塞尔控制点 */
  trapCtrl: Vec2;
  /** 成衣三角肌圆肩贝塞尔控制点 */
  deltoidCtrl: Vec2;
  /** 计算随抬臂高度自适应上提的衣身袖窿底点（所有有袖版型统一调用） */
  garmentAxilla: (inset?: number) => Vec2;
}

export function solveShoulderArmscyeContract(
  rig: SolvedTryOnRig,
  easeX = 2.8,
  easeY = 2.0
): { left: SolvedShoulderSideContract; right: SolvedShoulderSideContract } {
  const { anatomy, neckBase, chestCenter } = rig;
  const armScale = anatomy.armWidth / 16.4;
  const r0 = 9.2 * armScale;

  const solveSide = (side: 'left' | 'right'): SolvedShoulderSideContract => {
    const isLeft = side === 'left';
    const sign: -1 | 1 = isLeft ? -1 : 1;
    const p0 = isLeft ? anatomy.leftShoulder : anatomy.rightShoulder;
    const p1 = isLeft ? anatomy.leftElbow : anatomy.rightElbow;
    const p2 = isLeft ? anatomy.leftWrist : anatomy.rightWrist;

    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const a0: Vec2 = { x: p0.x + nx * r0, y: p0.y + ny * r0 };
    const b0: Vec2 = { x: p0.x - nx * r0, y: p0.y - ny * r0 };
    const chestRef: Vec2 = { x: chestCenter.x, y: p0.y + 38 };
    const plusIsArmpit =
      Math.hypot(a0.x - chestRef.x, a0.y - chestRef.y) <=
      Math.hypot(b0.x - chestRef.x, b0.y - chestRef.y);

    const outerStart = plusIsArmpit ? b0 : a0;
    const innerTop = plusIsArmpit ? a0 : b0;
    const outerNormal: Vec2 = {
      x: (outerStart.x - p0.x) / r0,
      y: (outerStart.y - p0.y) / r0,
    };

    const el = clamp((p0.y + 42 - p1.y) / 90, 0, 1);
    const sideTilt = isLeft ? -anatomy.shoulderTiltY * 0.35 : anatomy.shoulderTiltY * 0.35;

    // 真实解剖肋壁腋窝点：始终紧贴胸廓外侧壁（绝不随大臂水平伸出而外飞！）
    const torsoAxilla: Vec2 = {
      x: chestCenter.x + sign * (anatomy.chestHalfW - 0.8 + el * 0.8),
      y: anatomy.chestY - 12 + sideTilt - el * 16,
    };

    const neckAnchor: Vec2 = {
      x: neckBase.x + sign * (anatomy.neckHalfW + 1.4),
      y: anatomy.neckBaseY - 0.8,
    };

    // 抬臂时 outerStart 已转向三角肌顶部，水平放量按 el 衰减避免肩缝向外漂移脱节
    const shOuter: Vec2 = {
      x: outerStart.x + sign * (easeX * (1 - el * 0.62)),
      y:
        Math.min(
          outerStart.y - easeY,
          anatomy.shoulderY - 1.2 + (isLeft ? -anatomy.shoulderTiltY * 0.42 : anatomy.shoulderTiltY * 0.42)
        ) -
        el * 1.4,
    };

    const trapCtrl: Vec2 = {
      x: lerp(neckAnchor.x, shOuter.x, 0.46),
      y: lerp(neckAnchor.y, shOuter.y, 0.42) - 2.0 - el * 1.8,
    };
    const deltoidCtrl: Vec2 = {
      x: shOuter.x + -ux * (r0 * 0.52 * (1 - el * 0.45)) - sign * (0.6 + el * 1.6),
      y: shOuter.y + -uy * (r0 * 0.52 * (1 - el * 0.45)) - 2.2 - el * 1.4,
    };

    const chEdge = chestCenter.x + sign * (anatomy.chestHalfW + 1.5);
    const restAxY = anatomy.chestY - 2.0 + sideTilt;
    const raisedAxY = Math.max(shOuter.y + 18, p0.y + 13);
    const liftT = clamp(el * 1.35, 0, 1);

    const garmentAxilla = (inset = 1.8): Vec2 => ({
      x: chEdge - sign * (inset * (1 - el * 0.45)),
      y: lerp(restAxY, raisedAxY, liftT),
    });

    return {
      side,
      sign,
      p0,
      p1,
      p2,
      r0,
      uAxis: { x: ux, y: uy },
      outerStart,
      outerNormal,
      innerTop,
      el,
      torsoAxilla,
      neckAnchor,
      shOuter,
      trapCtrl,
      deltoidCtrl,
      garmentAxilla,
    };
  };

  return { left: solveSide('left'), right: solveSide('right') };
}

