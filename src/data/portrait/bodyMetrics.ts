import type { LocalizedText } from '../../types/i18n';
import type { PortraitBodyBuild } from '../../types/portrait';

export interface BodyBuildMetrics {
  id: PortraitBodyBuild;
  label: LocalizedText;
  /** Horizontal proportion multiplier applied to shoulders, torso, and sleeves around x=200 */
  torsoScaleX: number;
  /** Subtle hip/skirt flare multiplier for tailored garments */
  hipFlare: number;
  /** Sleeve taper compensation */
  limbScale: number;
}

export const BODY_BUILD_PRESETS: Record<PortraitBodyBuild, BodyBuildMetrics> = {
  slender: {
    id: 'slender',
    label: { en: 'Slender', zh: '修长纤细' },
    torsoScaleX: 0.91,
    hipFlare: 0.94,
    limbScale: 0.93,
  },
  balanced: {
    id: 'balanced',
    label: { en: 'Balanced', zh: '标准匀称' },
    torsoScaleX: 1.0,
    hipFlare: 1.0,
    limbScale: 1.0,
  },
  athletic: {
    id: 'athletic',
    label: { en: 'Athletic', zh: '挺拔宽肩' },
    torsoScaleX: 1.09,
    hipFlare: 1.03,
    limbScale: 1.05,
  },
  relaxed: {
    id: 'relaxed',
    label: { en: 'Relaxed', zh: '松弛廓形' },
    torsoScaleX: 1.05,
    hipFlare: 1.08,
    limbScale: 1.02,
  },
};

export const BODY_BUILD_LIST: BodyBuildMetrics[] = [
  BODY_BUILD_PRESETS.slender,
  BODY_BUILD_PRESETS.balanced,
  BODY_BUILD_PRESETS.athletic,
  BODY_BUILD_PRESETS.relaxed,
];

export function resolveBodyMetrics(raw?: string | number | boolean): BodyBuildMetrics {
  if (typeof raw === 'string' && raw in BODY_BUILD_PRESETS) {
    return BODY_BUILD_PRESETS[raw as PortraitBodyBuild];
  }
  return BODY_BUILD_PRESETS.balanced;
}
