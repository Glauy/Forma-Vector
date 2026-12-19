import type { LocalizedText } from '../../../types/i18n';
import { applyStylePoseOverride, getStylePoseDefinition } from './stylePoseLibrary';
import type {
  ArtEngineId,
  BodyPoseId,
  FigureCharacter,
  FootStanceMode,
  HandGripMode,
  PoseArmSpec,
  PoseDescriptor,
  PoseLegSpec,
  PoseTorsoSpec,
  PoseWristAnchor,
} from '../types';

const VALID_WRIST_ANCHORS: ReadonlySet<PoseWristAnchor> = new Set([
  'headTop',
  'earSide',
  'neckSide',
  'chestCenter',
  'waistSide',
  'hipSide',
  'thighFront',
  'hipPocket',
  'freeDrop',
]);

const VALID_HAND_MODES: ReadonlySet<HandGripMode> = new Set([
  'relaxed',
  'grip',
  'hip',
  'pocket',
  'crossed',
  'touchHair',
  'touchNeck',
  'restOnThigh',
  'openShow',
]);

const VALID_FOOT_MODES: ReadonlySet<FootStanceMode> = new Set([
  'front-three-quarter',
  'side-three-quarter',
  'lifted-pointed',
]);

function clamp(v: number, min: number, max: number): number {
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : 0;
}

/**
 * 10 套标准化语义姿态预设库（Normalized Pose Presets）：
 * 所有参数均基于「体节比例归一化坐标」声明，可无损跨 5.6H~8.0H 六套画风素体自动缩放：
 * - 前 6 套为原有经典站姿与动态骨骼姿态；
 * - 后 4 套为参考人台摄影模板提取的招牌写真姿势（P020 撩发叉腰 / P021 扶颈搭腿 / P022 舒展正立 / P024 抚发勾腿）。
 */
export const POSE_PRESETS: Record<BodyPoseId, PoseDescriptor> = {
  atEase: {
    id: 'atEase',
    source: 'preset',
    label: { zh: '自然站姿', en: 'At Ease' },
    torso: {
      pelvisShiftNorm: -0.48,
      shoulderTiltDeg: 2.6,
      hipTiltDeg: -3.2,
      headTiltDeg: 0,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.24,
      elbowDropNorm: 0.56,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.3,
      wristDyNorm: 0.02,
      handMode: 'relaxed',
    },
    rightArm: {
      plane: 'back',
      elbowOutNorm: 0.28,
      elbowDropNorm: 0.57,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.16,
      wristDyNorm: -0.02,
      handMode: 'relaxed',
    },
    leftLeg: {
      kneeOutNorm: -0.1,
      kneeYOffsetNorm: -0.01,
      ankleOutNorm: -0.18,
      ankleYOffsetNorm: -0.015,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: -0.04,
      kneeYOffsetNorm: 0.03,
      ankleOutNorm: 0.34,
      ankleYOffsetNorm: 0.03,
      footMode: 'side-three-quarter',
    },
  },

  handOnHip: {
    id: 'handOnHip',
    source: 'preset',
    label: { zh: '叉腰自信', en: 'Hand on Hip' },
    torso: {
      pelvisShiftNorm: -0.72,
      shoulderTiltDeg: 4.2,
      hipTiltDeg: -4.8,
      headTiltDeg: -2.0,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.22,
      elbowDropNorm: 0.56,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.25,
      wristDyNorm: 0.03,
      handMode: 'relaxed',
    },
    rightArm: {
      plane: 'front',
      elbowOutNorm: 0.72,
      elbowDropNorm: 0.46,
      wristAnchor: 'hipSide',
      wristDxNorm: -0.18,
      wristDyNorm: -0.1,
      handMode: 'hip',
    },
    leftLeg: {
      kneeOutNorm: -0.1,
      kneeYOffsetNorm: -0.01,
      ankleOutNorm: -0.22,
      ankleYOffsetNorm: -0.015,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.22,
      kneeYOffsetNorm: 0.035,
      ankleOutNorm: 0.74,
      ankleYOffsetNorm: 0.025,
      footMode: 'side-three-quarter',
    },
  },

  handInPocket: {
    id: 'handInPocket',
    source: 'preset',
    label: { zh: '单手插兜', en: 'Hand in Pocket' },
    torso: {
      pelvisShiftNorm: 0.36,
      shoulderTiltDeg: -2.8,
      hipTiltDeg: 3.0,
      headTiltDeg: 1.5,
    },
    leftArm: {
      plane: 'front',
      elbowOutNorm: 0.48,
      elbowDropNorm: 0.5,
      wristAnchor: 'hipPocket',
      wristDxNorm: -0.25,
      wristDyNorm: -0.15,
      handMode: 'pocket',
    },
    rightArm: {
      plane: 'back',
      elbowOutNorm: 0.28,
      elbowDropNorm: 0.57,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.34,
      wristDyNorm: 0.0,
      handMode: 'relaxed',
    },
    leftLeg: {
      kneeOutNorm: -0.1,
      kneeYOffsetNorm: 0.015,
      ankleOutNorm: -0.28,
      ankleYOffsetNorm: 0,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: -0.14,
      kneeYOffsetNorm: 0,
      ankleOutNorm: 0.0,
      ankleYOffsetNorm: 0,
      footMode: 'side-three-quarter',
    },
  },

  crossedArms: {
    id: 'crossedArms',
    source: 'preset',
    label: { zh: '从容抱臂', en: 'Crossed Arms' },
    torso: {
      pelvisShiftNorm: -0.4,
      shoulderTiltDeg: 2.0,
      hipTiltDeg: -2.4,
      headTiltDeg: 0,
    },
    leftArm: {
      plane: 'front',
      elbowOutNorm: 0.2,
      elbowDropNorm: 0.54,
      wristAnchor: 'chestCenter',
      wristDxNorm: 0.56,
      wristDyNorm: 0.14,
      handMode: 'crossed',
    },
    rightArm: {
      plane: 'front',
      elbowOutNorm: 0.24,
      elbowDropNorm: 0.56,
      wristAnchor: 'chestCenter',
      wristDxNorm: -0.52,
      wristDyNorm: 0.19,
      handMode: 'crossed',
    },
    leftLeg: {
      kneeOutNorm: 0.04,
      kneeYOffsetNorm: 0,
      ankleOutNorm: 0.08,
      ankleYOffsetNorm: 0,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.0,
      kneeYOffsetNorm: 0.01,
      ankleOutNorm: 0.28,
      ankleYOffsetNorm: 0,
      footMode: 'side-three-quarter',
    },
  },

  stride: {
    id: 'stride',
    source: 'preset',
    label: { zh: '轻快步态', en: 'Walking Stride' },
    torso: {
      pelvisShiftNorm: 0.2,
      shoulderTiltDeg: -3.2,
      hipTiltDeg: 3.2,
      headTiltDeg: 1.8,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.5,
      elbowDropNorm: 0.5,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.78,
      wristDyNorm: -0.12,
      handMode: 'relaxed',
    },
    rightArm: {
      plane: 'front',
      elbowOutNorm: 0.56,
      elbowDropNorm: 0.54,
      wristAnchor: 'hipSide',
      wristDxNorm: 0.62,
      wristDyNorm: -0.16,
      handMode: 'relaxed',
    },
    leftLeg: {
      kneeOutNorm: 0.4,
      kneeYOffsetNorm: -0.025,
      ankleOutNorm: 1.0,
      ankleYOffsetNorm: -0.075,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.32,
      kneeYOffsetNorm: 0.02,
      ankleOutNorm: 0.9,
      ankleYOffsetNorm: 0.03,
      footMode: 'side-three-quarter',
    },
  },

  presentProp: {
    id: 'presentProp',
    source: 'preset',
    label: { zh: '优雅持物', en: 'Holding Gesture' },
    torso: {
      pelvisShiftNorm: -0.46,
      shoulderTiltDeg: 2.4,
      hipTiltDeg: -2.8,
      headTiltDeg: 0,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.22,
      elbowDropNorm: 0.56,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.26,
      wristDyNorm: 0.02,
      handMode: 'relaxed',
    },
    rightArm: {
      plane: 'front',
      elbowOutNorm: 0.54,
      elbowDropNorm: 0.53,
      wristAnchor: 'waistSide',
      wristDxNorm: 0.64,
      wristDyNorm: -0.24,
      handMode: 'openShow',
    },
    leftLeg: {
      kneeOutNorm: -0.2,
      kneeYOffsetNorm: -0.02,
      ankleOutNorm: 0.05,
      ankleYOffsetNorm: -0.04,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: -0.44,
      kneeYOffsetNorm: 0.025,
      ankleOutNorm: -0.38,
      ankleYOffsetNorm: 0.04,
      footMode: 'side-three-quarter',
    },
  },

  // P020: 撩发叉腰（左手抬起绕至脑后轻撩发丝，右手叉腰 S 型提胯，左承重、右腿向外斜伸）
  hairTouchHip: {
    id: 'hairTouchHip',
    source: 'preset',
    label: { zh: '撩发叉腰', en: 'Hair-Touch & Hip' },
    torso: {
      pelvisShiftNorm: 0.64,
      shoulderTiltDeg: -4.8,
      hipTiltDeg: 5.2,
      headTiltDeg: 4.5,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.96,
      elbowDropNorm: -0.22,
      wristAnchor: 'earSide',
      wristDxNorm: 0.28,
      wristDyNorm: -0.16,
      handMode: 'touchHair',
    },
    rightArm: {
      plane: 'front',
      elbowOutNorm: 0.72,
      elbowDropNorm: 0.44,
      wristAnchor: 'hipSide',
      wristDxNorm: -0.18,
      wristDyNorm: -0.08,
      handMode: 'hip',
    },
    leftLeg: {
      kneeOutNorm: -0.12,
      kneeYOffsetNorm: -0.01,
      ankleOutNorm: -0.24,
      ankleYOffsetNorm: -0.01,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.24,
      kneeYOffsetNorm: 0.03,
      ankleOutNorm: 0.88,
      ankleYOffsetNorm: 0.03,
      footMode: 'side-three-quarter',
    },
  },

  // P021: 扶颈搭腿（右手抬起轻扶颈侧，左手自然前伸轻搭左大腿前侧，轻微偏头 S 曲线）
  neckTouchThigh: {
    id: 'neckTouchThigh',
    source: 'preset',
    label: { zh: '扶颈搭腿', en: 'Neck-Touch & Thigh' },
    torso: {
      pelvisShiftNorm: -0.68,
      shoulderTiltDeg: 4.2,
      hipTiltDeg: -4.6,
      headTiltDeg: -6.5,
    },
    leftArm: {
      plane: 'front',
      elbowOutNorm: 0.22,
      elbowDropNorm: 0.62,
      wristAnchor: 'thighFront',
      wristDxNorm: -0.1,
      wristDyNorm: 0.06,
      handMode: 'restOnThigh',
    },
    rightArm: {
      plane: 'back',
      elbowOutNorm: 0.84,
      elbowDropNorm: -0.06,
      wristAnchor: 'neckSide',
      wristDxNorm: -0.08,
      wristDyNorm: -0.06,
      handMode: 'touchNeck',
    },
    leftLeg: {
      kneeOutNorm: -0.1,
      kneeYOffsetNorm: -0.01,
      ankleOutNorm: -0.18,
      ankleYOffsetNorm: -0.01,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.28,
      kneeYOffsetNorm: 0.03,
      ankleOutNorm: 0.72,
      ankleYOffsetNorm: 0.02,
      footMode: 'side-three-quarter',
    },
  },

  // P022: 舒展正立（A 字对称展肩立姿，双臂自然微外展张开约 18°，稳健展示正面服装版型）
  symmetricalStand: {
    id: 'symmetricalStand',
    source: 'preset',
    label: { zh: '舒展正立', en: 'Editorial A-Frame' },
    torso: {
      pelvisShiftNorm: 0,
      shoulderTiltDeg: 0,
      hipTiltDeg: 0,
      headTiltDeg: 0,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.42,
      elbowDropNorm: 0.56,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.76,
      wristDyNorm: -0.08,
      handMode: 'openShow',
    },
    rightArm: {
      plane: 'back',
      elbowOutNorm: 0.42,
      elbowDropNorm: 0.56,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.76,
      wristDyNorm: -0.08,
      handMode: 'openShow',
    },
    leftLeg: {
      kneeOutNorm: 0.16,
      kneeYOffsetNorm: 0,
      ankleOutNorm: 0.42,
      ankleYOffsetNorm: 0,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: 0.16,
      kneeYOffsetNorm: 0,
      ankleOutNorm: 0.42,
      ankleYOffsetNorm: 0,
      footMode: 'side-three-quarter',
    },
  },

  // P024: 抚发勾腿（右手抬起在脑后轻撩秀发，左手自然垂落，左腿稳立，右小腿俏皮向后上方轻勾起）
  hairTouchKick: {
    id: 'hairTouchKick',
    source: 'preset',
    label: { zh: '抚发勾腿', en: 'Hair-Touch & Kick' },
    torso: {
      pelvisShiftNorm: -0.5,
      shoulderTiltDeg: 3.6,
      hipTiltDeg: -4.2,
      headTiltDeg: 6.0,
    },
    leftArm: {
      plane: 'back',
      elbowOutNorm: 0.24,
      elbowDropNorm: 0.58,
      wristAnchor: 'freeDrop',
      wristDxNorm: 0.34,
      wristDyNorm: 0.04,
      handMode: 'relaxed',
    },
    rightArm: {
      plane: 'back',
      elbowOutNorm: 0.96,
      elbowDropNorm: -0.18,
      wristAnchor: 'earSide',
      wristDxNorm: 0.28,
      wristDyNorm: 0.04,
      handMode: 'touchHair',
    },
    leftLeg: {
      kneeOutNorm: -0.18,
      kneeYOffsetNorm: -0.01,
      ankleOutNorm: -0.34,
      ankleYOffsetNorm: 0,
      footMode: 'front-three-quarter',
    },
    rightLeg: {
      kneeOutNorm: -0.28,
      kneeYOffsetNorm: 0.04,
      ankleOutNorm: 0.84,
      ankleYOffsetNorm: -0.44,
      footMode: 'lifted-pointed',
    },
  },
};

export function getPosePreset(poseId: BodyPoseId | string): PoseDescriptor {
  if (poseId in POSE_PRESETS) {
    return POSE_PRESETS[poseId as BodyPoseId];
  }
  return POSE_PRESETS.atEase;
}

function sanitizeArmSpec(raw: Partial<PoseArmSpec> | undefined, fallback: PoseArmSpec): PoseArmSpec {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  return {
    plane: raw.plane === 'front' || raw.plane === 'back' ? raw.plane : fallback.plane,
    elbowOutNorm: clamp(Number(raw.elbowOutNorm ?? fallback.elbowOutNorm), -0.45, 1.45),
    elbowDropNorm: clamp(Number(raw.elbowDropNorm ?? fallback.elbowDropNorm), -0.75, 1.25),
    wristAnchor:
      raw.wristAnchor && VALID_WRIST_ANCHORS.has(raw.wristAnchor)
        ? raw.wristAnchor
        : fallback.wristAnchor,
    wristDxNorm: clamp(Number(raw.wristDxNorm ?? fallback.wristDxNorm), -1.35, 1.45),
    wristDyNorm: clamp(Number(raw.wristDyNorm ?? fallback.wristDyNorm), -1.1, 1.1),
    handMode:
      raw.handMode && VALID_HAND_MODES.has(raw.handMode) ? raw.handMode : fallback.handMode,
  };
}

function sanitizeLegSpec(raw: Partial<PoseLegSpec> | undefined, fallback: PoseLegSpec): PoseLegSpec {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const ankleYOffsetNorm = clamp(
    Number(raw.ankleYOffsetNorm ?? fallback.ankleYOffsetNorm),
    -0.58,
    0.12
  );
  let footMode =
    raw.footMode && VALID_FOOT_MODES.has(raw.footMode) ? raw.footMode : fallback.footMode;
  // 当小腿明显离地向上勾起时自动保持绷脚尖语义，落地时则恢复接地鞋视角
  if (ankleYOffsetNorm <= -0.18) {
    footMode = 'lifted-pointed';
  } else if (footMode === 'lifted-pointed' && ankleYOffsetNorm > -0.1) {
    footMode = fallback.footMode === 'lifted-pointed' ? 'side-three-quarter' : fallback.footMode;
  }
  return {
    kneeOutNorm: clamp(Number(raw.kneeOutNorm ?? fallback.kneeOutNorm), -0.68, 1.25),
    kneeYOffsetNorm: clamp(Number(raw.kneeYOffsetNorm ?? fallback.kneeYOffsetNorm), -0.35, 0.25),
    ankleOutNorm: clamp(Number(raw.ankleOutNorm ?? fallback.ankleOutNorm), -0.62, 1.45),
    ankleYOffsetNorm,
    footMode,
  };
}

function sanitizeTorsoSpec(
  raw: Partial<PoseTorsoSpec> | undefined,
  fallback: PoseTorsoSpec
): PoseTorsoSpec {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  return {
    pelvisShiftNorm: clamp(Number(raw.pelvisShiftNorm ?? fallback.pelvisShiftNorm), -1, 1),
    shoulderTiltDeg: clamp(Number(raw.shoulderTiltDeg ?? fallback.shoulderTiltDeg), -10, 10),
    hipTiltDeg: clamp(Number(raw.hipTiltDeg ?? fallback.hipTiltDeg), -10, 10),
    headTiltDeg: clamp(Number(raw.headTiltDeg ?? fallback.headTiltDeg), -12, 12),
  };
}

/**
 * 严格清洗并裁剪任意来源（本地存储、AI 视觉识别接口、用户滑块调优）的姿态描述对象，
 * 保障任何外部输入都落在安全人体工学范围之内，避免 NaN 或极端骨骼撕裂。
 */
export function sanitizePoseDescriptor(
  raw: unknown,
  fallbackPoseId: BodyPoseId = 'atEase'
): PoseDescriptor {
  const base = getPosePreset(fallbackPoseId);
  if (!raw || typeof raw !== 'object') {
    return structuredCloneSafe(base);
  }
  const obj = raw as Partial<PoseDescriptor>;
  const source: PoseDescriptor['source'] =
    obj.source === 'reference' || obj.source === 'custom' || obj.source === 'preset'
      ? obj.source
      : 'custom';
  const label: LocalizedText =
    obj.label && typeof obj.label.zh === 'string' && typeof obj.label.en === 'string'
      ? {
          zh: obj.label.zh.trim().slice(0, 28) || base.label.zh,
          en: obj.label.en.trim().slice(0, 40) || base.label.en,
        }
      : { ...base.label };

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim().slice(0, 48) : base.id,
    source,
    label,
    torso: sanitizeTorsoSpec(obj.torso, base.torso),
    leftArm: sanitizeArmSpec(obj.leftArm, base.leftArm),
    rightArm: sanitizeArmSpec(obj.rightArm, base.rightArm),
    leftLeg: sanitizeLegSpec(obj.leftLeg, base.leftLeg),
    rightLeg: sanitizeLegSpec(obj.rightLeg, base.rightLeg),
  };
}

function structuredCloneSafe(desc: PoseDescriptor): PoseDescriptor {
  return {
    id: desc.id,
    source: desc.source,
    label: { ...desc.label },
    torso: { ...desc.torso },
    leftArm: { ...desc.leftArm },
    rightArm: { ...desc.rightArm },
    leftLeg: { ...desc.leftLeg },
    rightLeg: { ...desc.rightLeg },
  };
}

/**
 * 一键左右镜像姿态（因为四肢均使用 outNorm 远离中轴对称定义，交换左右即可无损镜像）。
 */
export function mirrorPoseDescriptor(desc: PoseDescriptor): PoseDescriptor {
  const swapFoot = (mode: FootStanceMode, targetSide: 'left' | 'right'): FootStanceMode => {
    if (mode === 'lifted-pointed') return 'lifted-pointed';
    return targetSide === 'left' ? 'front-three-quarter' : 'side-three-quarter';
  };
  return {
    id: desc.id,
    source: 'custom',
    label:
      desc.source === 'preset'
        ? { zh: `${desc.label.zh} · 镜像`, en: `${desc.label.en} (Mirrored)` }
        : { ...desc.label },
    torso: {
      pelvisShiftNorm: -desc.torso.pelvisShiftNorm,
      shoulderTiltDeg: -desc.torso.shoulderTiltDeg,
      hipTiltDeg: -desc.torso.hipTiltDeg,
      headTiltDeg: -desc.torso.headTiltDeg,
    },
    leftArm: { ...desc.rightArm },
    rightArm: { ...desc.leftArm },
    leftLeg: {
      ...desc.rightLeg,
      footMode: swapFoot(desc.rightLeg.footMode, 'left'),
    },
    rightLeg: {
      ...desc.leftLeg,
      footMode: swapFoot(desc.leftLeg.footMode, 'right'),
    },
  };
}

/**
 * 获取面向指定画风调校后的规范预设姿态描述符：
 * 自动融合 `stylePoseLibrary.ts` 中该画风的专属命名、重心、摆臂与步幅调校。
 */
export function getPosePresetForEngine(
  engineId: ArtEngineId,
  poseId: BodyPoseId | string
): PoseDescriptor {
  const base = getPosePreset(poseId);
  const styleDef = getStylePoseDefinition(engineId, base.id);
  return applyStylePoseOverride(base, styleDef);
}

/**
 * 解析当前角色实际生效的语义姿态描述符（仅在允许自由骨骼实验的画风下采纳 customPose；
 * 预设态则自动加载当前画风专属的独立姿态动力学配置）。
 */
export function resolveEffectivePoseDescriptor(
  character: FigureCharacter,
  resolvedPresetPose?: BodyPoseId,
  allowCustomRig = true
): PoseDescriptor {
  const targetPose = resolvedPresetPose ?? character.parts.pose;
  if (allowCustomRig && character.customPose) {
    return sanitizePoseDescriptor(character.customPose, targetPose);
  }
  return getPosePresetForEngine(character.artEngine ?? 'editorial-fashion', targetPose);
}
