import type { FigureCharacter, RegionDefinition, RegionGroupId, RegionGroupMeta, RegionId } from '../types';
import { CHINA_REGIONS } from './chinaRegions';
import { GLOBAL_REGIONS } from './globalRegions';

export const DEFAULT_REGION_GROUP: RegionGroupId = 'china';
export const DEFAULT_REGION_ID: RegionId = 'cn-jiangnan';

export { CHINA_REGIONS, GLOBAL_REGIONS };

/**
 * 人物地域宏观大类注册表（仅控制面容骨相、肤发瞳色与地域默认风貌，与穿搭风格/画风体系解耦）
 */
export const REGION_GROUPS: RegionGroupMeta[] = [
  {
    id: 'china',
    label: { en: 'China', zh: '中国风貌' },
    shortLabel: { en: 'China', zh: '中国' },
    tagline: {
      en: 'New-Chinese elegance & contemporary city looks across 5 Chinese sub-regions',
      zh: '涵盖江南新中式、华北都市通勤、岭南轻夏、川渝街头与西北丝路五重人文风貌',
    },
  },
  {
    id: 'eastasia',
    label: { en: 'Japan & Korea', zh: '日韩都会' },
    shortLabel: { en: 'JP / KR', zh: '日韩' },
    tagline: {
      en: 'Seoul & Tokyo minimalist monochrome layering and clean campus silhouettes',
      zh: '首尔东京 · 极简黑白灰叠穿、垂感阔腿与学院风日常',
    },
  },
  {
    id: 'west',
    label: { en: 'Europe & Americas', zh: '欧美街头' },
    shortLabel: { en: 'West', zh: '欧美' },
    tagline: {
      en: 'Diverse skin & iris palettes, wavy/curly textures, berets & studio streetwear',
      zh: '欧美都会 · 多元肤色瞳色、波浪卷发、法式贝雷帽与街头机能',
    },
  },
];

export const REGION_GROUP_MAP: Record<RegionGroupId, RegionGroupMeta> = REGION_GROUPS.reduce(
  (acc, group) => {
    acc[group.id] = group;
    return acc;
  },
  {} as Record<RegionGroupId, RegionGroupMeta>
);

export const REGION_LIST: RegionDefinition[] = [...CHINA_REGIONS, ...GLOBAL_REGIONS];

export const REGION_MAP: Record<RegionId, RegionDefinition> = REGION_LIST.reduce(
  (acc, region) => {
    acc[region.id] = region;
    return acc;
  },
  {} as Record<RegionId, RegionDefinition>
);

export function getRegionGroupMeta(groupId?: RegionGroupId | string | null): RegionGroupMeta {
  if (groupId && groupId in REGION_GROUP_MAP) {
    return REGION_GROUP_MAP[groupId as RegionGroupId];
  }
  return REGION_GROUP_MAP[DEFAULT_REGION_GROUP];
}

export function getRegionDefinition(regionId?: RegionId | string | null): RegionDefinition {
  if (regionId && regionId in REGION_MAP) {
    return REGION_MAP[regionId as RegionId];
  }
  return REGION_MAP[DEFAULT_REGION_ID];
}

export function resolveRegionGroupForSubRegion(regionId?: RegionId | string | null): RegionGroupId {
  return getRegionDefinition(regionId).group;
}

export function getSubRegionsForGroup(groupId: RegionGroupId): RegionDefinition[] {
  return REGION_LIST.filter((r) => r.group === groupId);
}

export function getPrimarySubRegionForGroup(groupId: RegionGroupId): RegionDefinition {
  return getSubRegionsForGroup(groupId)[0] ?? REGION_MAP[DEFAULT_REGION_ID];
}

export function pickRandomSubRegionInGroup(groupId: RegionGroupId): RegionDefinition {
  const subs = getSubRegionsForGroup(groupId);
  if (subs.length === 0) return REGION_MAP[DEFAULT_REGION_ID];
  return subs[Math.floor(Math.random() * subs.length)];
}

export function getAllRegionalPresets(): FigureCharacter[] {
  return REGION_LIST.flatMap((region) => region.presets);
}

export function getRegionalPresets(regionId: RegionId): FigureCharacter[] {
  return getRegionDefinition(regionId).presets;
}

export function getPresetsForSelection(
  groupId: RegionGroupId,
  subRegionScope: 'all' | RegionId
): FigureCharacter[] {
  if (subRegionScope !== 'all') {
    const sub = getRegionDefinition(subRegionScope);
    if (sub.group === groupId) {
      return sub.presets;
    }
  }
  const subs = getSubRegionsForGroup(groupId);
  if (subs.length === 1) {
    return subs[0].presets;
  }
  return subs.map((s) => s.presets[0]).filter(Boolean);
}
