import type {
  FigureCharacter,
  FootStanceMode,
  HandGripMode,
  Point2D,
  PoseArmSpec,
  PoseDescriptor,
  PoseLegSpec,
} from '../types';

/**
 * 各画风素体向统一姿态解算器提供的「骨相几何简表」：
 * 彻底解耦「画风比例」与「姿态动作」——同一份 PoseDescriptor 可在 5.6H 都市漫志、
 * 6.5H 二次元立绘、7.8H 时装插画与 8.0H 扁平几何素体上解算出各自比例协调的四肢关节。
 */
export interface StyleRigProfile {
  cx: number;
  headTopY: number;
  headCenterY: number;
  chinY: number;
  neckBaseY: number;
  shoulderY: number;
  chestY: number;
  waistY: number;
  hipY: number;
  crotchY: number;
  kneeY: number;
  ankleY: number;
  soleY: number;
  neckHalfW: number;
  shoulderHalfW: number;
  chestHalfW: number;
  waistHalfW: number;
  hipHalfW: number;
  armWidth: number;
  thighHalfW: number;
  calfHalfW: number;
  /** 左/右肩在 3/4 透视下的宽度（正面画风传 symmetric 值） */
  leftShoulderOffset: number;
  rightShoulderOffset: number;
  /** 肩关节相对 shoulderY 的垂直微落 */
  shoulderDropY: number;
  /** 髋关节默认间距基准 */
  stanceHalf: number;
  /** 骨盆移位最大像素幅度 */
  maxPelvisShiftX: number;
  /** 自然垂臂手腕相对 hipY / waistY 的基线高度 */
  elbowBaseY: number;
  wristBaseY: number;
  /** 持物时右手抬起的舒适高度（二次元偏高至锁骨/胸口，时装偏低至腰际） */
  propCarryWristY: number;
  propCarryWristDx: number;
  propCarryElbowDx: number;
  /** 当前下装是否为长裙/窄长裙，需要约束极大幅度踢腿以防穿模 */
  skirtRestriction: 'none' | 'midi' | 'long';
}

export interface SolvedPoseJoints {
  pelvisShiftX: number;
  shoulderTiltY: number;
  hipTiltY: number;
  headTiltDeg: number;
  leftShoulder: Point2D;
  rightShoulder: Point2D;
  leftElbow: Point2D;
  rightElbow: Point2D;
  leftWrist: Point2D;
  rightWrist: Point2D;
  leftHipJoint: Point2D;
  rightHipJoint: Point2D;
  leftKnee: Point2D;
  rightKnee: Point2D;
  leftAnkle: Point2D;
  rightAnkle: Point2D;
  leftHandMode: HandGripMode;
  rightHandMode: HandGripMode;
  leftArmFront: boolean;
  rightArmFront: boolean;
  leftFootMode: FootStanceMode;
  rightFootMode: FootStanceMode;
}

const LONG_SKIRT_IDS = new Set(['mingMamianLong', 'songKuWidePants']);
const MIDI_SKIRT_IDS = new Set(['mamianSkirt', 'qiPaoSlitSkirt', 'pleatedMidi']);

export function resolveBottomsSkirtRestriction(bottomsId: string): 'none' | 'midi' | 'long' {
  if (LONG_SKIRT_IDS.has(bottomsId)) return 'long';
  if (MIDI_SKIRT_IDS.has(bottomsId)) return 'midi';
  return 'none';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * 解析手腕的语义锚点位置（以素体自身头/耳/颈/胸/腰/胯/腿真实坐标为准）。
 * 无论 5.6H 还是 8.0H，抚发永远贴近鬓角耳畔，扶颈永远落在颈根，搭腿永远落在前大腿面。
 */
function resolveWristAnchorTarget(
  side: 'left' | 'right',
  arm: PoseArmSpec,
  shoulder: Point2D,
  hipJoint: Point2D,
  knee: Point2D,
  pelvisShiftX: number,
  profile: StyleRigProfile
): Point2D {
  const outSign = side === 'left' ? -1 : 1;
  const headH = Math.max(48, profile.chinY - profile.headTopY);
  const torsoSpan = Math.max(96, profile.hipY - profile.shoulderY);
  const dx = outSign * arm.wristDxNorm * Math.max(24, profile.shoulderHalfW * 0.72);
  const dy = arm.wristDyNorm * (torsoSpan * 0.34);

  switch (arm.wristAnchor) {
    case 'headTop':
      return {
        x: profile.cx + outSign * (profile.neckHalfW * 1.4) + dx,
        y: profile.headTopY + headH * 0.12 + dy,
      };
    case 'earSide':
      return {
        x: profile.cx + outSign * (headH * 0.38) + dx,
        y: profile.headCenterY + headH * 0.08 + dy,
      };
    case 'neckSide':
      return {
        x: profile.cx + outSign * (profile.neckHalfW + 6.5) + dx,
        y: profile.chinY + (profile.neckBaseY - profile.chinY) * 0.52 + dy,
      };
    case 'chestCenter':
      return {
        x: profile.cx + pelvisShiftX * 0.35 + arm.wristDxNorm * profile.chestHalfW * 0.95,
        y: profile.chestY + 12 + dy,
      };
    case 'waistSide':
      return {
        x: profile.cx + pelvisShiftX * 0.58 + outSign * (profile.waistHalfW + 4) + dx,
        y: profile.waistY + dy,
      };
    case 'hipSide':
      return {
        x: profile.cx + pelvisShiftX * 0.78 + outSign * (profile.hipHalfW * 0.92) + dx,
        y: profile.waistY + (profile.hipY - profile.waistY) * 0.44 + dy,
      };
    case 'hipPocket':
      return {
        x: profile.cx + pelvisShiftX + outSign * (profile.hipHalfW - 10) + dx * 0.4,
        y: profile.hipY + 12 + dy * 0.4,
      };
    case 'thighFront': {
      const thighPt = {
        x: hipJoint.x + (knee.x - hipJoint.x) * 0.38,
        y: hipJoint.y + (knee.y - hipJoint.y) * 0.38,
      };
      return {
        x: thighPt.x - outSign * 3 + dx * 0.5,
        y: thighPt.y + dy * 0.45,
      };
    }
    case 'freeDrop':
    default: {
      const baseX = shoulder.x + dx * 0.72;
      let x = baseX;
      if (arm.wristDxNorm >= 0.08) {
        // 宽胯体态外扩净空：确保自然垂臂手腕落在胯部外侧可见区域，避免在偏宽髋围下被下装遮没
        const hipEdgeX =
          profile.cx +
          pelvisShiftX * 0.85 +
          outSign * (profile.hipHalfW + profile.armWidth * 0.58 + 3.0);
        x = side === 'left' ? Math.min(baseX, hipEdgeX) : Math.max(baseX, hipEdgeX);
      }
      return {
        x,
        y: profile.wristBaseY + dy * 0.65,
      };
    }
  }
}

/**
 * 二段解剖骨骼长度约束（2-Bone Anatomical Length Guard）：
 * 防止 AI 提取参数或用户滑块拖拽导致“橡皮筋过长臂”或“极端挤压萎缩肘”，
 * 先钳制肩-腕总伸展长度（<= 上臂 + 前臂最大值），再按弯曲方向求算自然肘点。
 */
function solveArmChain(
  side: 'left' | 'right',
  arm: PoseArmSpec,
  shoulder: Point2D,
  hipJoint: Point2D,
  knee: Point2D,
  pelvisShiftX: number,
  profile: StyleRigProfile
): { elbow: Point2D; wrist: Point2D } {
  const outSign = side === 'left' ? -1 : 1;
  const torsoSpan = Math.max(96, profile.hipY - profile.shoulderY);
  const naturalArmSpan = Math.max(108, profile.wristBaseY - shoulder.y);
  const upperLen = naturalArmSpan * 0.53;
  const foreLen = naturalArmSpan * 0.49;
  const maxReach = (upperLen + foreLen) * 0.96;
  const minReach = Math.max(26, torsoSpan * 0.24);

  // 1. 求解目标手腕并夹紧至自然人体臂展圆环内
  const rawWrist = resolveWristAnchorTarget(
    side,
    arm,
    shoulder,
    hipJoint,
    knee,
    pelvisShiftX,
    profile
  );
  const wx = rawWrist.x - shoulder.x;
  const wy = rawWrist.y - shoulder.y;
  const wLen = Math.hypot(wx, wy) || 1;
  const clampedReach = clamp(wLen, minReach, maxReach);
  const wrist: Point2D = {
    x: shoulder.x + (wx / wLen) * clampedReach,
    y: shoulder.y + (wy / wLen) * clampedReach,
  };

  // 2. 基于语义肘部偏移生成期望肘关节方向
  const desiredElbow: Point2D = {
    x: shoulder.x + outSign * arm.elbowOutNorm * Math.max(30, profile.shoulderHalfW * 0.92),
    y: shoulder.y + arm.elbowDropNorm * torsoSpan,
  };

  // 3. 使用余弦定理求算 2-Bone IK 候选肘点，并注入「解剖外展极向量守卫（Pole-Vector Guard）」：
  //    只要姿态未显式要求肘关节内收（elbowOutNorm < -0.15），一律优先选取朝向躯干外侧的合法解剖解，
  //    彻底杜绝轻快步态/递物等短弦距姿态下因欧氏距离误选导致“肘部反折刺入胸腔”的畸形。
  const targetLen = dist(shoulder, wrist);
  const cosAngle = clamp(
    (upperLen * upperLen + targetLen * targetLen - foreLen * foreLen) /
      Math.max(1, 2 * upperLen * targetLen),
    -0.96,
    0.98
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));
  const ux = (wrist.x - shoulder.x) / Math.max(1, targetLen);
  const uy = (wrist.y - shoulder.y) / Math.max(1, targetLen);
  const candA: Point2D = {
    x: shoulder.x + (ux * cosAngle - uy * sinAngle) * upperLen,
    y: shoulder.y + (uy * cosAngle + ux * sinAngle) * upperLen,
  };
  const candB: Point2D = {
    x: shoulder.x + (ux * cosAngle + uy * sinAngle) * upperLen,
    y: shoulder.y + (uy * cosAngle - ux * sinAngle) * upperLen,
  };

  const allowInwardElbow = arm.elbowOutNorm < -0.15;
  const aOut = outSign * (candA.x - shoulder.x);
  const bOut = outSign * (candB.x - shoulder.x);
  const wristOutFromShoulder = outSign * (wrist.x - shoulder.x);

  // 判断当前动作是否为「外展前摆 / 外伸递物」：手腕明显伸向肩外侧，且非叉腰/插兜/撩发类内收手势。
  // 此类动作的自然人体解剖是「上臂自然下垂于体侧、肘略低并靠近躯干外缘、前臂向外前方摆出」，
  // 而非把肘部反甩到比手腕更外侧形成“鸡翅膀”。
  const isOutwardForwardSwing =
    !allowInwardElbow &&
    wristOutFromShoulder >= 16 &&
    arm.handMode !== 'hip' &&
    arm.handMode !== 'pocket' &&
    arm.handMode !== 'touchHair' &&
    arm.handMode !== 'touchNeck' &&
    arm.wristAnchor !== 'headTop' &&
    arm.wristAnchor !== 'earSide' &&
    arm.wristAnchor !== 'neckSide';

  let ikElbow: Point2D;
  if (isOutwardForwardSwing) {
    // 选取更接近下垂体侧（Y 更低）的候选解；后续胸廓外墙守卫会兜底阻止其穿入胸腔
    ikElbow = candA.y >= candB.y ? candA : candB;
  } else if (!allowInwardElbow && aOut >= -2 && bOut < -2) {
    ikElbow = candA;
  } else if (!allowInwardElbow && bOut >= -2 && aOut < -2) {
    ikElbow = candB;
  } else {
    ikElbow = dist(candA, desiredElbow) <= dist(candB, desiredElbow) ? candA : candB;
  }

  // 4. 2.5D 透视缩短混合：
  //    在 2D 平面中，前后摆臂或递物/插兜动作会产生自然的 Z 轴透视缩短；
  //    仅对真正在额状面撑开三角留白的姿态（叉腰/撩发/扶颈）保留高权重 IK，其余与期望肘点柔和融合。
  const isCoronalTrianglePose =
    arm.handMode === 'hip' ||
    arm.handMode === 'touchHair' ||
    arm.handMode === 'touchNeck' ||
    arm.wristAnchor === 'headTop' ||
    arm.wristAnchor === 'earSide' ||
    arm.wristAnchor === 'neckSide';
  const blend =
    arm.wristAnchor === 'freeDrop'
      ? 0.42
      : isCoronalTrianglePose
        ? 0.74
        : isOutwardForwardSwing
          ? 0.36
          : 0.48;

  const elbow: Point2D = {
    x: desiredElbow.x * (1 - blend) + ikElbow.x * blend,
    y: desiredElbow.y * (1 - blend) + ikElbow.y * blend,
  };

  // 5. 胸廓外墙净空守卫（Ribcage Clearance Guard）：
  //    保证任何非刻意内收的肘关节永远落在胸腔外侧与肩窝外缘附近，数学上杜绝肘尖穿胸；
  //    对外展摆臂/递物动作额外保留 5px 呼吸留白，使风衣/西装袖管与衣身轮廓分离清晰。
  if (!allowInwardElbow) {
    const torsoCenterX = profile.cx + pelvisShiftX * 0.35;
    const wallProj = profile.chestHalfW * 0.96 + (isOutwardForwardSwing ? 5.5 : 2.0);
    const shoulderProj = outSign * (shoulder.x - torsoCenterX) + (isOutwardForwardSwing ? 5.0 : -2.5);
    const requiredOutProj = Math.max(wallProj, shoulderProj);
    const currentOutProj = outSign * (elbow.x - torsoCenterX);
    if (currentOutProj < requiredOutProj) {
      elbow.x = torsoCenterX + outSign * requiredOutProj;
    }
  }

  return { elbow, wrist };
}

/**
 * 求解单腿膝盖与脚踝坐标，并内建「长裙/旗袍裙摆防穿模约束」：
 * 当穿着明制长马面裙、宋裤或开衩中长裙时，自动收拢大幅外跨或高抬小腿。
 */
function solveLegJoints(
  side: 'left' | 'right',
  leg: PoseLegSpec,
  pelvisShiftX: number,
  profile: StyleRigProfile
): { knee: Point2D; ankle: Point2D; footMode: FootStanceMode } {
  const outSign = side === 'left' ? -1 : 1;
  const thighLen = Math.max(84, profile.kneeY - profile.hipY);
  const calfLen = Math.max(76, profile.ankleY - profile.kneeY);

  let kneeOut = leg.kneeOutNorm;
  let ankleOut = leg.ankleOutNorm;
  let ankleYOffset = leg.ankleYOffsetNorm;
  let footMode = leg.footMode;

  if (profile.skirtRestriction === 'long') {
    kneeOut = clamp(kneeOut, -0.25, 0.34);
    ankleOut = clamp(ankleOut, -0.28, 0.42);
    ankleYOffset = clamp(ankleYOffset, -0.1, 0.08);
    if (footMode === 'lifted-pointed') {
      footMode = side === 'left' ? 'front-three-quarter' : 'side-three-quarter';
    }
  } else if (profile.skirtRestriction === 'midi') {
    kneeOut = clamp(kneeOut, -0.35, 0.56);
    ankleOut = clamp(ankleOut, -0.35, 0.85);
    ankleYOffset = clamp(ankleYOffset, -0.38, 0.08);
  }

  const stanceOffset = side === 'left' ? pelvisShiftX * 0.35 : pelvisShiftX * 0.2;
  const knee: Point2D = {
    x: profile.cx + outSign * profile.stanceHalf * (1 + kneeOut * 0.65) + stanceOffset,
    y: profile.kneeY + leg.kneeYOffsetNorm * thighLen,
  };

  const ankle: Point2D = {
    x: profile.cx + outSign * profile.stanceHalf * (1 + ankleOut * 0.82) + stanceOffset * 0.6,
    y: profile.ankleY + ankleYOffset * calfLen,
  };

  if (ankleYOffset <= -0.18) {
    footMode = 'lifted-pointed';
  }

  return { knee, ankle, footMode };
}

/**
 * 统一跨画风姿态联合解算器（Unified Cross-Style Joint Solver）：
 * 输入任一标准化 `PoseDescriptor` 与当前画风素体 `StyleRigProfile`，
 * 输出完整、无穿模、符合骨骼长度与层叠前后关系的关节坐标与手足语义。
 */
export function solvePoseJoints(
  _character: FigureCharacter,
  profile: StyleRigProfile,
  descriptor: PoseDescriptor,
  hasProp: boolean
): SolvedPoseJoints {
  const pelvisShiftX = clamp(descriptor.torso.pelvisShiftNorm, -1, 1) * profile.maxPelvisShiftX;
  const shoulderTiltY = clamp(descriptor.torso.shoulderTiltDeg, -10, 10) * 0.72;
  const hipTiltY = clamp(descriptor.torso.hipTiltDeg, -10, 10) * 0.76;
  const headTiltDeg = clamp(descriptor.torso.headTiltDeg, -12, 12);

  const leftShoulder: Point2D = {
    x: profile.cx - profile.leftShoulderOffset + pelvisShiftX * 0.14,
    y: profile.shoulderY + profile.shoulderDropY - shoulderTiltY * 0.5,
  };
  const rightShoulder: Point2D = {
    x: profile.cx + profile.rightShoulderOffset + pelvisShiftX * 0.14,
    y: profile.shoulderY + profile.shoulderDropY + shoulderTiltY * 0.5,
  };

  const leftHipJoint: Point2D = {
    x: profile.cx + pelvisShiftX - profile.hipHalfW * 0.5,
    y: profile.hipY + 13 - hipTiltY * 0.5,
  };
  const rightHipJoint: Point2D = {
    x: profile.cx + pelvisShiftX + profile.hipHalfW * 0.47,
    y: profile.hipY + 13 + hipTiltY * 0.5,
  };

  // 先解算双腿，因为扶腿姿态（thighFront）需要参考当前承重侧膝盖/大腿真实坐标
  const solvedLeftLeg = solveLegJoints('left', descriptor.leftLeg, pelvisShiftX, profile);
  const solvedRightLeg = solveLegJoints('right', descriptor.rightLeg, pelvisShiftX, profile);

  // 解算左臂
  const solvedLeftArm = solveArmChain(
    'left',
    descriptor.leftArm,
    leftShoulder,
    leftHipJoint,
    solvedLeftLeg.knee,
    pelvisShiftX,
    profile
  );

  // 解算右臂（若角色持有手持物且右手处于自然垂臂/空手展示，自动转入持物护腕逻辑）
  let effectiveRightArm: PoseArmSpec = descriptor.rightArm;
  let rightArmOccupied =
    effectiveRightArm.handMode === 'hip' ||
    effectiveRightArm.handMode === 'crossed' ||
    effectiveRightArm.handMode === 'touchHair' ||
    effectiveRightArm.handMode === 'touchNeck' ||
    effectiveRightArm.handMode === 'pocket';

  let solvedRightArm = solveArmChain(
    'right',
    effectiveRightArm,
    rightShoulder,
    rightHipJoint,
    solvedRightLeg.knee,
    pelvisShiftX,
    profile
  );
  let rightHandMode: HandGripMode = effectiveRightArm.handMode;
  let rightArmFront = effectiveRightArm.plane === 'front';

  if (hasProp && !rightArmOccupied) {
    solvedRightArm = {
      elbow: {
        x: rightShoulder.x + profile.propCarryElbowDx,
        y: profile.elbowBaseY - 4,
      },
      wrist: {
        x: rightShoulder.x + profile.propCarryWristDx,
        y: profile.propCarryWristY,
      },
    };
    rightHandMode = 'grip';
    // 2.5D Z-Plane 边界契约：体侧持物臂全程位于躯干外侧，不横跨胸前，
    // 必须保持 back 平面（rightArmFront = false），以便内搭/外套袖管在衣身层无缝熔合、
    // 无袖比甲/马甲自然压住内搭肩袖；握持手掌则由各画风合成器统一推送至 handRightFront + handRightOverlay 平面。
    rightArmFront = false;
  }

  return {
    pelvisShiftX,
    shoulderTiltY,
    hipTiltY,
    headTiltDeg,
    leftShoulder,
    rightShoulder,
    leftElbow: solvedLeftArm.elbow,
    rightElbow: solvedRightArm.elbow,
    leftWrist: solvedLeftArm.wrist,
    rightWrist: solvedRightArm.wrist,
    leftHipJoint,
    rightHipJoint,
    leftKnee: solvedLeftLeg.knee,
    rightKnee: solvedRightLeg.knee,
    leftAnkle: solvedLeftLeg.ankle,
    rightAnkle: solvedRightLeg.ankle,
    leftHandMode: descriptor.leftArm.handMode,
    rightHandMode,
    leftArmFront: descriptor.leftArm.plane === 'front',
    rightArmFront,
    leftFootMode: solvedLeftLeg.footMode,
    rightFootMode: solvedRightLeg.footMode,
  };
}
