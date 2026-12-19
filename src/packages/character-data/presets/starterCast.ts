import { CHINA_REGIONS, GLOBAL_REGIONS, getAllRegionalPresets } from '../regions/registry';
import type { ArtEngineId, FigureCharacter } from '../types';
import { ANIME_CEL_PRESETS } from './animeCel';
import { CITYPOP_EDITORIAL_PRESETS } from './cityPop';
import { FLAT_MODERN_PRESETS } from './flatModern';
import { INK_COMIC_PRESETS } from './inkComic';
import { LIGNE_CLAIRE_PRESETS } from './ligneClaire';

/**
 * 默认初始角色阵容（覆盖 6 套画风体系的旗舰原生基础角色原型）。
 */
export const STARTER_CAST: FigureCharacter[] = [
  CHINA_REGIONS[0].presets[0], // 华东江南 · 林佳妮 (苏杭新中式主理人)
  CHINA_REGIONS[0].presets[3], // 华东江南 · 沈婉清 (明制汉服典藏家)
  CHINA_REGIONS[1].presets[0], // 华北都市 · 陆知行 (北京空间建筑师)
  CHINA_REGIONS[3].presets[0], // 西南川渝 · 周语桐 (成都街头摄影师)
  GLOBAL_REGIONS[0].presets[0], // 日韩都会 · 佐藤遥
  GLOBAL_REGIONS[1].presets[0], // 欧美街头 · Clara Lind

  ANIME_CEL_PRESETS[0],
  ANIME_CEL_PRESETS[1],
  ANIME_CEL_PRESETS[2],

  INK_COMIC_PRESETS[0],
  INK_COMIC_PRESETS[1],
  INK_COMIC_PRESETS[2],

  LIGNE_CLAIRE_PRESETS[0],
  LIGNE_CLAIRE_PRESETS[1],
  LIGNE_CLAIRE_PRESETS[3],

  FLAT_MODERN_PRESETS[0],
  FLAT_MODERN_PRESETS[1],
  FLAT_MODERN_PRESETS[2],

  CITYPOP_EDITORIAL_PRESETS[0],
  CITYPOP_EDITORIAL_PRESETS[1],
  CITYPOP_EDITORIAL_PRESETS[3],
];

/**
 * 获取指定画风体系的旗舰原生角色模板（纯数据读取，无渲染依赖）。
 */
export function getFlagshipCharacterForEngine(engineId: ArtEngineId): FigureCharacter {
  let source: FigureCharacter;
  switch (engineId) {
    case 'anime-cel':
      source = ANIME_CEL_PRESETS[0];
      break;
    case 'ink-comic':
      source = INK_COMIC_PRESETS[0];
      break;
    case 'ligne-claire':
      source = LIGNE_CLAIRE_PRESETS[0];
      break;
    case 'flat-modern':
      source = FLAT_MODERN_PRESETS[0];
      break;
    case 'citypop-editorial':
      source = CITYPOP_EDITORIAL_PRESETS[0];
      break;
    case 'editorial-fashion':
    default:
      source = CHINA_REGIONS[0].presets[0];
      break;
  }
  return {
    ...source,
    artEngine: engineId,
    parts: { ...source.parts },
    colors: { ...source.colors },
  };
}

export {
  ANIME_CEL_PRESETS,
  CITYPOP_EDITORIAL_PRESETS,
  FLAT_MODERN_PRESETS,
  getAllRegionalPresets,
  INK_COMIC_PRESETS,
  LIGNE_CLAIRE_PRESETS,
};
