import { REGION_MAP, STYLE_MAP } from '../../character-data';
import type {
  CategoryId,
  FigureCharacter,
  PartDefinition,
  RegionGroupId,
  RegionId,
  StyleId,
} from '../types';

export function isPartMatchingStyle(part: PartDefinition, styleId: StyleId): boolean {
  if (styleId === 'all') return false;
  return Boolean(part.styleTags?.includes(styleId));
}

export function isPartNativeToRegion(part: PartDefinition, regionId: RegionId): boolean {
  return Boolean(part.regionTags?.includes(regionId));
}

export function isPartNativeToGroup(part: PartDefinition, groupId: RegionGroupId): boolean {
  if (!part.regionTags || part.regionTags.length === 0) return false;
  return part.regionTags.some((tag) => REGION_MAP[tag]?.group === groupId);
}

export function isPartNativeToSelection(
  part: PartDefinition,
  groupId: RegionGroupId,
  subRegionScope: 'all' | RegionId
): boolean {
  if (subRegionScope !== 'all') {
    return isPartNativeToRegion(part, subRegionScope);
  }
  return isPartNativeToGroup(part, groupId);
}

export function sortPartsForRegionSelection(
  parts: readonly PartDefinition[],
  groupId: RegionGroupId,
  subRegionScope: 'all' | RegionId
): PartDefinition[] {
  const scorePart = (part: PartDefinition): number => {
    if (part.isNone) return 10;
    if (subRegionScope !== 'all') {
      if (isPartNativeToRegion(part, subRegionScope)) return 3;
      if (isPartNativeToGroup(part, groupId)) return 2;
      return 0;
    }
    if (isPartNativeToGroup(part, groupId)) return 3;
    return 0;
  };

  return [...parts].sort((a, b) => scorePart(b) - scorePart(a));
}

/**
 * 部件列表排序器（风格优先、地域次之）：
 * - "不佩戴"始终置顶；
 * - 激活具体穿搭风格时，匹配该风格标签的部件优先浮动到前排；
 * - 未指定具体风格时按地域亲和度排序。
 */
export function sortPartsForStyleAndRegion(
  parts: readonly PartDefinition[],
  groupId: RegionGroupId,
  subRegionScope: 'all' | RegionId,
  styleId?: StyleId | null
): PartDefinition[] {
  const activeStyle = styleId && styleId !== 'all' ? styleId : null;
  const scorePart = (part: PartDefinition): number => {
    if (part.isNone) return 30;
    let score = 0;
    if (activeStyle && isPartMatchingStyle(part, activeStyle)) {
      score += 12;
    }
    if (subRegionScope !== 'all') {
      if (isPartNativeToRegion(part, subRegionScope)) score += 3;
      else if (isPartNativeToGroup(part, groupId)) score += 2;
    } else if (isPartNativeToGroup(part, groupId)) {
      score += 3;
    }
    return score;
  };

  return [...parts].sort((a, b) => scorePart(b) - scorePart(a));
}

/**
 * 将二级穿搭风格一键应用到任意角色：保留人物面部基因、肤发瞳色与用户锁定图层，仅更新服饰配饰及配色。
 */
export function applyStyleToCharacter(
  character: FigureCharacter,
  targetStyle: StyleId,
  locked: ReadonlySet<CategoryId> = new Set()
): FigureCharacter {
  if (targetStyle === 'all') {
    return {
      ...character,
      styleId: 'all',
      updatedAt: new Date().toISOString(),
    };
  }

  const styleDef = STYLE_MAP[targetStyle];
  const parts = { ...character.parts };
  const colors = { ...character.colors };
  const outfit = styleDef.signatureOutfit;
  const sigColors = styleDef.signatureColors;

  const isInkMonochrome = character.artEngine === 'ink-comic';

  if (!locked.has('innerTop')) {
    parts.innerTop = outfit.innerTop;
    if (!isInkMonochrome) {
      colors.topPrimary = sigColors.topPrimary;
      colors.topSecondary = sigColors.topSecondary;
    }
  }
  if (!locked.has('outerwear')) {
    parts.outerwear = outfit.outerwear;
    if (!isInkMonochrome) {
      colors.outerPrimary = sigColors.outerPrimary;
      colors.outerSecondary = sigColors.outerSecondary;
    }
  }
  if (!locked.has('bottoms')) {
    parts.bottoms = outfit.bottoms;
    if (!isInkMonochrome) {
      colors.bottomsPrimary = sigColors.bottomsPrimary;
      colors.bottomsSecondary = sigColors.bottomsSecondary;
    }
  }
  if (!locked.has('socks')) parts.socks = outfit.socks;
  if (!locked.has('shoes')) {
    parts.shoes = outfit.shoes;
    if (!isInkMonochrome) {
      colors.shoesPrimary = sigColors.shoesPrimary;
      colors.shoesSecondary = sigColors.shoesSecondary;
    }
  }
  if (!locked.has('eyewear')) parts.eyewear = outfit.eyewear;
  if (!locked.has('headwear')) parts.headwear = outfit.headwear;
  if (!locked.has('neckBag')) parts.neckBag = outfit.neckBag;
  if (!locked.has('prop')) {
    if (parts.pose === 'crossedArms' || parts.pose === 'handOnHip') {
      parts.prop = 'none';
    } else {
      parts.prop = outfit.prop;
    }
  }
  if (
    !isInkMonochrome &&
    !locked.has('eyewear') &&
    !locked.has('headwear') &&
    !locked.has('neckBag') &&
    !locked.has('prop')
  ) {
    colors.accentPrimary = sigColors.accentPrimary;
    colors.accentSecondary = sigColors.accentSecondary;
  }

  return {
    ...character,
    styleId: targetStyle,
    updatedAt: new Date().toISOString(),
    parts,
    colors,
  };
}
