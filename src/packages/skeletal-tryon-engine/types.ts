import type {
  BodySilhouetteId,
  FootStanceMode,
  HandGripMode,
  Point2D,
  SolvedAnatomyRig,
} from '../character-engine/types';

/** 双语文案结构 */
export interface LocalizedText {
  zh: string;
  en: string;
}

/** 二维点坐标（与 character-engine Point2D 保持一致） */
export type Vec2 = Point2D;

/** 10 套商业时装秀场 & 杂志画报姿势 ID */
export type RunwayPoseId =
  | 'runwayStand'
  | 'atelierHip'
  | 'catwalkStride'
  | 'collarPoise'
  | 'doubleHipPower'
  | 'hairSweep'
  | 'pocketChic'
  | 'crossedArmsPoise'
  | 'editorialPivot'
  | 'runwayPause';

/**
 * 秀场姿势语义配置（机制 A：超模 S 形 Contrapposto 锚点目标定义）
 * 通过夸张而符合人体工学的骨盆送胯、反向倾肩、承重腿/造型腿交叉落位与柔软肘弧，
 * 彻底消除“直筒站军姿”的僵硬感。
 */
export interface RunwayPoseSpec {
  id: RunwayPoseId;
  name: LocalizedText;
  subtitle: LocalizedText;
  usageTag: LocalizedText;
  /** 骨盆重心水平偏移（像素，负值向左送胯、正值向右送胯） */
  pelvisShiftX: number;
  /** 胸廓轻微反向微移（增强超模 S 曲线张力） */
  chestCounterShiftX: number;
  /** 肩线自然倾斜差值（正值右肩略低，与胯线形成经典反向 Contrapposto） */
  shoulderTiltY: number;
  /** 胯线倾斜差值（承重侧略高、放松侧略落） */
  hipTiltY: number;
  /** 头部微倾角度（度） */
  headTiltDeg: number;
  /** 视线偏移（驱动原版时装插画裁剪虹膜眼神光） */
  gaze: { dx: number; dy: number };
  /** 左右手腕目标坐标（320×680 坐标系，经两段 IK 长度守恒求解肘部） */
  leftWristTarget: Vec2;
  rightWristTarget: Vec2;
  /** 左右肘外展柔和系数（控制屈肘饱满弧度，避免僵直尖角） */
  leftElbowFlare: number;
  rightElbowFlare: number;
  /** 2.5D 景深透视缩短系数（0.78..1.0）：模拟摆臂前后错落、叉腰后收与抱臂透视，彻底消除对称木偶折臂 */
  leftArmForeshorten: number;
  rightArmForeshorten: number;
  /** 左右脚踝目标位置（支持交叉步、T 台一线猫步与优雅点地脚尖） */
  leftAnkleTarget: Vec2;
  rightAnkleTarget: Vec2;
  /** 左右膝微偏量（承重膝微挺、造型膝自然轻曲） */
  leftKneeBiasX: number;
  rightKneeBiasX: number;
  /** 原版时装画册手势语义（驱动 fashion-tapered 纤手几何） */
  leftHandMode: HandGripMode;
  rightHandMode: HandGripMode;
  /** 2.5D 图层遮挡拓扑：标记哪侧手臂位于躯干/衣身前方 */
  leftArmFront: boolean;
  rightArmFront: boolean;
  /** 哪条腿更靠前（用于交叉步与高开叉礼服的前后腿精准叠放） */
  frontLegSide: 'left' | 'right';
  /** 原版 3/4 足部透视模式 */
  leftFootMode: FootStanceMode;
  rightFootMode: FootStanceMode;
  /** 走秀时的自然衣摆惯性微风偏移（-1..+1，供机制 B 柔体微形变使用） */
  naturalHemSway: number;
}

/** 实时交互微调参数 */
export interface TryOnLiveTuning {
  /** 额外肩颈重心微倾（度，-7..+7） */
  extraTiltDeg: number;
  /** 额外衣摆与飘带微风形变（-1..+1） */
  extraWindSway: number;
}

/**
 * 试衣骨架锚点解算结果（机制 A 核心数据结构）
 * 直接内嵌兼容原版 character-engine 的 SolvedAnatomyRig，实现原版时装插画模特零损耗复用。
 */
export interface SolvedTryOnRig {
  /** 原版 7.8 头身商业时装插画素体骨架 */
  anatomy: SolvedAnatomyRig;
  /** 躯干关键制版中线锚点（带真实 S 形曲线偏移） */
  neckBase: Vec2;
  chestCenter: Vec2;
  waistCenter: Vec2;
  hipCenter: Vec2;
  /** 头部视线偏移 */
  gaze: { dx: number; dy: number };
  /** 头部倾角（度） */
  headTiltDeg: number;
  /** 机制 B：当前生效的下摆/飘带柔体微风强度 */
  windSway: number;
  /** 跨步张角（0..1，综合横跨步幅与前后迈步纵深），用于动态撑开风衣下摆与高开叉礼服裙褶 */
  strideSpread: number;
  /** 哪条腿更靠前（交叉步与高开叉礼服前后遮挡判定） */
  frontLegSide: 'left' | 'right';
}

/** 模特形象照构图规范（半身定妆照 / 胸像特写） */
export type ModelPortraitFraming = 'halfBody' | 'bust';

/** 标准化模特试衣档案（Casting Profile） */
export interface ModelProfileSpec {
  /** 身高（cm） */
  heightCm: number;
  /** 标准三围（cm） */
  measurements: {
    bust: number;
    waist: number;
    hip: number;
  };
  /** 肩型与体型特征 */
  bodyType: LocalizedText;
  /** 肤色调性 */
  skinTone: LocalizedText;
  /** 发型特征 */
  hairStyle: LocalizedText;
  /** 适合展示的成衣气质 */
  castingNote: LocalizedText;
}

/** 发型风格分类（盘发马尾 / 短发锁骨 / 长发大卷 / 编发潮酷） */
export type HairStyleCategory = 'all' | 'updo' | 'shortMid' | 'long' | 'statement';

/**
 * 试衣发型资产 ID（完整覆盖底层 character-engine 15 款发型 + 高定扩展 9 款发型，共 24 款）
 */
export type TryOnHairId =
  | 'sleekLong'
  | 'layeredBob'
  | 'frenchWaves'
  | 'lowChignon'
  | 'highPonytail'
  | 'teaLengthPart'
  | 'jadeHairpinBun'
  | 'bluntBangs'
  | 'middlePartFlow'
  | 'sidePartCrop'
  | 'texturedQuiff'
  | 'curlyCrown'
  | 'neatBuzz'
  | 'wolfMullet'
  | 'twinBraids'
  // 9 款高定扩展秀场/礼服/新中式发型
  | 'highChignon'
  | 'slickWetBack'
  | 'himeCutLong'
  | 'vintageWaveBob'
  | 'sideSweptGlam'
  | 'halfUpRibbon'
  | 'braidedCrown'
  | 'pixieGamine'
  | 'curtainShoulderShag';

/** 灵活定制模特档案的覆盖参数（不污染基础模特数据） */
export interface ModelProfileOverrides {
  silhouette?: Extract<BodySilhouetteId, 'feminine' | 'balanced'>;
  hairId?: TryOnHairId;
  skinHex?: string;
  hairHex?: string;
}

/** 原版「时装插画」高定模特定义 */
export interface EditorialTryOnModelSpec {
  id: string;
  name: LocalizedText;
  title: LocalizedText;
  silhouette: Extract<BodySilhouetteId, 'feminine' | 'balanced'>;
  headShapeId: 'oval' | 'diamond' | 'sculpted' | 'heart';
  eyesId: 'almond' | 'serene' | 'bright' | 'phoenix' | 'lidded';
  browsId: 'natural' | 'straight' | 'willow' | 'sculpted' | 'softLift';
  noseId: 'refined' | 'straight' | 'soft' | 'sculpted';
  mouthId: 'gentleSmile' | 'calm' | 'confidentSmirk' | 'warmGrin';
  hairId: TryOnHairId;
  shoeId: 'maryJanes' | 'chelseaBoots' | 'strappySandals' | 'loafers';
  skinHex: string;
  hairHex: string;
  irisHex: string;
  lipHex: string;
  shoeHex: string;
  /** 标准化模特试衣档案（身高、三围、身型、肤色、发型与选角说明） */
  profile: ModelProfileSpec;
}

/** 机制 A · 6 种可自由混搭的动态参数化袖管积木 ID */
export type SleeveBlockId =
  | 'tailored'
  | 'lantern'
  | 'bell'
  | 'kimonoWide'
  | 'capeSlit'
  | 'sleeveless';

/** 18 套高定躯干与领型积木 ID */
export type BodiceBlockId =
  | 'capeTrench'
  | 'cashmereWrap'
  | 'houndstoothCoat'
  | 'pleatedGown'
  | 'velvetOpera'
  | 'organzaTiered'
  | 'parisTweed'
  | 'barNewLook'
  | 'milanPowerSuit'
  | 'orientalCloak'
  | 'silkKimono'
  | 'modernCheongsam'
  | 'bambooMandarinSuit'
  | 'dunhuangPiboGown'
  | 'inkRobeEnsemble'
  | 'xiangyunshaCoat'
  | 'celadonPipaGown'
  | 'pipedMandarinVest';

/** 18 套高定下摆与裤装积木 ID */
export type HemBlockId =
  | 'trenchOpenHem'
  | 'cashmereColumnHem'
  | 'houndstoothPencilHem'
  | 'pleatedBallHem'
  | 'operaSlitHem'
  | 'organzaTieredHem'
  | 'tweedWideTrousers'
  | 'newLookFullSkirt'
  | 'powerFlareTrousers'
  | 'brocadeColumnHem'
  | 'kimonoWrapHem'
  | 'cheongsamSlitHem'
  | 'bambooSplitHem'
  | 'dunhuangFlowHem'
  | 'inkPleatTrousers'
  | 'xiangyunshaSplitHem'
  | 'pipaColumnHem'
  | 'cigaretteTrousers';

/** 高定成衣 5 大品类筛选（严格区分「新中式现代剪裁」与「东方礼制高定」） */
export type CoutureCategory = 'coat' | 'gown' | 'ensemble' | 'neoChinese' | 'oriental';

/** 面料光学质感类型（用于自动生成专属渐变高光与织物暗纹图案） */
export type FabricFinishId =
  | 'gabardine'
  | 'cashmere'
  | 'houndstooth'
  | 'silkSatin'
  | 'matteSilk'
  | 'velvet'
  | 'organza'
  | 'tweed'
  | 'brocade'
  | 'xiangyunsha';

/** 高定面料色板（每套成衣配备 3 组可切换奢华配色） */
export interface GarmentColorway {
  id: string;
  label: LocalizedText;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  lining: string;
  ink: string;
}

/** 独立高定成衣配方（4 类裁片积木 + 面料质感 + 3 组奢华色板） */
export interface CoutureGarmentSpec {
  id: string;
  category: CoutureCategory;
  name: LocalizedText;
  atelierNote: LocalizedText;
  fabricLabel: LocalizedText;
  fabricFinish: FabricFinishId;
  seasonCode: string;
  bodiceBlock: BodiceBlockId;
  defaultSleeveBlock: SleeveBlockId;
  hemBlock: HemBlockId;
  accentSummary: LocalizedText;
  colorways: GarmentColorway[];
}

/** 独立手型素材库 ID（彻底解耦于手臂与身体，可按腕口锚点自由热插拔至任意姿势） */
export type TryOnHandAssetId =
  | 'relaxedNatural'
  | 'hipGraceful'
  | 'openEditorial'
  | 'softFist'
  | 'collarTouch'
  | 'hairSweep'
  | 'pocketTuck'
  | 'crossedWrap';

/** 试衣舞台检视模式 */
export type TryOnStageMode = 'editorial' | 'anchors' | 'exploded';

/** 渲染入参选项 */
export interface TryOnRenderOptions {
  stageMode?: TryOnStageMode;
  overrideSleeveBlock?: SleeveBlockId;
  /** 独立手型覆盖（'auto' 或未传时按姿势自动适配默认手型素材） */
  overrideLeftHand?: TryOnHandAssetId | 'auto';
  overrideRightHand?: TryOnHandAssetId | 'auto';
  clipPrefix?: string;
}
