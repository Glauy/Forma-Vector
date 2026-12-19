import type { LocalizedText } from '../../../types/i18n';
import { getStylePoseDefinition, STYLE_POSE_CATALOGS } from './stylePoseLibrary';
import type {
  ArtEngineId,
  BodyPoseId,
  BodySilhouetteId,
  CategoryId,
  PartDefinition,
  RenderArchitectureId,
} from '../types';

export type { RenderArchitectureId };

/**
 * 底层角色驱动架构分类（Render Architecture Paradigm）：
 *
 * 不同美术风格在 2D SVG 矢量体系下的“姿势自由度 vs 服装版型精度”天然存在工程权衡，
 * 因此允许每套画风显式声明自身最合理的底层驱动机制，而非一刀切强绑同一套逻辑：
 *
 * 1. `layered-wardrobe`（高精服装版型驱动 / 设计师钦定穿搭架构）
 *    - 适用画风：精致时装插画（7.8H）、精致二次元立绘（6.5H）
 *    - 核心策略：收敛为 3 个由设计师按肩袖与衣摆剪裁标定的零穿模招牌站姿，并禁用自由扭关节，
 *      把矢量精度集中在脸部神态、光影层次与内外搭服装版型贴合上。
 *
 * 2. `skeletal-dynamic`（2D 骨骼动态驱动 / 风格动态造型 + 姿态实验室）
 *    - 适用画风：经典欧漫清线（6 造型）、现代扁平几何（5 造型）、都市漫志清线（5 造型）
 *    - 核心策略：线条概括度高、关节路径可随骨骼锚点重算，并开放独立的「姿态实验室」。
 *
 * 3. `pose-template-illustration`（Open Peeps 整身姿势模板引擎）
 *    - 适用画风：黑白手绘墨线（5.8H，7 套整身模板姿态）
 *    - 核心策略：对 7 种预设姿势逐一固化专属全身动态轮廓、交叠抱臂/插兜袖口与双遍融合肩袖，
 *      并在接入独立的「姿态实验室（参考图/滑块）」时平稳切换至动态肩袖融合骨骼驱动。
 */

/** 商业时装插画（7.8H）设计师钦定的 4 套商业秀场与画报招牌站姿 */
export const EDITORIAL_FASHION_POSES: readonly BodyPoseId[] =
  STYLE_POSE_CATALOGS['editorial-fashion'].roster;

/** 二次元立绘（6.5H）设计师钦定的 4 套轻盈立绘与偶像感招牌站姿 */
export const ANIME_CEL_POSES: readonly BodyPoseId[] = STYLE_POSE_CATALOGS['anime-cel'].roster;

/** 兼容保留：高精服装版型画风核心站姿子集别名 */
export const LAYERED_WARDROBE_SIGNATURE_POSES: readonly BodyPoseId[] = EDITORIAL_FASHION_POSES;

/** 黑白手绘墨线（Open Peeps 思路）专属 7 套整身插画模板站姿 */
export const INK_COMIC_TEMPLATE_POSES: readonly BodyPoseId[] =
  STYLE_POSE_CATALOGS['ink-comic'].roster;

/** 经典欧漫清线（6.3H）专属 5 套故事感清线动态造型 */
export const LIGNE_CLAIRE_CANONICAL_POSES: readonly BodyPoseId[] =
  STYLE_POSE_CATALOGS['ligne-claire'].roster;

/** 现代扁平几何（8.0H）专属 5 套雕塑负空间造型 */
export const FLAT_MODERN_CANONICAL_POSES: readonly BodyPoseId[] =
  STYLE_POSE_CATALOGS['flat-modern'].roster;

/** 都市漫志清线（5.6H）专属 5 套东京街拍松弛造型 */
export const CITYPOP_EDITORIAL_CANONICAL_POSES: readonly BodyPoseId[] =
  STYLE_POSE_CATALOGS['citypop-editorial'].roster;

/** 兼容保留：图形动态画风默认代表造型别名 */
export const GRAPHIC_DYNAMIC_CANONICAL_POSES: readonly BodyPoseId[] =
  CITYPOP_EDITORIAL_CANONICAL_POSES;

/** 强动态骨骼插画全集引用（供后端与全量遍历脚本兼容） */
export const SKELETAL_DYNAMIC_ALL_POSES: readonly BodyPoseId[] = [
  'atEase',
  'symmetricalStand',
  'handOnHip',
  'handInPocket',
  'crossedArms',
  'stride',
  'presentProp',
  'hairTouchHip',
  'neckTouchThigh',
  'hairTouchKick',
] as const;

/** 无袖外套 / 马甲比甲 ID 单一真源（用于精准区分开襟马甲与有袖外套，彻底杜绝内搭袖管穿帮） */
export const SLEEVELESS_OUTERWEAR_IDS: ReadonlySet<string> = new Set([
  'none',
  'chineseBijiVest',
  'mingBijiaLong',
]);

/** 判断指定外套 ID 是否为穿袖外套（若为 true，则内搭袖片应收纳于外衣内部不可刺出） */
export function hasSleevedOuterwear(outerwearId: string): boolean {
  return outerwearId !== 'none' && !SLEEVELESS_OUTERWEAR_IDS.has(outerwearId);
}

/** 无袖内搭 ID 单一真源（仅背心/琵琶袖无袖内搭允许裸肩外露） */
export const SLEEVELESS_INNER_TOP_IDS: ReadonlySet<string> = new Set([
  'none',
  'knitTank',
  'pipaVestTop',
]);

/** 短袖内搭 ID 单一真源（短袖止于上臂中段，永不跨越腰胯前平面） */
export const SHORT_SLEEVE_INNER_TOP_IDS: ReadonlySet<string> = new Set([
  'crewTee',
  'poloKnit',
  'qipaoStandTop',
]);

/** 判断指定内搭是否为短袖版型 */
export function isShortSleeveInnerTop(innerTopId: string): boolean {
  return SHORT_SLEEVE_INNER_TOP_IDS.has(innerTopId);
}

/** 判断指定外套 ID 是否为无袖马甲/比甲（需要精确收敛肩宽贴合锁骨肩带，留出外袖笼） */
export function isSleevelessVestOuterwear(outerwearId: string): boolean {
  return outerwearId === 'chineseBijiVest' || outerwearId === 'mingBijiaLong';
}

/**
 * 物理遮挡不变量：短袖内搭叠穿无袖比甲/马甲时，短袖始终位于比甲前片之后（innerTop 层）。
 * 原因：短袖止于上臂 56% 处，绝不会跨越腰胯前景；将其错误置入前景袖层只会导致
 * “短袖浮在马甲肩带正上方”的纸娃娃剪贴瑕疵。
 */
export function shouldKeepInnerSleeveBehindVest(
  innerTopId: string,
  outerwearId: string
): boolean {
  return isShortSleeveInnerTop(innerTopId) && isSleevelessVestOuterwear(outerwearId);
}

/**
 * 判断手臂肩部是否被任意有袖上衣或有袖外套覆盖。
 * 当为 true 时，前景裸臂素体（arm*Front）必须向袖管内部回退起点，杜绝肩部裸肤刺破衣袖或无袖比甲肩带。
 */
export function hasSleevedGarmentOnArm(innerTopId: string, outerwearId: string): boolean {
  return !SLEEVELESS_INNER_TOP_IDS.has(innerTopId) || hasSleevedOuterwear(outerwearId);
}

export interface RenderArchitectureMeta {
  id: RenderArchitectureId;
  /** 简短架构徽标（用于顶部/面板展示底层驱动边界） */
  badge: LocalizedText;
  /** 专业架构名称 */
  label: LocalizedText;
  /** 面向用户与设计师的清晰边界说明 */
  description: LocalizedText;
  /** 姿势面板顶部引导文案 */
  posePanelHint: LocalizedText;
}

/**
 * 三种底层驱动架构的规范元信息注册表。
 */
export const RENDER_ARCHITECTURE_META: Record<RenderArchitectureId, RenderArchitectureMeta> = {
  'layered-wardrobe': {
    id: 'layered-wardrobe',
    badge: {
      zh: '设计师钦定 · 4 招牌站姿',
      en: 'Curated Wardrobe · 4 Poses',
    },
    label: {
      zh: '高精服装版型驱动',
      en: 'Curated Tailoring Architecture',
    },
    description: {
      zh: '只开放由本画风设计师按肩袖与衣摆剪裁打磨的 4 个专属招牌姿态，把精度集中于面部神态与服装零穿模贴合。',
      en: 'Scoped to 4 style-specific designer poses calibrated for zero-clipping garment draping and facial expression.',
    },
    posePanelHint: {
      zh: '高精穿搭版型模式：设计师已为本画风独立定制 4 套招牌姿态，所有内搭、马甲与外套均针对该组肩腰锚点精确拟合。',
      en: 'Curated Tailoring mode: 4 style-native signature poses calibrated so collars, sleeves, and vests drape cleanly without clipping.',
    },
  },
  'skeletal-dynamic': {
    id: 'skeletal-dynamic',
    badge: {
      zh: '动态造型 + 姿态实验',
      en: 'Dynamic Poses + Rig Lab',
    },
    label: {
      zh: '2D 骨骼动态驱动',
      en: '2D Skeletal Dynamic Architecture',
    },
    description: {
      zh: '基于风格专属动态造型库渲染，并额外提供独立的「姿态实验室（参考图提取/关节微调）」用于探索姿势。',
      en: 'Driven by style-native dynamic poses, with an optional Pose Lab for experimental joint & reference tuning.',
    },
    posePanelHint: {
      zh: '风格专属动态造型库：主面板展示设计师为本画风设定的代表姿态；如需探索更多动作，可切换至独立的「姿态实验室」。',
      en: 'Style-native pose presets tailored for clean silhouette readability, plus an isolated Pose Lab tab for joint experiments.',
    },
  },
  'pose-template-illustration': {
    id: 'pose-template-illustration',
    badge: {
      zh: '整身母版 · 7 招牌姿态',
      en: 'Illustration Templates · 7 Poses',
    },
    label: {
      zh: 'Open Peeps 整身姿势模板驱动',
      en: 'Pose-Bound Illustration Templates',
    },
    description: {
      zh: '7 种预设姿态均由设计师逐一绘制整身轮廓、抱臂/插兜袖型模板，兼顾手绘一体感与换装组合。',
      en: 'Each of the 7 preset poses renders from dedicated whole-body illustration templates for cohesive ink linework.',
    },
    posePanelHint: {
      zh: '整身插画模板模式：预设 7 种姿态各自对应独立整身轮廓与手部模板；也可进入「姿态实验室」进行参考图实验。',
      en: 'Whole-body Template mode: 7 curated comic poses with dedicated arm/torso templates, plus optional Pose Lab.',
    },
  },
};

/**
 * 单套画风的能力边界契约（Engine Capability Contract）。
 * 统一约束姿势白名单、默认安全姿势、是否开放自由骨骼实验室与底层驱动范式。
 */
export interface EngineCapabilityContract {
  engineId: ArtEngineId;
  architecture: RenderArchitectureId;
  supportedPoses: readonly BodyPoseId[];
  defaultPose: BodyPoseId;
  /** 是否允许启用「参考提取与关节微调（Pose Rig Lab）」。高精穿搭换装画风默认关闭，以免纸娃娃硬拉破图。 */
  supportsCustomPoseRig: boolean;
}

/**
 * 6 套独立画风的底层驱动机制与姿势能力边界映射表。
 * - 时装插画 / 二次元立绘：高精穿搭版型模式（各自独立 4 套招牌站姿，关闭自由扭关节防穿帮）
 * - 手绘墨线：Open Peeps 整身模板驱动（7 套整身手绘母版姿态 + 可选姿态实验室）
 * - 经典欧漫 / 扁平几何 / 都市漫志：各自独立的 5 套风格专属动态造型 + 可选姿态实验室
 */
export const ENGINE_CAPABILITY_CONTRACTS: Record<ArtEngineId, EngineCapabilityContract> = {
  'editorial-fashion': {
    engineId: 'editorial-fashion',
    architecture: 'layered-wardrobe',
    supportedPoses: EDITORIAL_FASHION_POSES,
    defaultPose: STYLE_POSE_CATALOGS['editorial-fashion'].defaultPose,
    supportsCustomPoseRig: false,
  },
  'anime-cel': {
    engineId: 'anime-cel',
    architecture: 'layered-wardrobe',
    supportedPoses: ANIME_CEL_POSES,
    defaultPose: STYLE_POSE_CATALOGS['anime-cel'].defaultPose,
    supportsCustomPoseRig: false,
  },
  'ink-comic': {
    engineId: 'ink-comic',
    architecture: 'pose-template-illustration',
    supportedPoses: INK_COMIC_TEMPLATE_POSES,
    defaultPose: STYLE_POSE_CATALOGS['ink-comic'].defaultPose,
    supportsCustomPoseRig: true,
  },
  'ligne-claire': {
    engineId: 'ligne-claire',
    architecture: 'skeletal-dynamic',
    supportedPoses: LIGNE_CLAIRE_CANONICAL_POSES,
    defaultPose: STYLE_POSE_CATALOGS['ligne-claire'].defaultPose,
    supportsCustomPoseRig: true,
  },
  'flat-modern': {
    engineId: 'flat-modern',
    architecture: 'skeletal-dynamic',
    supportedPoses: FLAT_MODERN_CANONICAL_POSES,
    defaultPose: STYLE_POSE_CATALOGS['flat-modern'].defaultPose,
    supportsCustomPoseRig: true,
  },
  'citypop-editorial': {
    engineId: 'citypop-editorial',
    architecture: 'skeletal-dynamic',
    supportedPoses: CITYPOP_EDITORIAL_CANONICAL_POSES,
    defaultPose: STYLE_POSE_CATALOGS['citypop-editorial'].defaultPose,
    supportsCustomPoseRig: true,
  },
};

/** 获取指定驱动架构的展示元信息 */
export function getRenderArchitectureMeta(
  architecture: RenderArchitectureId
): RenderArchitectureMeta {
  return RENDER_ARCHITECTURE_META[architecture];
}

/** 获取指定画风的完整能力边界契约 */
export function getEngineCapabilityContract(engineId: ArtEngineId): EngineCapabilityContract {
  return ENGINE_CAPABILITY_CONTRACTS[engineId];
}

/** 判断某个姿势是否属于指定画风的能力边界 */
export function isPoseSupportedForEngine(engineId: ArtEngineId, pose: BodyPoseId): boolean {
  return ENGINE_CAPABILITY_CONTRACTS[engineId].supportedPoses.includes(pose);
}

/**
 * 姿势安全兜底收敛函数：
 * 当历史存档、跨画风切换或外部参数携带了当前画风不支持的姿势时，
 * 自动按语义相似度平滑映射至目标画风的专属代表姿态。
 */
export function resolveSafePoseForEngine(
  engineId: ArtEngineId,
  pose: BodyPoseId,
  hasProp = false
): BodyPoseId {
  const contract = ENGINE_CAPABILITY_CONTRACTS[engineId];
  if (contract.supportedPoses.includes(pose)) {
    return pose;
  }
  if (hasProp && contract.supportedPoses.includes('presentProp')) {
    return 'presentProp';
  }
  const semanticFallbacks: Partial<Record<BodyPoseId, readonly BodyPoseId[]>> = {
    handOnHip: ['hairTouchHip', 'handInPocket'],
    hairTouchHip: ['handOnHip', 'neckTouchThigh', 'hairTouchKick'],
    neckTouchThigh: ['hairTouchHip', 'hairTouchKick', 'handOnHip'],
    hairTouchKick: ['hairTouchHip', 'neckTouchThigh', 'stride'],
    handInPocket: ['handOnHip', 'hairTouchHip'],
    crossedArms: ['handInPocket', 'handOnHip'],
    stride: ['presentProp', 'hairTouchKick'],
    symmetricalStand: ['atEase'],
    atEase: ['symmetricalStand'],
  };
  const candidates = semanticFallbacks[pose];
  if (candidates) {
    for (const candidate of candidates) {
      if (contract.supportedPoses.includes(candidate)) {
        return candidate;
      }
    }
  }
  return contract.defaultPose;
}

/** 判断指定部位是否兼容目标画风与当前站姿（声明式元数据校验） */
export function isPartAllowedForPose(part: PartDefinition, poseId: BodyPoseId): boolean {
  if (part.isNone || !part.supportedPoses || part.supportedPoses.length === 0) {
    return true;
  }
  return part.supportedPoses.includes(poseId);
}

/**
 * 统一校验某类目下的部位是否允许在指定画风中呈现/随机：
 * - 优先校验声明式 `supportedEngines`；
 * - 对于 `pose` 类目：严格按该画风的 `supportedPoses` 能力边界过滤。
 */
export function isCategoryPartAllowedByCapability(
  category: CategoryId,
  part: PartDefinition,
  engineId: ArtEngineId
): boolean {
  if (part.supportedEngines && part.supportedEngines.length > 0) {
    if (!part.supportedEngines.includes(engineId)) {
      return false;
    }
  }
  if (category === 'pose') {
    return isPoseSupportedForEngine(engineId, part.id as BodyPoseId);
  }
  return true;
}

/* =========================================================================
 * 角色形象语义一致性约束（Gender / Presentation Coherence Rules）：
 * 防止「胡须」被错误归入通用面饰池后随机或残留到女性体型、女性发型与裙装角色脸上。
 * ========================================================================= */

/** 面饰类目中属于胡须的部位 ID 集合 */
export const FACIAL_HAIR_PART_IDS: ReadonlySet<string> = new Set([
  'subtleMustache',
  'neatGoatee',
  'fullTrimBeard',
]);

/** 明确指向女性角色形象的发型 ID 集合 */
const FEMININE_HAIR_IDS: ReadonlySet<string> = new Set([
  'layeredBob',
  'sleekLong',
  'frenchWaves',
  'highPonytail',
  'lowChignon',
  'bluntBangs',
  'jadeHairpinBun',
  'teaLengthPart',
  'twinBraids',
]);

/** 明确指向女性角色形象的下装（裙装/马面裙/旗袍裙）ID 集合 */
const FEMININE_BOTTOMS_IDS: ReadonlySet<string> = new Set([
  'pleatedMidi',
  'pencilSkirt',
  'mamianSkirt',
  'qiPaoSlitSkirt',
  'mingMamianLong',
]);

/** 明确指向女性角色形象的内搭（旗袍/琵琶襟/明制女袄/蕾丝衬衣）ID 集合 */
const FEMININE_INNER_TOP_IDS: ReadonlySet<string> = new Set([
  'qipaoStandTop',
  'pipaVestTop',
  'mingAoShirt',
  'victorianLaceBlouse',
]);

/** 明确指向女性角色形象的外套（明制披风/长比甲/宋制褙子）ID 集合 */
const FEMININE_OUTERWEAR_IDS: ReadonlySet<string> = new Set([
  'mingPifeng',
  'mingBijiaLong',
  'songBeizi',
]);

/** 明确指向女性角色形象的头饰（玉簪/步摇/明制发冠）ID 集合 */
const FEMININE_HEADWEAR_IDS: ReadonlySet<string> = new Set([
  'jadeHairpin',
  'tasselHairpin',
  'mingHairCrown',
]);

/** 明确指向女性角色形象的鞋履（玛丽珍/绣花鞋/绑带平底/翘头履）ID 集合 */
const FEMININE_SHOES_IDS: ReadonlySet<string> = new Set([
  'strappyFlats',
  'embroideredFlats',
  'buckleMaryJanes',
  'qiaoTouShoes',
]);

/** 判断指定面饰 ID 是否为胡须部件 */
export function isFacialHairPart(partId: string): boolean {
  return FACIAL_HAIR_PART_IDS.has(partId);
}

/**
 * 校验当前角色的体型、发型与服装组合是否允许佩戴胡须：
 * - 女性纤雅体型（`feminine`）一律禁止胡须；
 * - 佩戴明确女性发型、裙装、旗袍/明制女装、发簪或女鞋的角色一律禁止胡须；
 * - 标准中性（`balanced`）与宽肩挺拔（`athletic`）体型且搭配男装/中性发型时正常允许。
 */
export function isFacialHairAllowedForParts(parts: {
  silhouette: string;
  hair: string;
  innerTop: string;
  outerwear: string;
  bottoms: string;
  headwear: string;
  shoes: string;
}): boolean {
  if (parts.silhouette === 'feminine') return false;
  if (FEMININE_HAIR_IDS.has(parts.hair)) return false;
  if (FEMININE_BOTTOMS_IDS.has(parts.bottoms)) return false;
  if (FEMININE_INNER_TOP_IDS.has(parts.innerTop)) return false;
  if (FEMININE_OUTERWEAR_IDS.has(parts.outerwear)) return false;
  if (FEMININE_HEADWEAR_IDS.has(parts.headwear)) return false;
  if (FEMININE_SHOES_IDS.has(parts.shoes)) return false;
  return true;
}

/* =========================================================================
 * 各画风专属骨骼形态与体型原型表（Style-Native Body Archetype Registry）：
 * 打破“所有画风共用同一套细长纸娃娃骨骼”的违和感，每套画风独立定义自身的头身比、
 * 躯干轮廓与 3 种本土化体型原型名称（如：墨线圆润丰盈、扁平梨形几何、漫志落肩宽版等）。
 * ========================================================================= */

export interface StyleSilhouetteArchetype {
  id: BodySilhouetteId;
  /** 该画风下此体型的专属中文/英文名称 */
  label: LocalizedText;
  /** 简短骨相特征标签（用于体型卡片副标题） */
  tag: LocalizedText;
}

export interface StyleBodyGrammarMeta {
  /** 该画风的整体骨相比例定位 */
  proportionLabel: LocalizedText;
  /** 体型面板顶部向设计师/用户解释当前画风原生骨相的提示文案 */
  panelHint: LocalizedText;
  archetypes: Record<BodySilhouetteId, StyleSilhouetteArchetype>;
}

export const STYLE_BODY_GRAMMARS: Record<ArtEngineId, StyleBodyGrammarMeta> = {
  'editorial-fashion': {
    proportionLabel: {
      zh: '7.8H 商业时装高挑骨相',
      en: '7.8H Tall Runway Croquis',
    },
    panelHint: {
      zh: '高腰线与修长下肢比例，专为商业时装画册、新中式大袖与明制长摆裁剪优化。',
      en: 'High waist and elongated runway legs tailored for fashion draping and flowing silhouettes.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '秀场纤腰', en: 'Runway Hourglass' },
        tag: { zh: '7.8H 收腰修长', en: '7.8H Sculpted' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '时装标准', en: 'Editorial Tall' },
        tag: { zh: '7.8H 高挑匀称', en: '7.8H Tall' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '宽肩男模', en: 'Runway V-Taper' },
        tag: { zh: '7.9H 挺拔倒三角', en: '7.9H Broad-V' },
      },
    },
  },
  'anime-cel': {
    proportionLabel: {
      zh: '6.5H 二次元立绘骨相',
      en: '6.5H Anime Standee Frame',
    },
    panelHint: {
      zh: '窄肩纤踝与轻盈重心，涵盖娇俏少女、清瘦少年到修长青年三档真实日系立绘身高差。',
      en: 'Delicate shoulders and slender ankles spanning petite girl, lean shounen, and tall ikemen heights.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '娇俏少女', en: 'Petite Anime' },
        tag: { zh: '6.4H 窄肩娇小', en: '6.4H Petite' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '清瘦少年', en: 'Lean Shounen' },
        tag: { zh: '6.6H 轻盈修长', en: '6.6H Lean' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '修长青年', en: 'Tall Ikemen' },
        tag: { zh: '6.8H 宽肩挺拔', en: '6.8H Tall' },
      },
    },
  },
  'ink-comic': {
    proportionLabel: {
      zh: '5.8H 手绘墨线多元群像骨相',
      en: '5.8H Diverse Hand-Inked Cast',
    },
    panelHint: {
      zh: '还原独立手绘漫画的紧凑头身与真实多元身材：从圆润丰盈、紧凑日常到厚实壮硕。',
      en: 'Compact grounded indie-comic proportions embracing curvy pear, everyday compact, and stocky builds.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '圆润丰盈', en: 'Curvy Pear' },
        tag: { zh: '5.7H 丰盈梨形', en: '5.7H Curvy' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '紧凑日常', en: 'Compact Everyday' },
        tag: { zh: '5.8H 敦实亲和', en: '5.8H Grounded' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '厚实壮硕', en: 'Stocky Broad' },
        tag: { zh: '5.9H 宽厚结实', en: '5.9H Stocky' },
      },
    },
  },
  'ligne-claire': {
    proportionLabel: {
      zh: '6.3H 经典欧漫绘本骨相',
      en: '6.3H Classic Franco-Belgian Frame',
    },
    panelHint: {
      zh: '致敬法比清线冒险漫画的稳健中段身高：挺括直立躯干，涵盖轻盈绘本与魁梧船长体格。',
      en: 'Grounded European storybook proportions from lithe adventurer to broad-chested captain.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '轻盈绘本', en: 'Lithe Storybook' },
        tag: { zh: '6.2H 匀称端正', en: '6.2H Lithe' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '稳健冒险', en: 'Classic Adventurer' },
        tag: { zh: '6.3H 经典清线', en: '6.3H Classic' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '魁梧船长', en: 'Broad Captain' },
        tag: { zh: '6.4H 厚实胸肩', en: '6.4H Burly' },
      },
    },
  },
  'flat-modern': {
    proportionLabel: {
      zh: '8.0H 小头雕塑几何骨相',
      en: '8.0H Small-Head Geometric Frame',
    },
    panelHint: {
      zh: '标志性小头配大色块雕塑躯干：夸大梨形廓形、梯形外套块面与修长收尖几何长腿形成强烈设计反差。',
      en: 'Signature small stylized head contrasted with bold pear/trapezoid graphic torso blocks and sweeping tapered legs.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '梨形几何', en: 'Sculptural Pear' },
        tag: { zh: '8.0H 宽摆梨形', en: '8.0H Bold Pear' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '梯形现代', en: 'Geometric Taper' },
        tag: { zh: '8.0H 大色块廓形', en: '8.0H Graphic' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '倒三角宽肩', en: 'Bold Inverted-V' },
        tag: { zh: '8.1H 夸张宽肩', en: '8.1H Heroic-V' },
      },
    },
  },
  'citypop-editorial': {
    proportionLabel: {
      zh: '5.6H 都市漫志落肩宽廓骨相',
      en: '5.6H Oversized Streetwear Frame',
    },
    panelHint: {
      zh: '东京独立杂志标志性的低重心宽松骨架：饱满头部、宽阔落肩箱型躯干与紧凑扎实短腿比例。',
      en: 'Low-center-of-gravity Tokyo magazine proportions: expressive head, boxy dropped shoulders, and sturdy grounded legs.',
    },
    archetypes: {
      feminine: {
        id: 'feminine',
        label: { zh: '松弛微廓', en: 'Relaxed Oversized' },
        tag: { zh: '5.5H 软肩微宽', en: '5.5H Cozy' },
      },
      balanced: {
        id: 'balanced',
        label: { zh: '落肩宽版', en: 'Boxy Streetwear' },
        tag: { zh: '5.6H 街头箱型', en: '5.6H Boxy' },
      },
      athletic: {
        id: 'athletic',
        label: { zh: '敦实宽厚', en: 'Chunky Vintage' },
        tag: { zh: '5.7H 饱满宽肩', en: '5.7H Chunky' },
      },
    },
  },
};

/** 获取指定画风的原生骨骼形态元信息 */
export function getStyleBodyGrammar(engineId: ArtEngineId): StyleBodyGrammarMeta {
  return STYLE_BODY_GRAMMARS[engineId];
}

/** 获取指定画风下某个体型槽位的专属名称与特征标签 */
export function getSilhouetteArchetypeForEngine(
  engineId: ArtEngineId,
  silhouetteId: BodySilhouetteId | string
): StyleSilhouetteArchetype {
  const grammar = STYLE_BODY_GRAMMARS[engineId];
  if (silhouetteId === 'feminine' || silhouetteId === 'balanced' || silhouetteId === 'athletic') {
    return grammar.archetypes[silhouetteId];
  }
  return grammar.archetypes.balanced;
}

/* =========================================================================
 * 分画风原生站姿命名与体态说明（Style-Native Model Stance Archetypes）：
 * 统一从 `stylePoseLibrary.ts` 单一真源读取 6 套画风各自的专属姿态命名与视觉特征标签，
 * 让用户在切换画风与姿态面板时清晰看到每套画风设计师独立打造的造型语言。
 * ========================================================================= */

export interface StylePoseArchetype {
  id: BodyPoseId;
  label: LocalizedText;
  tag: LocalizedText;
}

/** 获取指定画风下某个站姿的专属名称与特征标签（未特化时返回 null 回退默认名称） */
export function getPoseArchetypeForEngine(
  engineId: ArtEngineId,
  poseId: BodyPoseId | string
): StylePoseArchetype | null {
  const def = getStylePoseDefinition(engineId, poseId);
  if (!def) return null;
  return {
    id: def.id,
    label: def.label,
    tag: def.tag,
  };
}



