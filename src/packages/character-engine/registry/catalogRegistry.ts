import type { LocalizedText } from '../../../types/i18n';
import {
  EYEWEAR_PARTS,
  HEADWEAR_PARTS,
  NECK_BAG_PARTS,
  PROP_PARTS,
} from '../renderers/editorial/accessoryParts';
import { POSE_PARTS, SILHOUETTE_PARTS } from '../renderers/editorial/anatomyParts';
import { HAIR_PARTS } from '../renderers/editorial/hairParts';
import {
  BROW_PARTS,
  CHEEK_PARTS,
  EMOTION_PARTS,
  EYE_PARTS,
  HEAD_SHAPE_PARTS,
  MOUTH_PARTS,
  NOSE_PARTS,
} from '../renderers/editorial/headParts';
import {
  BOTTOMS_PARTS,
  INNER_TOP_PARTS,
  OUTERWEAR_PARTS,
  SHOE_PARTS,
  SOCK_PARTS,
} from '../renderers/editorial/wardrobeParts';
import type { AnatomyGroupId, CategoryId, CategoryMeta, PartDefinition } from '../types';

export interface AnatomyGroupMeta {
  id: AnatomyGroupId;
  label: LocalizedText;
  categories: CategoryId[];
}

export const ANATOMY_GROUPS: AnatomyGroupMeta[] = [
  {
    id: 'body',
    label: { en: 'Body & Pose', zh: '体型与姿态' },
    categories: ['silhouette', 'pose'],
  },
  {
    id: 'head',
    label: { en: 'Head & Expression', zh: '头面与神情' },
    categories: ['emotion', 'headShape', 'hair', 'eyes', 'brows', 'nose', 'mouth', 'cheek'],
  },
  {
    id: 'clothing',
    label: { en: 'Wardrobe Layers', zh: '多层服饰鞋履' },
    categories: ['innerTop', 'outerwear', 'bottoms', 'socks', 'shoes'],
  },
  {
    id: 'accessories',
    label: { en: 'Accessories & Props', zh: '配饰与持物' },
    categories: ['eyewear', 'headwear', 'neckBag', 'prop'],
  },
];

const HEAD_THUMB = { minX: 98, minY: 26, width: 124, height: 124 };
const FACE_DETAIL_THUMB = { minX: 112, minY: 48, width: 96, height: 96 };
const UPPER_THUMB = { minX: 62, minY: 138, width: 196, height: 224 };
const LOWER_THUMB = { minX: 68, minY: 266, width: 184, height: 292 };
const FEET_THUMB = { minX: 92, minY: 500, width: 136, height: 152 };
const FULL_THUMB = { minX: 44, minY: 22, width: 232, height: 632 };

export const CATEGORY_MANIFEST: Record<CategoryId, CategoryMeta> = {
  silhouette: {
    id: 'silhouette',
    group: 'body',
    label: { en: 'Body Silhouette', zh: '体型轮廓' },
    camera: 'full',
    thumbViewBox: FULL_THUMB,
    colorSlots: [{ slot: 'skin', label: { en: 'Skin Tone', zh: '肤色' } }],
  },
  pose: {
    id: 'pose',
    group: 'body',
    label: { en: 'Standing Pose', zh: '站立姿态' },
    camera: 'full',
    thumbViewBox: FULL_THUMB,
    colorSlots: [],
  },
  emotion: {
    id: 'emotion',
    group: 'head',
    label: { en: 'Emotion Preset', zh: '神情组合' },
    camera: 'head',
    thumbViewBox: FACE_DETAIL_THUMB,
    colorSlots: [],
  },
  headShape: {
    id: 'headShape',
    group: 'head',
    label: { en: 'Head Contour', zh: '脸型轮廓' },
    camera: 'head',
    thumbViewBox: HEAD_THUMB,
    colorSlots: [{ slot: 'skin', label: { en: 'Skin Tone', zh: '肤色' } }],
  },
  hair: {
    id: 'hair',
    group: 'head',
    label: { en: 'Hairstyle', zh: '发型造型' },
    camera: 'head',
    thumbViewBox: { minX: 92, minY: 18, width: 136, height: 162 },
    colorSlots: [{ slot: 'hair', label: { en: 'Hair Color', zh: '发色' } }],
  },
  eyes: {
    id: 'eyes',
    group: 'head',
    label: { en: 'Eyes & Iris', zh: '眼型与瞳色' },
    camera: 'head',
    thumbViewBox: { minX: 120, minY: 56, width: 80, height: 68 },
    colorSlots: [{ slot: 'iris', label: { en: 'Iris Color', zh: '瞳色' } }],
  },
  brows: {
    id: 'brows',
    group: 'head',
    label: { en: 'Eyebrows', zh: '眉形' },
    camera: 'head',
    thumbViewBox: { minX: 120, minY: 54, width: 80, height: 64 },
    colorSlots: [{ slot: 'hair', label: { en: 'Brow / Hair', zh: '眉发色' } }],
  },
  nose: {
    id: 'nose',
    group: 'head',
    label: { en: 'Nose', zh: '鼻梁' },
    camera: 'head',
    thumbViewBox: { minX: 124, minY: 66, width: 72, height: 64 },
    colorSlots: [],
  },
  mouth: {
    id: 'mouth',
    group: 'head',
    label: { en: 'Mouth & Lips', zh: '唇形与唇色' },
    camera: 'head',
    thumbViewBox: { minX: 122, minY: 74, width: 76, height: 64 },
    colorSlots: [{ slot: 'lips', label: { en: 'Lip Tone', zh: '唇色' } }],
  },
  cheek: {
    id: 'cheek',
    group: 'head',
    label: { en: 'Face & Beard', zh: '面饰与胡须' },
    camera: 'head',
    thumbViewBox: FACE_DETAIL_THUMB,
    colorSlots: [{ slot: 'hair', label: { en: 'Beard / Hair', zh: '胡须发色' } }],
    allowNone: true,
  },
  innerTop: {
    id: 'innerTop',
    group: 'clothing',
    label: { en: 'Inner Top', zh: '内搭上装' },
    camera: 'upper',
    thumbViewBox: UPPER_THUMB,
    colorSlots: [
      { slot: 'topPrimary', label: { en: 'Primary Fabric', zh: '主面料色' } },
      { slot: 'topSecondary', label: { en: 'Trim / Stripe', zh: '领口条纹色' } },
    ],
  },
  outerwear: {
    id: 'outerwear',
    group: 'clothing',
    label: { en: 'Outerwear Layer', zh: '外套叠穿' },
    camera: 'body',
    thumbViewBox: { minX: 54, minY: 138, width: 212, height: 344 },
    colorSlots: [
      { slot: 'outerPrimary', label: { en: 'Coat Primary', zh: '外套主色' } },
      { slot: 'outerSecondary', label: { en: 'Lapel / Trim', zh: '翻领扣饰色' } },
    ],
    allowNone: true,
  },
  bottoms: {
    id: 'bottoms',
    group: 'clothing',
    label: { en: 'Bottoms', zh: '裤装与裙装' },
    camera: 'lower',
    thumbViewBox: LOWER_THUMB,
    colorSlots: [
      { slot: 'bottomsPrimary', label: { en: 'Main Fabric', zh: '下装主色' } },
      { slot: 'bottomsSecondary', label: { en: 'Belt / Stitch', zh: '腰带缝线色' } },
    ],
  },
  socks: {
    id: 'socks',
    group: 'clothing',
    label: { en: 'Socks', zh: '袜品' },
    camera: 'feet',
    thumbViewBox: FEET_THUMB,
    colorSlots: [{ slot: 'shoesSecondary', label: { en: 'Sock / Trim', zh: '袜品配色' } }],
    allowNone: true,
  },
  shoes: {
    id: 'shoes',
    group: 'clothing',
    label: { en: 'Footwear', zh: '鞋履' },
    camera: 'feet',
    thumbViewBox: FEET_THUMB,
    colorSlots: [
      { slot: 'shoesPrimary', label: { en: 'Upper Shoe', zh: '鞋面主色' } },
      { slot: 'shoesSecondary', label: { en: 'Sole / Laces', zh: '鞋底鞋带色' } },
    ],
  },
  eyewear: {
    id: 'eyewear',
    group: 'accessories',
    label: { en: 'Eyewear', zh: '眼镜' },
    camera: 'head',
    thumbViewBox: { minX: 112, minY: 50, width: 96, height: 78 },
    colorSlots: [
      { slot: 'accentPrimary', label: { en: 'Frame Color', zh: '镜框色' } },
      { slot: 'accentSecondary', label: { en: 'Metal Trim', zh: '细节金属色' } },
    ],
    allowNone: true,
  },
  headwear: {
    id: 'headwear',
    group: 'accessories',
    label: { en: 'Headwear', zh: '帽饰耳机' },
    camera: 'head',
    thumbViewBox: { minX: 90, minY: 16, width: 140, height: 120 },
    colorSlots: [
      { slot: 'accentPrimary', label: { en: 'Primary', zh: '帽身主色' } },
      { slot: 'accentSecondary', label: { en: 'Band / Accent', zh: '细节辅色' } },
    ],
    allowNone: true,
  },
  neckBag: {
    id: 'neckBag',
    group: 'accessories',
    label: { en: 'Bags & Neckwear', zh: '包袋与颈饰' },
    camera: 'body',
    thumbViewBox: { minX: 54, minY: 136, width: 212, height: 284 },
    colorSlots: [
      { slot: 'accentPrimary', label: { en: 'Bag / Scarf', zh: '包袋颈饰主色' } },
      { slot: 'accentSecondary', label: { en: 'Hardware', zh: '五金辅色' } },
    ],
    allowNone: true,
  },
  prop: {
    id: 'prop',
    group: 'accessories',
    label: { en: 'Handheld Prop', zh: '手持道具' },
    camera: 'body',
    thumbViewBox: { minX: 132, minY: 224, width: 144, height: 210 },
    colorSlots: [
      { slot: 'accentPrimary', label: { en: 'Prop Primary', zh: '道具主色' } },
      { slot: 'accentSecondary', label: { en: 'Prop Detail', zh: '道具细节色' } },
    ],
    allowNone: true,
  },
};

export const PARTS_BY_CATEGORY: Record<CategoryId, PartDefinition[]> = {
  silhouette: SILHOUETTE_PARTS,
  pose: POSE_PARTS,
  emotion: EMOTION_PARTS,
  headShape: HEAD_SHAPE_PARTS,
  hair: HAIR_PARTS,
  eyes: EYE_PARTS,
  brows: BROW_PARTS,
  nose: NOSE_PARTS,
  mouth: MOUTH_PARTS,
  cheek: CHEEK_PARTS,
  innerTop: INNER_TOP_PARTS,
  outerwear: OUTERWEAR_PARTS,
  bottoms: BOTTOMS_PARTS,
  socks: SOCK_PARTS,
  shoes: SHOE_PARTS,
  eyewear: EYEWEAR_PARTS,
  headwear: HEADWEAR_PARTS,
  neckBag: NECK_BAG_PARTS,
  prop: PROP_PARTS,
};

export function findPart(category: CategoryId, partId: string): PartDefinition | undefined {
  const list = PARTS_BY_CATEGORY[category];
  return list.find((p) => p.id === partId) ?? list[0];
}
