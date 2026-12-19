import {
  ANIME_CEL_PRESETS,
  CITYPOP_EDITORIAL_PRESETS,
  FLAT_MODERN_PRESETS,
  INK_COMIC_PRESETS,
  LIGNE_CLAIRE_PRESETS,
} from '../../character-data';
import {
  ENGINE_CAPABILITY_CONTRACTS,
  getEngineCapabilityContract,
  getRenderArchitectureMeta,
  hasSleevedOuterwear,
  isCategoryPartAllowedByCapability,
  isPartAllowedForPose,
  isPoseSupportedForEngine,
  isSleevelessVestOuterwear,
  resolveSafePoseForEngine,
} from '../core/capabilities';
import type { BaseModelSpec } from '../core/types';
import type {
  ArtEngineDescriptor,
  ArtEngineId,
  CategoryId,
  FigureCharacter,
  PartDefinition,
  StyleId,
} from '../types';

export const DEFAULT_ART_ENGINE: ArtEngineId = 'editorial-fashion';

/**
 * 角色画风体系注册表（Single Source of Truth）：
 * 所有 UI 徽标（如 7.8H / 6.5H / 5.8H / 6.3H / 8.0H / 5.6H）、头身比、底层驱动范式、
 * 合法姿势白名单与允许搭配的穿搭主题均由此单一真源统一派生。
 */
export const BASE_MODEL_SPECS: BaseModelSpec[] = [
  {
    id: 'editorial-fashion',
    label: {
      zh: '精致时装插画',
      en: 'Editorial Fashion',
    },
    shortLabel: {
      zh: '时装插画',
      en: 'Fashion',
    },
    tagline: {
      zh: '7.8头身半写实商业时装高挑素体 · 秀场纤腰/时装标准/宽肩男模骨相，3个零穿模招牌站姿',
      en: '7.8-head tall runway fashion croquis · 3 designer-calibrated zero-clipping poses with full cultural wardrobe',
    },
    proportionsBadge: {
      zh: '7.8H 时装标尺',
      en: '7.8H Fashion',
    },
    headRatio: 7.8,
    lineGrammar: 'tapered-ink',
    rigView: 'frontal-contrapposto',
    defaultBackdrop: '#F3F0E8',
    accentSwatch: '#C84B31',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['editorial-fashion'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['editorial-fashion'].supportedPoses,
    supportsRegionSelector: true,
    supportedStyles: [
      'all',
      'new-chinese',
      'ming-hanfu',
      'urban-commute',
      'street-tech',
      'euro-vintage',
      'campus-minimal',
    ],
    nativeColorMode: 'regional',
  },
  {
    id: 'anime-cel',
    label: {
      zh: '精致二次元立绘',
      en: 'Anime Cel-Illustration',
    },
    shortLabel: {
      zh: '二次元',
      en: 'Anime',
    },
    tagline: {
      zh: '6.5头身赛璐璐二次元纤细素体 · 娇俏少女/清瘦少年/修长青年，3个零穿模立绘招牌站姿',
      en: '6.5-head slender anime standee · 3 designer-calibrated立绘 poses with jewel eyes & cel shading',
    },
    proportionsBadge: {
      zh: '6.5H 二次元',
      en: '6.5H Anime',
    },
    headRatio: 6.5,
    lineGrammar: 'anime-cel-colored-ink',
    rigView: 'frontal-anime-slender',
    defaultBackdrop: '#F3F4FA',
    accentSwatch: '#5865F2',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['anime-cel'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['anime-cel'].supportedPoses,
    supportsRegionSelector: false,
    supportedStyles: ['all', 'street-tech', 'campus-minimal', 'urban-commute', 'new-chinese'],
    nativeColorMode: 'anime-cel',
  },
  {
    id: 'ink-comic',
    label: {
      zh: '黑白手绘墨线',
      en: 'Hand-Inked Comic',
    },
    shortLabel: {
      zh: '手绘墨线',
      en: 'Ink Comic',
    },
    tagline: {
      zh: '5.8头身紧凑多元手绘墨线骨相 · 圆润丰盈/紧凑日常/厚实壮硕多体型群像，7套整身模板姿态',
      en: '5.8-head compact hand-inked comic cast · 7 whole-body pose templates across 3 diverse builds',
    },
    proportionsBadge: {
      zh: '5.8H 墨线标尺',
      en: '5.8H Ink',
    },
    headRatio: 5.8,
    lineGrammar: 'bold-marker-ink',
    rigView: 'three-quarter-relaxed',
    defaultBackdrop: '#FAF9F5',
    accentSwatch: '#141416',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['ink-comic'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['ink-comic'].supportedPoses,
    supportsRegionSelector: false,
    supportedStyles: ['all', 'urban-commute', 'street-tech', 'campus-minimal', 'new-chinese'],
    nativeColorMode: 'ink-bw',
  },
  {
    id: 'ligne-claire',
    label: {
      zh: '经典欧漫清线',
      en: 'Classic Ligne Claire',
    },
    shortLabel: {
      zh: '经典清线',
      en: 'Ligne Claire',
    },
    tagline: {
      zh: '6.3头身欧式清线稳健骨相 · 轻盈绘本/稳健冒险/魁梧船长比例，6套经典叙事造型',
      en: '6.3-head classic Franco-Belgian cast · 6 storybook narrative poses',
    },
    proportionsBadge: {
      zh: '6.3H 欧漫标尺',
      en: '6.3H Comic',
    },
    headRatio: 6.3,
    lineGrammar: 'uniform-ligne-claire',
    rigView: 'three-quarter-relaxed',
    defaultBackdrop: '#F6F1E7',
    accentSwatch: '#2F6FB6',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['ligne-claire'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['ligne-claire'].supportedPoses,
    supportsRegionSelector: false,
    supportedStyles: ['all', 'euro-vintage', 'urban-commute', 'campus-minimal'],
    nativeColorMode: 'ligne-claire',
  },
  {
    id: 'flat-modern',
    label: {
      zh: '现代扁平几何',
      en: 'Modern Flat Vector',
    },
    shortLabel: {
      zh: '扁平几何',
      en: 'Flat Vector',
    },
    tagline: {
      zh: '8.0头身小头雕塑几何骨相 · 梨形几何/梯形现代/倒三角宽肩，5套几何动感造型',
      en: '8.0-head small-head sculptural flat vector · 5 bold geometric poses',
    },
    proportionsBadge: {
      zh: '8.0H 扁平标尺',
      en: '8.0H Flat',
    },
    headRatio: 8.0,
    lineGrammar: 'stroke-free-flat',
    rigView: 'three-quarter-elongated',
    defaultBackdrop: '#F4F5F8',
    accentSwatch: '#3D63DD',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['flat-modern'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['flat-modern'].supportedPoses,
    supportsRegionSelector: false,
    supportedStyles: ['all', 'urban-commute', 'street-tech', 'campus-minimal', 'new-chinese'],
    nativeColorMode: 'flat-modern',
  },
  {
    id: 'citypop-editorial',
    label: {
      zh: '都市漫志清线',
      en: 'City-Pop Editorial',
    },
    shortLabel: {
      zh: '都市漫志',
      en: 'City-Pop',
    },
    tagline: {
      zh: '5.6头身低重心落肩宽廓骨相 · 松弛微廓/落肩宽版/敦实宽厚，5套街头杂志造型',
      en: '5.6-head grounded oversized streetwear rig · 5 relaxed magazine poses',
    },
    proportionsBadge: {
      zh: '5.6H 漫志标尺',
      en: '5.6H Mag',
    },
    headRatio: 5.6,
    lineGrammar: 'citypop-editorial-ink',
    rigView: 'three-quarter-oversized',
    defaultBackdrop: '#EFE7DC',
    accentSwatch: '#E18A1C',
    renderArchitecture: ENGINE_CAPABILITY_CONTRACTS['citypop-editorial'].architecture,
    supportedPoses: ENGINE_CAPABILITY_CONTRACTS['citypop-editorial'].supportedPoses,
    supportsRegionSelector: false,
    supportedStyles: ['all', 'street-tech', 'urban-commute', 'euro-vintage', 'campus-minimal'],
    nativeColorMode: 'citypop',
  },
];

export const ART_ENGINE_LIST: ArtEngineDescriptor[] = BASE_MODEL_SPECS;

export const ART_ENGINE_MAP: Record<ArtEngineId, ArtEngineDescriptor> = ART_ENGINE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ArtEngineId, ArtEngineDescriptor>
);

export function resolveArtEngineId(candidate?: string | null): ArtEngineId {
  if (candidate === 'open-peeps' || candidate === 'ink-sketch') {
    return 'ink-comic';
  }
  if (candidate && candidate in ART_ENGINE_MAP) {
    return candidate as ArtEngineId;
  }
  return DEFAULT_ART_ENGINE;
}

export function getArtEngineDescriptor(candidate?: string | null): ArtEngineDescriptor {
  return ART_ENGINE_MAP[resolveArtEngineId(candidate)];
}

export function isStyleSupportedForEngine(
  engineId: ArtEngineId,
  styleId: StyleId
): boolean {
  const spec = getArtEngineDescriptor(engineId);
  return spec.supportedStyles.includes(styleId);
}

/**
 * 统一判断某模块化部位是否属于当前画风的能力边界与主题白名单。
 */
export function isPartAllowedForEngine(
  part: PartDefinition,
  engineId: ArtEngineId
): boolean {
  if (!isCategoryPartAllowedByCapability(part.category, part, engineId)) {
    return false;
  }
  if (part.isNone || !part.styleTags || part.styleTags.length === 0) {
    return true;
  }
  const spec = getArtEngineDescriptor(engineId);
  return part.styleTags.some((tag) => spec.supportedStyles.includes(tag));
}

/**
 * 综合判断部件是否满足「当前画风 × 当前姿势 × 已穿单品互斥」三重设计师元数据契约。
 */
export function isPartCompatibleWithCharacter(
  part: PartDefinition,
  character: FigureCharacter,
  engineId: ArtEngineId
): boolean {
  if (!isPartAllowedForEngine(part, engineId)) return false;
  if (!isPartAllowedForPose(part, character.parts.pose)) return false;
  if (part.incompatibleWith) {
    for (const [otherCat, blockedIds] of Object.entries(part.incompatibleWith)) {
      const equippedId = character.parts[otherCat as CategoryId];
      if (equippedId && blockedIds?.includes(equippedId)) {
        return false;
      }
    }
  }
  return true;
}

export function getEngineCuratedPresets(engineId: ArtEngineId): FigureCharacter[] {
  if (engineId === 'anime-cel') {
    return ANIME_CEL_PRESETS;
  }
  if (engineId === 'ink-comic') {
    return INK_COMIC_PRESETS;
  }
  if (engineId === 'ligne-claire') {
    return LIGNE_CLAIRE_PRESETS;
  }
  if (engineId === 'flat-modern') {
    return FLAT_MODERN_PRESETS;
  }
  if (engineId === 'citypop-editorial') {
    return CITYPOP_EDITORIAL_PRESETS;
  }
  return [];
}

export {
  ANIME_CEL_PRESETS,
  CITYPOP_EDITORIAL_PRESETS,
  FLAT_MODERN_PRESETS,
  getEngineCapabilityContract,
  getRenderArchitectureMeta,
  hasSleevedOuterwear,
  INK_COMIC_PRESETS,
  isPartAllowedForPose,
  isPoseSupportedForEngine,
  isSleevelessVestOuterwear,
  LIGNE_CLAIRE_PRESETS,
  resolveSafePoseForEngine,
};
