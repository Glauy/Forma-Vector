import type {
  PortraitFraming,
  PortraitRenderMode,
  PortraitStyleId,
} from './portrait';

/**
 * Orthogonal capability enums declared per Style Pack.
 * UI modules read these capabilities instead of branching on hardcoded style IDs.
 */
export type PoseCapability = 'none' | 'gesture-slot' | 'full-body-rig';

export type GuideOverlayCapability = 'none' | 'anchors' | 'skeleton';

export type CameraFocusRegion = 'overview' | 'face' | 'upper' | 'lower';

export type StyleExtensionId =
  | 'multi-framing'
  | 'body-rig'
  | 'camera-focus'
  | 'hand-gesture'
  | 'prop-coupling'
  | 'anchor-graph';

export interface StyleCapabilities {
  /** Allowed document export framings for this style */
  supportedFramings: PortraitFraming[];
  /** Level of pose articulation supported */
  poseSupport: PoseCapability;
  /** Whether body build / anatomical proportion adjustments are supported */
  bodyBuildSupport: boolean;
  /** Supported finish/render modes (universal across platform) */
  renderModes: PortraitRenderMode[];
  /** Whether smooth viewBox Camera Focus regions are available (for full/3-4 figures) */
  cameraFocusSupport: boolean;
  /** Structural guide overlay available on the stage */
  guideOverlay: GuideOverlayCapability;
  /** Whether equipping a handheld prop automatically couples hand grip / occlusion */
  propHandCoupling: boolean;
  /** Attached platform extension IDs */
  extensions: StyleExtensionId[];
}

/**
 * Formal Extension Point contract:
 * Any bust-only style can opt into full-body rendering & pose articulation by
 * registering a BodyRigExtension without modifying Atelier, Lookbook, or Dossier UI.
 */
export interface StyleBodyRigExtension {
  id: string;
  targetStyleId: PortraitStyleId;
  supportedFramings: PortraitFraming[];
  poseSupport: Exclude<PoseCapability, 'none'>;
  bodyBuildSupport: boolean;
  cameraFocusSupport: boolean;
  guideOverlay: GuideOverlayCapability;
  propHandCoupling: boolean;
}
