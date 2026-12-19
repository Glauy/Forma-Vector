import { TRYON_HAIR_CATALOG, getTryOnHairMeta } from './hairStyles';
import type {
  EditorialTryOnModelSpec,
  LocalizedText,
  ModelProfileOverrides,
  TryOnHairId,
} from './types';

/** 标准化试衣肤色预设（支持灵活微调模特档案） */
export const MODEL_SKIN_PRESETS: Array<{ hex: string; label: LocalizedText }> = [
  { hex: '#F7E1D2', label: { zh: '冷白瓷肌', en: 'Cool Porcelain' } },
  { hex: '#F5DACA', label: { zh: '自然柔白', en: 'Soft Ivory' } },
  { hex: '#F2D2BC', label: { zh: '暖象牙肌', en: 'Warm Ivory' } },
  { hex: '#E1B796', label: { zh: '蜜糖小麦', en: 'Warm Honey' } },
];

/** 标准化试衣发型预设（完整涵盖 24 款底层 + 高定扩展发型） */
export const MODEL_HAIR_OPTIONS: Array<{
  id: TryOnHairId;
  label: LocalizedText;
}> = TRYON_HAIR_CATALOG.map((item) => ({
  id: item.id,
  label: item.label,
}));

/** 标准化试衣发色预设（8 款秀场与高定常用发色） */
export const MODEL_HAIR_COLOR_PRESETS: Array<{ hex: string; label: LocalizedText }> = [
  { hex: '#1F1D22', label: { zh: '墨黑', en: 'Jet Black' } },
  { hex: '#292228', label: { zh: '冷茶黑', en: 'Espresso Ink' } },
  { hex: '#432B21', label: { zh: '深焙咖', en: 'Dark Roast' } },
  { hex: '#82593B', label: { zh: '暖栗棕', en: 'Chestnut' } },
  { hex: '#A37648', label: { zh: '蜜糖亚麻', en: 'Honey Blonde' } },
  { hex: '#5D262B', label: { zh: '勃艮第酒红', en: 'Burgundy Wine' } },
  { hex: '#A8A29E', label: { zh: '秀场银灰', en: 'Runway Silver' } },
  { hex: '#DDD6CC', label: { zh: '铂金雾白', en: 'Platinum Mist' } },
];

/**
 * 4 位标准化时装试衣模特阵容（含完整 Model Profile 选角档案）
 */
export const EDITORIAL_MODELS: EditorialTryOnModelSpec[] = [
  {
    id: 'lin-qing',
    name: { zh: '林清', en: 'Lin Qing' },
    title: { zh: '东方清冷 · 秀场主模', en: 'Runway Lead · Sleek Oriental' },
    silhouette: 'feminine',
    headShapeId: 'diamond',
    eyesId: 'phoenix',
    browsId: 'willow',
    noseId: 'refined',
    mouthId: 'calm',
    hairId: 'sleekLong',
    shoeId: 'maryJanes',
    skinHex: '#F7E1D2',
    hairHex: '#1F1D22',
    irisHex: '#352B28',
    lipHex: '#B64C42',
    shoeHex: '#242022',
    profile: {
      heightCm: 178,
      measurements: { bust: 82, waist: 60, hip: 88 },
      bodyType: { zh: '清冷骨感 · 修长肩颈', en: 'Slender Frame · Long Neckline' },
      skinTone: { zh: '冷白瓷肌', en: 'Cool Porcelain' },
      hairStyle: { zh: '垂顺长直发', en: 'Sleek Long' },
      castingNote: {
        zh: '适合极简风衣、东方高定与高领建筑廓形',
        en: 'Ideal for tailored trenches, oriental couture & sleek silhouettes',
      },
    },
  },
  {
    id: 'su-wan',
    name: { zh: '苏婉', en: 'Su Wan' },
    title: { zh: '巴黎左岸 · 复古波波', en: 'Parisian · French Bob' },
    silhouette: 'feminine',
    headShapeId: 'oval',
    eyesId: 'lidded',
    browsId: 'natural',
    noseId: 'soft',
    mouthId: 'gentleSmile',
    hairId: 'layeredBob',
    shoeId: 'chelseaBoots',
    skinHex: '#F2D2BC',
    hairHex: '#432B21',
    irisHex: '#4D382B',
    lipHex: '#C25B4A',
    shoeHex: '#3D271E',
    profile: {
      heightCm: 176,
      measurements: { bust: 84, waist: 61, hip: 89 },
      bodyType: { zh: '柔和沙漏 · 精致圆肩', en: 'Soft Hourglass · Rounded Shoulders' },
      skinTone: { zh: '暖象牙肌', en: 'Warm Ivory' },
      hairStyle: { zh: '法式波波', en: 'French Bob' },
      castingNote: {
        zh: '适合粗花呢套装、伞裙与露肩法式礼服',
        en: 'Ideal for tweed ensembles, New Look skirts & Parisian gowns',
      },
    },
  },
  {
    id: 'claire-m',
    name: { zh: '克莱尔', en: 'Claire M.' },
    title: { zh: '米兰高定 · 摩登波浪', en: 'Milan Couture · French Waves' },
    silhouette: 'balanced',
    headShapeId: 'sculpted',
    eyesId: 'almond',
    browsId: 'sculpted',
    noseId: 'straight',
    mouthId: 'confidentSmirk',
    hairId: 'frenchWaves',
    shoeId: 'strappySandals',
    skinHex: '#E1B796',
    hairHex: '#82593B',
    irisHex: '#51695C',
    lipHex: '#9E3E3B',
    shoeHex: '#2C2624',
    profile: {
      heightCm: 180,
      measurements: { bust: 86, waist: 63, hip: 91 },
      bodyType: { zh: '挺阔平衡 · 立体大骨架', en: 'Balanced Frame · Sculpted Shoulders' },
      skinTone: { zh: '蜜糖小麦', en: 'Warm Honey' },
      hairStyle: { zh: '摩登大波浪', en: 'French Waves' },
      castingNote: {
        zh: '适合权力西装、羊绒大衣与重工晚装礼服',
        en: 'Ideal for power suiting, cashmere coats & statement eveningwear',
      },
    },
  },
  {
    id: 'he-ran',
    name: { zh: '何然', en: 'He Ran' },
    title: { zh: '新锐先锋 · 优雅低发髻', en: 'Avant-Garde · Low Chignon' },
    silhouette: 'feminine',
    headShapeId: 'heart',
    eyesId: 'serene',
    browsId: 'straight',
    noseId: 'sculpted',
    mouthId: 'warmGrin',
    hairId: 'lowChignon',
    shoeId: 'loafers',
    skinHex: '#F5DACA',
    hairHex: '#292228',
    irisHex: '#3B3442',
    lipHex: '#B8545B',
    shoeHex: '#332826',
    profile: {
      heightCm: 177,
      measurements: { bust: 83, waist: 60, hip: 88 },
      bodyType: { zh: '纤细利落 · 清晰锁骨线', en: 'Crisp Slender · Defined Clavicle' },
      skinTone: { zh: '自然柔白', en: 'Soft Ivory' },
      hairStyle: { zh: '优雅低发髻', en: 'Low Chignon' },
      castingNote: {
        zh: '盘发清晰呈现领型工艺，适合一字肩、立领与斗篷剪裁',
        en: 'Clean updo highlights necklines, structured collars & capes',
      },
    },
  },
];

export function getEditorialModel(id: string): EditorialTryOnModelSpec {
  return EDITORIAL_MODELS.find((m) => m.id === id) ?? EDITORIAL_MODELS[0];
}

/**
 * 将灵活定制的档案覆盖参数合并到基础模特上，实时同步 Profile 展示文案
 */
export function applyModelProfileOverrides(
  base: EditorialTryOnModelSpec,
  overrides?: ModelProfileOverrides
): EditorialTryOnModelSpec {
  if (!overrides) return base;
  const nextSilhouette = overrides.silhouette ?? base.silhouette;
  const nextHairId = overrides.hairId ?? base.hairId;
  const nextSkinHex = overrides.skinHex ?? base.skinHex;
  const nextHairHex = overrides.hairHex ?? base.hairHex;

  const matchedSkin = MODEL_SKIN_PRESETS.find((s) => s.hex === nextSkinHex);
  const matchedHair = getTryOnHairMeta(nextHairId);

  const nextBodyType =
    nextSilhouette === base.silhouette
      ? base.profile.bodyType
      : nextSilhouette === 'balanced'
        ? { zh: '挺阔平衡 · 立体肩线', en: 'Balanced Frame · Sculpted Shoulders' }
        : { zh: '纤细柔美 · 修长肩颈', en: 'Slender Frame · Graceful Neckline' };

  return {
    ...base,
    silhouette: nextSilhouette,
    hairId: nextHairId,
    skinHex: nextSkinHex,
    hairHex: nextHairHex,
    profile: {
      ...base.profile,
      bodyType: nextBodyType,
      skinTone: matchedSkin ? matchedSkin.label : base.profile.skinTone,
      hairStyle: matchedHair.label,
    },
  };
}
