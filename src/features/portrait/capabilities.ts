import type {
  StyleBodyRigExtension,
  StyleCapabilities,
  StyleExtensionId,
} from '../../types/capabilities';
import type { Locale } from '../../types/i18n';
import type {
  PortraitFraming,
  PortraitRenderMode,
  PortraitStyleId,
} from '../../types/portrait';

const UNIVERSAL_RENDER_MODES: PortraitRenderMode[] = [
  'archival-color',
  'clay-mono',
  'line-sketch',
];

/**
 * Base capability declarations per registered visual style.
 * Bust-only portrait styles remain focused & clean; articulated figure styles
 * declare full-body rigs, multi-framing, camera auto-focus, and guide overlays.
 */
const BASE_STYLE_CAPABILITIES: Record<PortraitStyleId, StyleCapabilities> = {
  'studio-oriental': {
    supportedFramings: ['bust', 'full-body'],
    poseSupport: 'full-body-rig',
    bodyBuildSupport: true,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: true,
    guideOverlay: 'skeleton',
    propHandCoupling: true,
    extensions: ['multi-framing', 'body-rig', 'camera-focus', 'hand-gesture', 'prop-coupling'],
  },
  'studio-modern': {
    supportedFramings: ['bust', 'full-body'],
    poseSupport: 'full-body-rig',
    bodyBuildSupport: true,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: true,
    guideOverlay: 'skeleton',
    propHandCoupling: true,
    extensions: ['multi-framing', 'body-rig', 'camera-focus', 'hand-gesture', 'prop-coupling'],
  },
  modern: {
    supportedFramings: ['headshot', 'bust', 'three-quarter', 'full-body'],
    poseSupport: 'full-body-rig',
    bodyBuildSupport: true,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: true,
    guideOverlay: 'anchors',
    propHandCoupling: true,
    extensions: ['multi-framing', 'body-rig', 'camera-focus', 'prop-coupling', 'anchor-graph'],
  },
  'neo-chinese': {
    supportedFramings: ['headshot', 'bust', 'three-quarter', 'full-body'],
    poseSupport: 'full-body-rig',
    bodyBuildSupport: true,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: true,
    guideOverlay: 'anchors',
    propHandCoupling: true,
    extensions: ['multi-framing', 'body-rig', 'camera-focus', 'prop-coupling', 'anchor-graph'],
  },
  'notion-color': {
    supportedFramings: ['bust'],
    poseSupport: 'none',
    bodyBuildSupport: false,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: false,
    guideOverlay: 'none',
    propHandCoupling: false,
    extensions: [],
  },
  notionists: {
    supportedFramings: ['bust'],
    poseSupport: 'gesture-slot',
    bodyBuildSupport: false,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: false,
    guideOverlay: 'none',
    propHandCoupling: false,
    extensions: ['hand-gesture'],
  },
  'open-peeps': {
    supportedFramings: ['bust'],
    poseSupport: 'none',
    bodyBuildSupport: false,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: false,
    guideOverlay: 'none',
    propHandCoupling: false,
    extensions: [],
  },
  micah: {
    supportedFramings: ['bust'],
    poseSupport: 'none',
    bodyBuildSupport: false,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: false,
    guideOverlay: 'none',
    propHandCoupling: false,
    extensions: [],
  },
  lorelei: {
    supportedFramings: ['bust'],
    poseSupport: 'none',
    bodyBuildSupport: false,
    renderModes: UNIVERSAL_RENDER_MODES,
    cameraFocusSupport: false,
    guideOverlay: 'none',
    propHandCoupling: false,
    extensions: [],
  },
};

/**
 * Runtime extension point registry.
 * Future full-body rig adapters for bust-only styles (e.g. a Notion Color body pack)
 * register here to upgrade capabilities dynamically without changing any UI component.
 */
const bodyRigExtensionRegistry = new Map<PortraitStyleId, StyleBodyRigExtension>();

export function registerStyleBodyRigExtension(extension: StyleBodyRigExtension): void {
  bodyRigExtensionRegistry.set(extension.targetStyleId, extension);
}

export function resolveStyleCapabilities(
  styleId: PortraitStyleId = 'studio-oriental'
): StyleCapabilities {
  const base = BASE_STYLE_CAPABILITIES[styleId] ?? BASE_STYLE_CAPABILITIES['studio-oriental'];
  const extension = bodyRigExtensionRegistry.get(styleId);
  if (!extension) return base;

  const mergedExtensions = new Set<StyleExtensionId>(base.extensions);
  if (extension.supportedFramings.length > 1) mergedExtensions.add('multi-framing');
  if (extension.poseSupport === 'full-body-rig') mergedExtensions.add('body-rig');
  if (extension.cameraFocusSupport) mergedExtensions.add('camera-focus');
  if (extension.propHandCoupling) mergedExtensions.add('prop-coupling');

  return {
    ...base,
    supportedFramings: extension.supportedFramings,
    poseSupport: extension.poseSupport,
    bodyBuildSupport: extension.bodyBuildSupport,
    cameraFocusSupport: extension.cameraFocusSupport,
    guideOverlay: extension.guideOverlay,
    propHandCoupling: extension.propHandCoupling,
    extensions: Array.from(mergedExtensions),
  };
}

export function supportsFullBody(styleId: PortraitStyleId): boolean {
  const caps = resolveStyleCapabilities(styleId);
  return caps.supportedFramings.includes('full-body');
}

export function clampFramingToStyle(
  styleId: PortraitStyleId,
  requested: PortraitFraming
): PortraitFraming {
  const caps = resolveStyleCapabilities(styleId);
  if (caps.supportedFramings.includes(requested)) return requested;
  if (requested === 'three-quarter' && caps.supportedFramings.includes('full-body')) {
    return 'full-body';
  }
  if (requested === 'headshot' && caps.supportedFramings.includes('bust')) {
    return 'bust';
  }
  return caps.supportedFramings[0] ?? 'bust';
}

export function formatPoseCapabilityLabel(
  caps: StyleCapabilities,
  locale: Locale
): string {
  switch (caps.poseSupport) {
    case 'full-body-rig':
      return locale === 'zh' ? '全身姿态骨架' : 'Full-Body Pose Rig';
    case 'gesture-slot':
      return locale === 'zh' ? '半身手势槽' : 'Bust Gesture Slot';
    default:
      return locale === 'zh' ? '静态肖像' : 'Static Portrait';
  }
}
