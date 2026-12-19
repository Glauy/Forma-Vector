import type { StylePackage } from '../vector-style-core';
import { BAUHAUS_EMBLEM_PACKAGE } from './bauhausEmblemPackage';
import { NEO_CHINESE_BUST_PACKAGE } from './neoChineseBustPackage';

export { NEO_CHINESE_BUST_PACKAGE } from './neoChineseBustPackage';
export { BAUHAUS_EMBLEM_PACKAGE } from './bauhausEmblemPackage';

export const BUILTIN_STYLE_PACKAGES: StylePackage[] = [
  NEO_CHINESE_BUST_PACKAGE,
  BAUHAUS_EMBLEM_PACKAGE,
];
