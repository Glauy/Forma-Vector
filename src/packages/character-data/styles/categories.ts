import type { ConcreteStyleId, StyleCategoryId, StyleCategoryMeta } from '../types';

/**
 * 一级穿搭风格大类注册表（Style Category Taxonomy）：
 *
 * 严格区分三个正交维度：
 * 1. 视觉画风体系 (`ArtEngineId`) —— 决定头身骨骼比例、线稿粗细与上色语言（时装插画/二次元/墨线/欧漫/扁平/漫志）
 * 2. 一级题材大类 -> 二级穿搭风格 (`StyleCategoryId` -> `ConcreteStyleId`) —— 决定服饰形制与主题配色
 * 3. 人物地域基因 (`RegionGroupId` -> `RegionId`) —— 决定面孔骨相、肤色、发色与瞳色
 */
export const STYLE_CATEGORIES: readonly StyleCategoryMeta[] = [
  {
    id: 'eastern-heritage',
    label: { zh: '东方国风', en: 'Eastern Heritage' },
    shortLabel: { zh: '国风', en: 'Eastern' },
    description: {
      zh: '立领盘扣、现代马面与明制汉服长袄披风等东方传统与当代美学穿搭',
      en: 'Contemporary New-Chinese silhouettes and classical Ming dynasty Hanfu robes',
    },
    styleIds: ['new-chinese', 'ming-hanfu'],
  },
  {
    id: 'modern-urban',
    label: { zh: '现代都市', en: 'Modern Urban' },
    shortLabel: { zh: '都市', en: 'Urban' },
    description: {
      zh: '剪裁风衣西装通勤与防风工装街头机能等当代城市穿搭主题',
      en: 'Architectural tailored commutewear and functional urban streetwear',
    },
    styleIds: ['urban-commute', 'street-tech'],
  },
  {
    id: 'vintage-campus',
    label: { zh: '复古学院', en: 'Vintage & Campus' },
    shortLabel: { zh: '学院', en: 'Campus' },
    description: {
      zh: '欧式毛呢背带复古格调与日韩针织百褶极简学院日常',
      en: 'European tweed vintage styling and Tokyo/Seoul minimalist knitwear',
    },
    styleIds: ['euro-vintage', 'campus-minimal'],
  },
];

export const STYLE_CATEGORY_MAP: Record<StyleCategoryId, StyleCategoryMeta> = STYLE_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<StyleCategoryId, StyleCategoryMeta>
);

export function getStyleCategoryMeta(categoryId: StyleCategoryId): StyleCategoryMeta {
  return STYLE_CATEGORY_MAP[categoryId];
}

export function getCategoryIdForStyle(styleId: ConcreteStyleId): StyleCategoryId {
  const found = STYLE_CATEGORIES.find((cat) => cat.styleIds.includes(styleId));
  return found ? found.id : 'modern-urban';
}
