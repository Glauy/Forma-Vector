import type { LocalizedText } from '../../types/i18n';

/**
 * 人物地域宏观大类（仅表达人脸骨相、肤色发色基调与原生文化气质）
 */
export type RegionGroupId = 'china' | 'eastasia' | 'west';

/**
 * 人物地域细分（7 个文化风貌区）
 */
export type RegionId =
  | 'cn-jiangnan'
  | 'cn-north'
  | 'cn-lingnan'
  | 'cn-southwest'
  | 'cn-northwest'
  | 'global-eastasia'
  | 'global-west';

/**
 * 一级穿搭风格分类（用户浏览/筛选的题材大类，严格与画风渲染引擎解耦）：
 * - eastern-heritage: 东方国风（新中式 / 明制汉服）
 * - modern-urban:     现代都市（都市通勤 / 街头机能）
 * - vintage-campus:   复古学院（欧式复古 / 日韩极简）
 */
export type StyleCategoryId = 'eastern-heritage' | 'modern-urban' | 'vintage-campus';

/**
 * 二级具体穿搭风格（实际应用的服饰版型与配色主题，可跨地域与跨画风组合）
 */
export type ConcreteStyleId =
  | 'new-chinese'
  | 'ming-hanfu'
  | 'urban-commute'
  | 'street-tech'
  | 'euro-vintage'
  | 'campus-minimal';

export type StyleId = 'all' | ConcreteStyleId;

export type BodySilhouetteId = 'feminine' | 'balanced' | 'athletic';

export type BodyPoseId =
  | 'atEase'
  | 'handOnHip'
  | 'handInPocket'
  | 'crossedArms'
  | 'stride'
  | 'presentProp'
  | 'hairTouchHip'
  | 'neckTouchThigh'
  | 'symmetricalStand'
  | 'hairTouchKick';

export type FootStanceMode =
  | 'front-three-quarter'
  | 'side-three-quarter'
  | 'lifted-pointed';

export type EmotionMacroId =
  | 'neutral'
  | 'warmJoy'
  | 'confident'
  | 'focused'
  | 'surprised'
  | 'gentle';

export type PupilShapeId = 'round' | 'almond' | 'sparkle';

export type CategoryId =
  | 'silhouette'
  | 'pose'
  | 'headShape'
  | 'emotion'
  | 'eyes'
  | 'brows'
  | 'nose'
  | 'mouth'
  | 'cheek'
  | 'hair'
  | 'innerTop'
  | 'outerwear'
  | 'bottoms'
  | 'socks'
  | 'shoes'
  | 'eyewear'
  | 'headwear'
  | 'neckBag'
  | 'prop';

export type ArtEngineId =
  | 'editorial-fashion'
  | 'anime-cel'
  | 'ink-comic'
  | 'ligne-claire'
  | 'flat-modern'
  | 'citypop-editorial';

/** 角色画风底层驱动机制：精致分层换装驱动 vs 2D 骨骼动态驱动 vs 姿势绑定整身插画模板 */
export type RenderArchitectureId =
  | 'layered-wardrobe'
  | 'skeletal-dynamic'
  | 'pose-template-illustration';

export type ColorSlotId =
  | 'skin'
  | 'hair'
  | 'iris'
  | 'lips'
  | 'topPrimary'
  | 'topSecondary'
  | 'outerPrimary'
  | 'outerSecondary'
  | 'bottomsPrimary'
  | 'bottomsSecondary'
  | 'shoesPrimary'
  | 'shoesSecondary'
  | 'accentPrimary'
  | 'accentSecondary';

export interface CharacterColorMap {
  skin: string;
  hair: string;
  iris: string;
  lips: string;
  topPrimary: string;
  topSecondary: string;
  outerPrimary: string;
  outerSecondary: string;
  bottomsPrimary: string;
  bottomsSecondary: string;
  shoesPrimary: string;
  shoesSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
}

export interface CharacterPartsSelection {
  silhouette: BodySilhouetteId;
  pose: BodyPoseId;
  headShape: string;
  emotion: EmotionMacroId;
  eyes: string;
  pupilShape: PupilShapeId;
  brows: string;
  nose: string;
  mouth: string;
  cheek: string;
  hair: string;
  innerTop: string;
  outerwear: string;
  bottoms: string;
  socks: string;
  shoes: string;
  eyewear: string;
  headwear: string;
  neckBag: string;
  prop: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export type HandGripMode =
  | 'relaxed'
  | 'grip'
  | 'hip'
  | 'pocket'
  | 'crossed'
  | 'touchHair'
  | 'touchNeck'
  | 'restOnThigh'
  | 'openShow';

export type PoseWristAnchor =
  | 'headTop'
  | 'earSide'
  | 'neckSide'
  | 'chestCenter'
  | 'waistSide'
  | 'hipSide'
  | 'thighFront'
  | 'hipPocket'
  | 'freeDrop';

export interface PoseArmSpec {
  /** 'back' = 位于头/躯干背后（适合脑后撩发/扶颈）；'front' = 位于服装与大腿前方（适合叉腰/抱臂/搭腿/持物） */
  plane: 'back' | 'front';
  /** 肘部横向外展归一化幅度（正值远离中轴） */
  elbowOutNorm: number;
  /** 肘部相对肩线垂直落差归一化幅度（负值抬高过肩，正值自然下垂） */
  elbowDropNorm: number;
  /** 手腕语义锚点 */
  wristAnchor: PoseWristAnchor;
  /** 相对语义锚点的横向微调（正值远离中轴） */
  wristDxNorm: number;
  /** 相对语义锚点的纵向微调 */
  wristDyNorm: number;
  handMode: HandGripMode;
}

export interface PoseLegSpec {
  /** 膝盖横向偏移（正值外展，负值内扣） */
  kneeOutNorm: number;
  /** 膝盖相对标准膝线的纵向微调 */
  kneeYOffsetNorm: number;
  /** 脚踝横向偏移（正值外展） */
  ankleOutNorm: number;
  /** 脚踝纵向偏移（0 落地；负值如 -0.44 表示小腿向后上方勾起离地） */
  ankleYOffsetNorm: number;
  footMode: FootStanceMode;
}

export interface PoseTorsoSpec {
  /** 骨盆重心左右偏移归一化（-1 ~ +1） */
  pelvisShiftNorm: number;
  /** 肩线倾斜角度（度） */
  shoulderTiltDeg: number;
  /** 髋线反向倾斜角度（度） */
  hipTiltDeg: number;
  /** 姿态自带轻微偏头角度（度，叠加到用户 headTilt） */
  headTiltDeg: number;
}

export interface PoseDescriptor {
  id: string;
  source: 'preset' | 'reference' | 'custom';
  label: LocalizedText;
  torso: PoseTorsoSpec;
  leftArm: PoseArmSpec;
  rightArm: PoseArmSpec;
  leftLeg: PoseLegSpec;
  rightLeg: PoseLegSpec;
}

export interface FigureCharacter {
  id: string;
  /** 基础角色画风引擎（控制骨骼头身比、线稿文法与光影风格） */
  artEngine?: ArtEngineId;
  /** 确定性随机种子（画风 + 地域 + 风格 + Seed -> 可复现同一角色） */
  seed?: string;
  regionGroup: RegionGroupId;
  regionId: RegionId;
  styleId: StyleId;
  name: string;
  role: string;
  updatedAt: string;
  /** 头身缩放倍率：0.88（8头身）-> 1.0（标准）-> 1.28（潮玩Q化） */
  headScale: number;
  headTilt: number;
  parts: CharacterPartsSelection;
  /** 可选自定义/参考图提取姿态描述（存在时覆盖默认预设关节） */
  customPose?: PoseDescriptor | null;
  colors: CharacterColorMap;
}

export interface RegionGroupMeta {
  id: RegionGroupId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
}

export interface RegionColorHarmony {
  topPrimary: string;
  topSecondary: string;
  outerPrimary: string;
  outerSecondary: string;
  bottomsPrimary: string;
  bottomsSecondary: string;
  shoesPrimary: string;
  shoesSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
}

export interface RegionRandomProfile {
  skinTones: string[];
  hairTones: string[];
  irisTones: string[];
  lipTones: string[];
  wardrobeHarmonies: RegionColorHarmony[];
  partChances: Partial<Record<CategoryId, number>>;
  excludeInRandom?: Partial<Record<CategoryId, string[]>>;
  nativeWeightMultiplier?: number;
}

export interface RegionDefinition {
  id: RegionId;
  group: RegionGroupId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  cleanBaseParts: CharacterPartsSelection;
  cleanBaseColors: CharacterColorMap;
  randomProfile: RegionRandomProfile;
  presets: FigureCharacter[];
}

export interface StyleCategoryMeta {
  id: StyleCategoryId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  description: LocalizedText;
  styleIds: readonly ConcreteStyleId[];
}

export interface StyleWardrobePreset {
  innerTop: string;
  outerwear: string;
  bottoms: string;
  socks: string;
  shoes: string;
  eyewear: string;
  headwear: string;
  neckBag: string;
  prop: string;
}

export interface StyleDefinition {
  id: ConcreteStyleId;
  /** 归属的一级穿搭题材大类（与画风渲染引擎正交解耦） */
  categoryId: StyleCategoryId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  signatureOutfit: StyleWardrobePreset;
  signatureColors: RegionColorHarmony;
  wardrobeHarmonies: RegionColorHarmony[];
  partChances: Partial<Record<CategoryId, number>>;
  styleWeightMultiplier: number;
}

export interface StyleOptionMeta {
  id: StyleId;
  categoryId?: StyleCategoryId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
}
