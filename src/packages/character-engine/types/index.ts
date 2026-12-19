import type { LocalizedText } from '../../../types/i18n';
import type { SvgAuditReport, ViewBoxSpec } from '../../../types/vector-core';
import type {
  ArtEngineId,
  BodyPoseId,
  CategoryId,
  ConcreteStyleId,
  FigureCharacter,
  FootStanceMode,
  HandGripMode,
  Point2D,
  RegionId,
  RenderArchitectureId,
  StyleId,
} from '../../character-data/types';

// 重新导出纯数据包中的基础结构类型，便于引擎内部与上层统一引用
export * from '../../character-data/types';
export type { BaseModelSpec, CompatibilityIssue, CompatibilityReport, LayerCollector } from '../core/types';

export type CameraPresetId = 'full' | 'body' | 'upper' | 'head' | 'lower' | 'feet';
export type AnatomyGroupId = 'body' | 'head' | 'clothing' | 'accessories';

/**
 * 2.5D 分层解剖深度平面清单（Ordered Z-Planes）。
 * 同一服饰单品（长发、敞开外衣、斗篷、手持道具）可跨平面输出多个切片实现真实遮挡。
 */
export const LAYER_PLANES = [
  'backdrop',
  'shadow',
  'outerwearBack',
  'hairBack',
  'legsBase',
  'socks',
  'shoesBack',
  'torsoBase',
  'armLeftBack',
  'armRightBack',
  'bottoms',
  'shoesFront',
  'innerTop',
  'outerwearFront',
  'armLeftFront',
  'innerLeftSleeveFront',
  'outerLeftSleeveFront',
  'handLeftFront',
  'armRightFront',
  'innerRightSleeveFront',
  'outerRightSleeveFront',
  'handRightFront',
  'neckBag',
  'headBase',
  'faceFeatures',
  'eyewear',
  'hairFront',
  'headwear',
  'prop',
  'handRightOverlay',
  'guides',
] as const;

export type LayerPlaneId = (typeof LAYER_PLANES)[number];

export interface ArtEngineDescriptor {
  id: ArtEngineId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  proportionsBadge: LocalizedText;
  defaultBackdrop: string;
  accentSwatch: string;
  renderArchitecture: RenderArchitectureId;
  supportedPoses: readonly BodyPoseId[];
  supportsRegionSelector: boolean;
  supportedStyles: StyleId[];
  nativeColorMode:
    | 'regional'
    | 'anime-cel'
    | 'ink-bw'
    | 'ligne-claire'
    | 'flat-modern'
    | 'citypop';
}

export interface SolvedAnatomyRig {
  cx: number;
  headTopY: number;
  headCenterY: number;
  chinY: number;
  neckBaseY: number;
  shoulderY: number;
  chestY: number;
  waistY: number;
  hipY: number;
  crotchY: number;
  kneeY: number;
  ankleY: number;
  soleY: number;
  neckHalfW: number;
  shoulderHalfW: number;
  chestHalfW: number;
  waistHalfW: number;
  hipHalfW: number;
  armWidth: number;
  thighHalfW: number;
  calfHalfW: number;
  leftShoulder: Point2D;
  rightShoulder: Point2D;
  leftElbow: Point2D;
  rightElbow: Point2D;
  leftWrist: Point2D;
  rightWrist: Point2D;
  leftHipJoint: Point2D;
  rightHipJoint: Point2D;
  leftKnee: Point2D;
  rightKnee: Point2D;
  leftAnkle: Point2D;
  rightAnkle: Point2D;
  leftHandMode: HandGripMode;
  rightHandMode: HandGripMode;
  leftArmFront: boolean;
  rightArmFront: boolean;
  leftFootMode: FootStanceMode;
  rightFootMode: FootStanceMode;
  pelvisShiftX: number;
  shoulderTiltY: number;
  hipTiltY: number;
  headTransformAttr: string;
}

export interface ToneScale {
  base: string;
  light: string;
  lighter: string;
  dark: string;
  darker: string;
}

export interface ResolvedPalette {
  ink: string;
  skinInk: string;
  strokeWidth: number;
  detailStrokeWidth: number;
  skin: ToneScale;
  hair: ToneScale;
  iris: ToneScale;
  lips: ToneScale;
  topPrimary: ToneScale;
  topSecondary: ToneScale;
  outerPrimary: ToneScale;
  outerSecondary: ToneScale;
  bottomsPrimary: ToneScale;
  bottomsSecondary: ToneScale;
  shoesPrimary: ToneScale;
  shoesSecondary: ToneScale;
  accentPrimary: ToneScale;
  accentSecondary: ToneScale;
}

export interface EyeGazeOffset {
  dx: number;
  dy: number;
}

export interface LayerRenderContext {
  character: FigureCharacter;
  rig: SolvedAnatomyRig;
  palette: ResolvedPalette;
  gaze: EyeGazeOffset;
  clipPrefix: string;
}

export interface PartSlice {
  plane: LayerPlaneId;
  headAttached?: boolean;
  render: (ctx: LayerRenderContext) => string;
}

export type AssetAnchorId =
  | 'head'
  | 'face'
  | 'neck'
  | 'torso'
  | 'waist'
  | 'legs'
  | 'feet'
  | 'rightWrist';

export type GarmentSleeveType = 'sleeveless' | 'short' | 'threeQuarter' | 'long' | 'cape';

export interface PartDefinition {
  id: string;
  category: CategoryId;
  label: LocalizedText;
  regionTags?: RegionId[];
  styleTags?: ConcreteStyleId[];
  /** 限定可使用的画风引擎白名单（缺省则对所有画风开放） */
  supportedEngines?: ArtEngineId[];
  /** 限定可匹配而不穿模的代表姿势白名单（缺省则兼容该画风下全部预设姿势） */
  supportedPoses?: BodyPoseId[];
  /** 显式组合互斥声明：避免与特定穿搭单品同框穿帮 */
  incompatibleWith?: Partial<Record<CategoryId, string[]>>;
  /** 语义挂载锚点 */
  anchor?: AssetAnchorId;
  /** 上衣/外套袖型声明（用于自动抑制长袖外套下内搭袖片穿出与无袖马甲肩线贴合） */
  sleeveType?: GarmentSleeveType;
  weight?: number;
  isNone?: boolean;
  thumbViewBox?: ViewBoxSpec;
  slices: PartSlice[];
}

export interface CategoryMeta {
  id: CategoryId;
  group: AnatomyGroupId;
  label: LocalizedText;
  camera: CameraPresetId;
  thumbViewBox: ViewBoxSpec;
  colorSlots: Array<{ slot: import('../../character-data/types').ColorSlotId; label: LocalizedText }>;
  allowNone?: boolean;
}

export interface ComposedFigureOutput {
  svg: string;
  innerSvg: string;
  viewBox: ViewBoxSpec;
  viewBoxString: string;
  audit: SvgAuditReport;
  rig: SolvedAnatomyRig;
}
