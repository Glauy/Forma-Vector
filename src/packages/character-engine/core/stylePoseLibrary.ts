import type { LocalizedText } from '../../../types/i18n';
import type {
  ArtEngineId,
  BodyPoseId,
  PoseArmSpec,
  PoseDescriptor,
  PoseLegSpec,
  PoseTorsoSpec,
} from '../types';

/**
 * 画风专属姿态的局部动力学覆写结构：
 * 允许每套独立画风的“风格设计师”基于该画风的头身比、廓形语言（如 5.6H 宽肩大衣、
 * 6.3H 法比清线、7.8H 时装秀场、8.0H 无描边大色块）单独调校重心、摆臂与步幅，
 * 彻底告别所有画风共用一套生硬纸娃娃坐标的旧模式。
 */
export interface StylePoseOverride {
  torso?: Partial<PoseTorsoSpec>;
  leftArm?: Partial<PoseArmSpec>;
  rightArm?: Partial<PoseArmSpec>;
  leftLeg?: Partial<PoseLegSpec>;
  rightLeg?: Partial<PoseLegSpec>;
}

export interface StylePoseDefinition {
  id: BodyPoseId;
  /** 该画风下此姿态的专属中文/英文命名 */
  label: LocalizedText;
  /** 简短姿态视觉特征标签（用于面板副标题与卡片说明） */
  tag: LocalizedText;
  /** 面向本画风骨相与衣型语言定制的动力学覆写参数（省略项沿用规范基准姿态） */
  override?: StylePoseOverride;
}

export interface StylePoseCatalog {
  engineId: ArtEngineId;
  /** 本画风默认推荐落位姿态 */
  defaultPose: BodyPoseId;
  /** 本画风设计师钦定的代表性姿态顺序清单 */
  roster: readonly BodyPoseId[];
  /** 每个代表姿态的专属命名、视觉标签与动力学调校 */
  poses: Partial<Record<BodyPoseId, StylePoseDefinition>>;
}

/**
 * 六大独立画风专属姿态资产库（Style-Native Pose Library）：
 *
 * 设计原则：
 * 1. 每套画风拥有独立的代表性姿态列表，不再把不适合该画风的姿势硬塞进去
 *    （例如：仅 `ink-comic` 保留拥有专属重叠手绘模板的 `crossedArms`，欧漫清线不再出现生硬横条抱臂）；
 * 2. 即使同属步行（`stride`）或持物（`presentProp`），不同画风也有迥异的步幅、重心、
 *    摆臂张力与手型语义（例如：法比清线轻快大步 vs 东京漫志松弛街拍漫步 vs 扁平几何夸张雕塑步态）；
 * 3. 所有摆臂与手腕锚点均与 `poseSolver` 解剖外展守卫协同，确保肩袖贴合、零肘部反折穿胸。
 */
export const STYLE_POSE_CATALOGS: Record<ArtEngineId, StylePoseCatalog> = {
  /* =========================================================================
   * 1. 商业时装插画（7.8H 高精版型 · 4 套商业秀场与画报招牌姿态）
   * ========================================================================= */
  'editorial-fashion': {
    engineId: 'editorial-fashion',
    defaultPose: 'atEase',
    roster: ['atEase', 'handOnHip', 'neckTouchThigh', 'presentProp'],
    poses: {
      atEase: {
        id: 'atEase',
        label: { zh: '秀场丁字步', en: 'Runway T-Stance' },
        tag: { zh: '左承重 · 右外旋 3/4', en: 'Plumb + 3/4 Turnout' },
        override: {
          torso: {
            pelvisShiftNorm: -0.52,
            shoulderTiltDeg: 2.8,
            hipTiltDeg: -3.5,
            headTiltDeg: 0,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.24,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.32,
            wristDyNorm: 0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.28,
            elbowDropNorm: 0.57,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.22,
            wristDyNorm: -0.02,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.1,
            ankleOutNorm: -0.2,
            ankleYOffsetNorm: -0.015,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: -0.04,
            ankleOutNorm: 0.36,
            ankleYOffsetNorm: 0.03,
            footMode: 'side-three-quarter',
          },
        },
      },
      handOnHip: {
        id: 'handOnHip',
        label: { zh: '杂志叉腰 S 步', en: 'Editorial Hip-Pop' },
        tag: { zh: '提胯反倾肩 · 秀场轮廓', en: 'S-Curve Contrapposto' },
        override: {
          torso: {
            pelvisShiftNorm: -0.78,
            shoulderTiltDeg: 4.5,
            hipTiltDeg: -5.2,
            headTiltDeg: -2.4,
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.76,
            elbowDropNorm: 0.45,
            wristAnchor: 'hipSide',
            wristDxNorm: -0.18,
            wristDyNorm: -0.1,
            handMode: 'hip',
          },
          rightLeg: {
            kneeOutNorm: 0.22,
            ankleOutNorm: 0.74,
            ankleYOffsetNorm: 0.025,
            footMode: 'side-three-quarter',
          },
        },
      },
      neckTouchThigh: {
        id: 'neckTouchThigh',
        label: { zh: '画报扶颈搭腿', en: 'Editorial Neck-Thigh' },
        tag: { zh: '轻扶颈侧 · 柔美落手', en: 'Collar Touch + Thigh Rest' },
        override: {
          torso: {
            pelvisShiftNorm: -0.68,
            shoulderTiltDeg: 4.0,
            hipTiltDeg: -4.6,
            headTiltDeg: -6.0,
          },
          leftArm: {
            plane: 'front',
            elbowOutNorm: 0.24,
            elbowDropNorm: 0.6,
            wristAnchor: 'thighFront',
            wristDxNorm: -0.08,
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
        },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: 'T 台微交叉步', en: 'Catwalk Mid-Step' },
        tag: { zh: '前后错步 · 优雅持物', en: 'Runway Cross-Step' },
        override: {
          torso: {
            pelvisShiftNorm: -0.44,
            shoulderTiltDeg: 2.2,
            hipTiltDeg: -2.8,
            headTiltDeg: -1.2,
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
            plane: 'front',
            elbowOutNorm: 0.36,
            elbowDropNorm: 0.56,
            wristAnchor: 'waistSide',
            wristDxNorm: 1.05,
            wristDyNorm: -0.14,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: -0.2,
            kneeYOffsetNorm: -0.02,
            ankleOutNorm: 0.06,
            ankleYOffsetNorm: -0.04,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: -0.42,
            kneeYOffsetNorm: 0.025,
            ankleOutNorm: -0.34,
            ankleYOffsetNorm: 0.04,
            footMode: 'side-three-quarter',
          },
        },
      },
    },
  },

  /* =========================================================================
   * 2. 二次元立绘（6.5H 轻盈立绘 · 4 套日系立绘与偶像感招牌姿态）
   * ========================================================================= */
  'anime-cel': {
    engineId: 'anime-cel',
    defaultPose: 'atEase',
    roster: ['atEase', 'handOnHip', 'hairTouchKick', 'presentProp'],
    poses: {
      atEase: {
        id: 'atEase',
        label: { zh: '轻盈错膝站', en: 'Anime Contrapposto' },
        tag: { zh: '右膝微扣 · 灵动立绘', en: 'Lively Inward-Knee' },
        override: {
          torso: {
            pelvisShiftNorm: -0.34,
            shoulderTiltDeg: 2.2,
            hipTiltDeg: -2.6,
            headTiltDeg: -2.0,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.28,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.36,
            wristDyNorm: 0.01,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.32,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.3,
            wristDyNorm: -0.02,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.06,
            ankleOutNorm: -0.14,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: -0.16,
            kneeYOffsetNorm: 0.025,
            ankleOutNorm: 0.3,
            ankleYOffsetNorm: 0.025,
            footMode: 'side-three-quarter',
          },
        },
      },
      handOnHip: {
        id: 'handOnHip',
        label: { zh: '元气叉腰展', en: 'Genki Hip-Pose' },
        tag: { zh: '宽距外展 · 活力重心', en: 'Upbeat Wide Stance' },
        override: {
          torso: {
            pelvisShiftNorm: -0.58,
            shoulderTiltDeg: 3.8,
            hipTiltDeg: -4.2,
            headTiltDeg: -3.5,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.3,
            elbowDropNorm: 0.55,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.4,
            wristDyNorm: 0.0,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.74,
            elbowDropNorm: 0.44,
            wristAnchor: 'hipSide',
            wristDxNorm: -0.16,
            wristDyNorm: -0.1,
            handMode: 'hip',
          },
          leftLeg: {
            kneeOutNorm: -0.04,
            ankleOutNorm: -0.12,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.18,
            kneeYOffsetNorm: 0.03,
            ankleOutNorm: 0.66,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      hairTouchKick: {
        id: 'hairTouchKick',
        label: { zh: '抚鬓俏皮勾脚', en: 'Idol Hair-Kick' },
        tag: { zh: '单手抚鬓 · 小腿后翘', en: 'Lifted Calf + Toe Point' },
        override: {
          torso: {
            pelvisShiftNorm: -0.46,
            shoulderTiltDeg: 3.4,
            hipTiltDeg: -4.0,
            headTiltDeg: 6.2,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.28,
            elbowDropNorm: 0.58,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.42,
            wristDyNorm: 0.02,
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
            kneeOutNorm: -0.16,
            kneeYOffsetNorm: -0.01,
            ankleOutNorm: -0.3,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: -0.24,
            kneeYOffsetNorm: 0.035,
            ankleOutNorm: 0.82,
            ankleYOffsetNorm: -0.42,
            footMode: 'lifted-pointed',
          },
        },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: '轻步点地展', en: 'Playful Toe-Tap' },
        tag: { zh: '后脚稳立 · 轻扬展手', en: 'Back-Weight Toe-Tap' },
        override: {
          torso: {
            pelvisShiftNorm: -0.36,
            shoulderTiltDeg: -2.4,
            hipTiltDeg: 2.2,
            headTiltDeg: 3.2,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.3,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.44,
            wristDyNorm: 0.0,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.38,
            elbowDropNorm: 0.55,
            wristAnchor: 'waistSide',
            wristDxNorm: 1.12,
            wristDyNorm: -0.24,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: -0.12,
            kneeYOffsetNorm: 0,
            ankleOutNorm: -0.18,
            ankleYOffsetNorm: 0.02,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.14,
            kneeYOffsetNorm: -0.02,
            ankleOutNorm: 0.54,
            ankleYOffsetNorm: -0.06,
            footMode: 'side-three-quarter',
          },
        },
      },
    },
  },

  /* =========================================================================
   * 3. 黑白手绘墨线（5.8H Open Peeps 整身母版 · 7 套叙事漫画姿态）
   *    注：整身轮廓与交叠抱臂由 `poseTemplates.ts` 逐套手绘模板驱动
   * ========================================================================= */
  'ink-comic': {
    engineId: 'ink-comic',
    defaultPose: 'atEase',
    roster: [
      'atEase',
      'crossedArms',
      'handInPocket',
      'handOnHip',
      'stride',
      'symmetricalStand',
      'presentProp',
    ],
    poses: {
      atEase: {
        id: 'atEase',
        label: { zh: '漫画松弛立', en: 'Comic Casual' },
        tag: { zh: '自然垂臂 · 3/4 站姿', en: 'Relaxed Open Peeps' },
      },
      crossedArms: {
        id: 'crossedArms',
        label: { zh: '抱臂冷酷站', en: 'Cool Crossed Arms' },
        tag: { zh: '专属交叠手绘母版', en: 'Bespoke Folded-Arms' },
      },
      handInPocket: {
        id: 'handInPocket',
        label: { zh: '双插兜街头站', en: 'Double-Pocket Chill' },
        tag: { zh: '双袖插兜 · 漫感重心', en: 'Hands-In-Pockets' },
      },
      handOnHip: {
        id: 'handOnHip',
        label: { zh: '叉腰自信立', en: 'Bold Hip Stance' },
        tag: { zh: '左手叉腰 · 鲜明廓形', en: 'Confident Comic Hip' },
      },
      stride: {
        id: 'stride',
        label: { zh: '阔步漫画行', en: 'Comic Stride' },
        tag: { zh: '大步前迈 · 动感摆臂', en: 'Lively Walk Template' },
      },
      symmetricalStand: {
        id: 'symmetricalStand',
        label: { zh: '群像正面立', en: 'Cast Front Stand' },
        tag: { zh: '双肩端正 · 角色设定图', en: 'Neutral Cast Sheet' },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: '单手持物姿', en: 'Comic Prop Hold' },
        tag: { zh: '右手展托 · 道具锚定', en: 'Anchored Prop Carry' },
      },
    },
  },

  /* =========================================================================
   * 4. 经典欧漫清线（6.3H 法比绘本冒险 · 5 套故事感清线姿态）
   *    移除生硬纸娃娃抱臂，专为欧漫绘本人物打造清晰易读的动作剪影
   * ========================================================================= */
  'ligne-claire': {
    engineId: 'ligne-claire',
    defaultPose: 'atEase',
    roster: ['atEase', 'stride', 'handInPocket', 'handOnHip', 'presentProp'],
    poses: {
      atEase: {
        id: 'atEase',
        label: { zh: '绘本端正立', en: 'Storybook Poise' },
        tag: { zh: '法比清线 · 挺拔重心', en: 'Crisp Franco-Belgian' },
        override: {
          torso: {
            pelvisShiftNorm: -0.2,
            shoulderTiltDeg: 1.4,
            hipTiltDeg: -1.6,
            headTiltDeg: 0.8,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.3,
            elbowDropNorm: 0.55,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.34,
            wristDyNorm: 0.01,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.32,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.28,
            wristDyNorm: -0.01,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.04,
            ankleOutNorm: -0.06,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.04,
            ankleOutNorm: 0.32,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      stride: {
        id: 'stride',
        label: { zh: '欧漫轻快迈步', en: 'Brisk Adventure Walk' },
        tag: { zh: '异侧自然摆臂 · 迈步纵深', en: 'Tintin-Style Stride' },
        override: {
          torso: {
            pelvisShiftNorm: 0.22,
            shoulderTiltDeg: -3.4,
            hipTiltDeg: 3.2,
            headTiltDeg: 2.0,
          },
          // 左臂向后外侧轻快摆开，形成干净的动态负空间
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.42,
            elbowDropNorm: 0.52,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.92,
            wristDyNorm: -0.16,
            handMode: 'relaxed',
          },
          // 右臂上臂自然下垂于体侧、前臂向前外侧轻快摆出（与行进方向一致，零鸡翅膀、零肘穿胸）
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.32,
            elbowDropNorm: 0.58,
            wristAnchor: 'hipSide',
            wristDxNorm: 1.12,
            wristDyNorm: -0.14,
            handMode: 'relaxed',
          },
          // 后蹬腿微提纵深 + 前迈腿稳健跨步
          leftLeg: {
            kneeOutNorm: 0.42,
            kneeYOffsetNorm: -0.03,
            ankleOutNorm: 1.04,
            ankleYOffsetNorm: -0.09,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.34,
            kneeYOffsetNorm: 0.02,
            ankleOutNorm: 0.94,
            ankleYOffsetNorm: 0.035,
            footMode: 'side-three-quarter',
          },
        },
      },
      handInPocket: {
        id: 'handInPocket',
        label: { zh: '侦探插兜立', en: 'Detective Pocket' },
        tag: { zh: '单手入袋 · 绘本酷感', en: 'Trench-Coat Stance' },
        override: {
          torso: {
            pelvisShiftNorm: 0.34,
            shoulderTiltDeg: -2.6,
            hipTiltDeg: 2.8,
            headTiltDeg: 2.2,
          },
          leftArm: {
            plane: 'front',
            elbowOutNorm: 0.52,
            elbowDropNorm: 0.5,
            wristAnchor: 'hipPocket',
            wristDxNorm: -0.22,
            wristDyNorm: -0.14,
            handMode: 'pocket',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.32,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.38,
            wristDyNorm: 0.0,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.08,
            ankleOutNorm: -0.18,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.04,
            ankleOutNorm: 0.24,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      handOnHip: {
        id: 'handOnHip',
        label: { zh: '船长叉腰立', en: 'Captain’s Stance' },
        tag: { zh: '宽步叉腰 · 硬朗剪影', en: 'Grounded Comic Hip' },
        override: {
          torso: {
            pelvisShiftNorm: -0.46,
            shoulderTiltDeg: 3.2,
            hipTiltDeg: -3.6,
            headTiltDeg: -1.8,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.3,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.36,
            wristDyNorm: 0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.74,
            elbowDropNorm: 0.45,
            wristAnchor: 'hipSide',
            wristDxNorm: -0.16,
            wristDyNorm: -0.1,
            handMode: 'hip',
          },
          leftLeg: {
            kneeOutNorm: 0.08,
            ankleOutNorm: 0.14,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.24,
            ankleOutNorm: 0.68,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: '探险递物姿', en: 'Adventurer Hold' },
        tag: { zh: '外展前臂 · 清晰展物', en: 'Clear Open Presentation' },
        override: {
          torso: {
            pelvisShiftNorm: -0.26,
            shoulderTiltDeg: -2.0,
            hipTiltDeg: 1.8,
            headTiltDeg: 1.8,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.32,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.38,
            wristDyNorm: 0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.38,
            elbowDropNorm: 0.56,
            wristAnchor: 'waistSide',
            wristDxNorm: 1.18,
            wristDyNorm: -0.24,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: -0.04,
            ankleOutNorm: -0.08,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.16,
            ankleOutNorm: 0.52,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
    },
  },

  /* =========================================================================
   * 5. 现代扁平几何（8.0H Humaaans 雕塑几何 · 5 套高负空间图形姿态）
   *    无描边大色块画风依赖「鲜明的肢体负空间」：以 A 字张力、大步几何与撩发三角为核心
   * ========================================================================= */
  'flat-modern': {
    engineId: 'flat-modern',
    defaultPose: 'symmetricalStand',
    roster: ['symmetricalStand', 'stride', 'hairTouchHip', 'handInPocket', 'presentProp'],
    poses: {
      symmetricalStand: {
        id: 'symmetricalStand',
        label: { zh: '几何张力立', en: 'Graphic A-Frame' },
        tag: { zh: '大色块留白 · 叶片舒展', en: 'Open Silhouette Stance' },
        override: {
          torso: {
            pelvisShiftNorm: 0,
            shoulderTiltDeg: 0,
            hipTiltDeg: 0,
            headTiltDeg: 0,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.54,
            elbowDropNorm: 0.54,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.88,
            wristDyNorm: -0.08,
            handMode: 'openShow',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.54,
            elbowDropNorm: 0.54,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.88,
            wristDyNorm: -0.08,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: 0.22,
            ankleOutNorm: 0.54,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.22,
            ankleOutNorm: 0.54,
            ankleYOffsetNorm: 0,
            footMode: 'side-three-quarter',
          },
        },
      },
      stride: {
        id: 'stride',
        label: { zh: '大步几何行', en: 'Sculptural Stride' },
        tag: { zh: '长腿大步幅 · 雕塑摆臂', en: 'Sweeping Graphic Walk' },
        override: {
          torso: {
            pelvisShiftNorm: 0.28,
            shoulderTiltDeg: -4.2,
            hipTiltDeg: 4.0,
            headTiltDeg: 2.5,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.48,
            elbowDropNorm: 0.5,
            wristAnchor: 'freeDrop',
            wristDxNorm: 1.06,
            wristDyNorm: -0.22,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.36,
            elbowDropNorm: 0.56,
            wristAnchor: 'hipSide',
            wristDxNorm: 1.24,
            wristDyNorm: -0.22,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: 0.54,
            kneeYOffsetNorm: -0.03,
            ankleOutNorm: 1.18,
            ankleYOffsetNorm: -0.08,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.44,
            kneeYOffsetNorm: 0.025,
            ankleOutNorm: 1.08,
            ankleYOffsetNorm: 0.035,
            footMode: 'side-three-quarter',
          },
        },
      },
      hairTouchHip: {
        id: 'hairTouchHip',
        label: { zh: '雕塑撩发叉腰', en: 'Geometric Hair-Hip' },
        tag: { zh: '双侧三角留白 · 视觉焦点', en: 'Bold Negative-Space Pose' },
        override: {
          torso: {
            pelvisShiftNorm: 0.62,
            shoulderTiltDeg: -4.6,
            hipTiltDeg: 5.0,
            headTiltDeg: 4.2,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.98,
            elbowDropNorm: -0.2,
            wristAnchor: 'earSide',
            wristDxNorm: 0.28,
            wristDyNorm: -0.14,
            handMode: 'touchHair',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.78,
            elbowDropNorm: 0.44,
            wristAnchor: 'hipSide',
            wristDxNorm: -0.16,
            wristDyNorm: -0.08,
            handMode: 'hip',
          },
        },
      },
      handInPocket: {
        id: 'handInPocket',
        label: { zh: '极简插兜立', en: 'Minimal Pocket Lean' },
        tag: { zh: '斜倾重心 · 单侧插兜', en: 'Asymmetric Graphic Lean' },
        override: {
          torso: {
            pelvisShiftNorm: 0.48,
            shoulderTiltDeg: -3.4,
            hipTiltDeg: 3.6,
            headTiltDeg: 2.2,
          },
          leftArm: {
            plane: 'front',
            elbowOutNorm: 0.58,
            elbowDropNorm: 0.48,
            wristAnchor: 'hipPocket',
            wristDxNorm: -0.2,
            wristDyNorm: -0.14,
            handMode: 'pocket',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.48,
            elbowDropNorm: 0.54,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.74,
            wristDyNorm: -0.06,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.06,
            ankleOutNorm: -0.18,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.2,
            ankleOutNorm: 0.64,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: '扁平手势互动', en: 'Graphic Gesture' },
        tag: { zh: '外展挥托 · 角色对话感', en: 'Friendly Open Gesture' },
        override: {
          torso: {
            pelvisShiftNorm: -0.32,
            shoulderTiltDeg: -2.6,
            hipTiltDeg: 2.2,
            headTiltDeg: -2.4,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.44,
            elbowDropNorm: 0.55,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.66,
            wristDyNorm: -0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.4,
            elbowDropNorm: 0.54,
            wristAnchor: 'waistSide',
            wristDxNorm: 1.26,
            wristDyNorm: -0.28,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: 0.08,
            ankleOutNorm: 0.16,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.24,
            ankleOutNorm: 0.68,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
    },
  },

  /* =========================================================================
   * 6. 都市漫志清线（5.6H 东京街头杂志 · 5 套低重心松弛街拍姿态）
   *    专为宽廓风衣、落肩夹克与阔腿裤调校外展净空，告别僵硬拘谨
   * ========================================================================= */
  'citypop-editorial': {
    engineId: 'citypop-editorial',
    defaultPose: 'atEase',
    roster: ['atEase', 'handInPocket', 'stride', 'hairTouchHip', 'presentProp'],
    poses: {
      atEase: {
        id: 'atEase',
        label: { zh: '街头松弛站', en: 'Tokyo Street Chill' },
        tag: { zh: '低重心落肩 · 漫志松弛感', en: 'Relaxed Magazine Stand' },
        override: {
          torso: {
            pelvisShiftNorm: -0.3,
            shoulderTiltDeg: 1.8,
            hipTiltDeg: -2.2,
            headTiltDeg: -1.4,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.34,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.44,
            wristDyNorm: 0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.36,
            elbowDropNorm: 0.57,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.38,
            wristDyNorm: 0.0,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: 0.02,
            ankleOutNorm: 0.08,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.14,
            ankleOutNorm: 0.44,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      handInPocket: {
        id: 'handInPocket',
        label: { zh: '落肩插兜站', en: 'Oversized Pocket Chill' },
        tag: { zh: '宽衣插兜 · 杂志封面感', en: 'City-Pop Cover Pose' },
        override: {
          torso: {
            pelvisShiftNorm: 0.38,
            shoulderTiltDeg: -2.4,
            hipTiltDeg: 2.8,
            headTiltDeg: 2.5,
          },
          leftArm: {
            plane: 'front',
            elbowOutNorm: 0.56,
            elbowDropNorm: 0.52,
            wristAnchor: 'hipPocket',
            wristDxNorm: -0.18,
            wristDyNorm: -0.12,
            handMode: 'pocket',
          },
          rightArm: {
            plane: 'back',
            elbowOutNorm: 0.38,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.46,
            wristDyNorm: 0.0,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: -0.06,
            ankleOutNorm: -0.14,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.1,
            ankleOutNorm: 0.36,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
      stride: {
        id: 'stride',
        label: { zh: '东京漫步态', en: 'City-Pop Stroll' },
        tag: { zh: '宽衣外展摆臂 · 悠然街步', en: 'Leisurely Street Walk' },
        override: {
          torso: {
            pelvisShiftNorm: 0.18,
            shoulderTiltDeg: -2.4,
            hipTiltDeg: 2.8,
            headTiltDeg: 1.6,
          },
          // 宽肩大衣下的自然外展后摆与前摆：上臂垂直顺滑、前臂轻柔向前外侧摆开，绝不穿胸或卡翻领
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.4,
            elbowDropNorm: 0.54,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.88,
            wristDyNorm: -0.1,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.34,
            elbowDropNorm: 0.58,
            wristAnchor: 'hipSide',
            wristDxNorm: 1.08,
            wristDyNorm: -0.1,
            handMode: 'relaxed',
          },
          leftLeg: {
            kneeOutNorm: 0.34,
            kneeYOffsetNorm: -0.02,
            ankleOutNorm: 0.88,
            ankleYOffsetNorm: -0.06,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.28,
            kneeYOffsetNorm: 0.02,
            ankleOutNorm: 0.78,
            ankleYOffsetNorm: 0.03,
            footMode: 'side-three-quarter',
          },
        },
      },
      hairTouchHip: {
        id: 'hairTouchHip',
        label: { zh: '街拍撩发立', en: 'Street-Snap Hair Tuck' },
        tag: { zh: '松弛撩发 · 慵懒街拍', en: 'Breezy Street Snap' },
        override: {
          torso: {
            pelvisShiftNorm: 0.5,
            shoulderTiltDeg: -3.6,
            hipTiltDeg: 4.0,
            headTiltDeg: 4.0,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.94,
            elbowDropNorm: -0.2,
            wristAnchor: 'earSide',
            wristDxNorm: 0.28,
            wristDyNorm: -0.14,
            handMode: 'touchHair',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.72,
            elbowDropNorm: 0.46,
            wristAnchor: 'hipSide',
            wristDxNorm: -0.14,
            wristDyNorm: -0.06,
            handMode: 'hip',
          },
          leftLeg: {
            kneeOutNorm: -0.08,
            ankleOutNorm: -0.14,
            ankleYOffsetNorm: -0.01,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.2,
            ankleOutNorm: 0.74,
            ankleYOffsetNorm: 0.025,
            footMode: 'side-three-quarter',
          },
        },
      },
      presentProp: {
        id: 'presentProp',
        label: { zh: '咖啡漫步姿', en: 'Café Carry Stance' },
        tag: { zh: '松弛端托 · 街角咖啡感', en: 'Casual Street Carry' },
        override: {
          torso: {
            pelvisShiftNorm: -0.28,
            shoulderTiltDeg: -1.8,
            hipTiltDeg: 1.8,
            headTiltDeg: 1.5,
          },
          leftArm: {
            plane: 'back',
            elbowOutNorm: 0.36,
            elbowDropNorm: 0.56,
            wristAnchor: 'freeDrop',
            wristDxNorm: 0.46,
            wristDyNorm: 0.02,
            handMode: 'relaxed',
          },
          rightArm: {
            plane: 'front',
            elbowOutNorm: 0.36,
            elbowDropNorm: 0.56,
            wristAnchor: 'waistSide',
            wristDxNorm: 1.12,
            wristDyNorm: -0.18,
            handMode: 'openShow',
          },
          leftLeg: {
            kneeOutNorm: 0.0,
            ankleOutNorm: 0.04,
            ankleYOffsetNorm: 0,
            footMode: 'front-three-quarter',
          },
          rightLeg: {
            kneeOutNorm: 0.16,
            ankleOutNorm: 0.48,
            ankleYOffsetNorm: 0.02,
            footMode: 'side-three-quarter',
          },
        },
      },
    },
  },
};

/** 获取指定画风的完整姿态资产目录 */
export function getStylePoseCatalog(engineId: ArtEngineId): StylePoseCatalog {
  return STYLE_POSE_CATALOGS[engineId];
}

/** 获取指定画风下某姿态的专属设计师定义（含命名、标签与动力学覆写） */
export function getStylePoseDefinition(
  engineId: ArtEngineId,
  poseId: BodyPoseId | string
): StylePoseDefinition | null {
  return STYLE_POSE_CATALOGS[engineId]?.poses[poseId as BodyPoseId] ?? null;
}

/** 将画风专属动力学覆写合并至基准 PoseDescriptor（纯函数、无副作用） */
export function applyStylePoseOverride(
  base: PoseDescriptor,
  styleDef: StylePoseDefinition | null
): PoseDescriptor {
  if (!styleDef) return base;
  const ov = styleDef.override;
  return {
    id: base.id,
    source: base.source,
    label: { ...styleDef.label },
    torso: ov?.torso ? { ...base.torso, ...ov.torso } : { ...base.torso },
    leftArm: ov?.leftArm ? { ...base.leftArm, ...ov.leftArm } : { ...base.leftArm },
    rightArm: ov?.rightArm ? { ...base.rightArm, ...ov.rightArm } : { ...base.rightArm },
    leftLeg: ov?.leftLeg ? { ...base.leftLeg, ...ov.leftLeg } : { ...base.leftLeg },
    rightLeg: ov?.rightLeg ? { ...base.rightLeg, ...ov.rightLeg } : { ...base.rightLeg },
  };
}
