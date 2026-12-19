import type { LocalizedText } from '../../../types/i18n';
import type {
  ArtEngineId,
  BodyPoseId,
  CategoryId,
  CharacterPartsSelection,
  LayerPlaneId,
} from '../types';

/**
 * 1. Base Character Model Specification (基础角色模型 / 素体规范)
 * Every art style inside the Character Creator is a self-contained Base Model
 * sharing the unified 320x680 anatomical canvas, anchor grammar, and 19 modular dress-up slots.
 */
export interface BaseModelSpec {
  id: ArtEngineId;
  /** Human-readable Chinese/English Base Model title (e.g. 精致时装插画 / 黑白手绘墨线) */
  label: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  proportionsBadge: LocalizedText;
  /** Nominal head-to-body ratio (e.g. 7.5, 6.8, 6.7, 7.8) */
  headRatio: number;
  /** Line rendering paradigm */
  lineGrammar:
    | 'tapered-ink'
    | 'anime-cel-colored-ink'
    | 'bold-marker-ink'
    | 'uniform-ligne-claire'
    | 'stroke-free-flat'
    | 'citypop-editorial-ink';
  /** View angle of the base rig */
  rigView:
    | 'frontal-contrapposto'
    | 'frontal-anime-slender'
    | 'three-quarter-relaxed'
    | 'three-quarter-elongated'
    | 'three-quarter-oversized';
  defaultBackdrop: string;
  accentSwatch: string;
  /** 底层驱动架构类型（分层换装驱动 vs 2D 骨骼动态驱动） */
  renderArchitecture: import('../types').RenderArchitectureId;
  /** 当前画风允许的合法站姿白名单 */
  supportedPoses: readonly BodyPoseId[];
  supportsRegionSelector: boolean;
  supportedStyles: import('../types').StyleId[];
  nativeColorMode:
    | 'regional'
    | 'anime-cel'
    | 'ink-bw'
    | 'ligne-claire'
    | 'flat-modern'
    | 'citypop';
}

/**
 * 2. Declarative Asset Metadata (模块化服装与部位资产描述)
 */
export interface AssetCompatibilityRule {
  /** Optional poses that conflict with this asset (e.g. handheld prop vs crossedArms) */
  incompatiblePoses?: BodyPoseId[];
  /** Optional visibility note when occluded by another layer (e.g. socks under long pants) */
  occludedByCategories?: CategoryId[];
}

/**
 * 3. Compatibility Validation Issue (组合兼容性检查结果)
 */
export interface CompatibilityIssue {
  id: string;
  severity: 'info' | 'warning';
  category: CategoryId;
  relatedCategory: CategoryId;
  message: LocalizedText;
  quickFixLabel?: LocalizedText;
  quickFixPatch?: Partial<CharacterPartsSelection>;
}

export interface CompatibilityReport {
  valid: boolean;
  issues: CompatibilityIssue[];
}

/**
 * 4. Multi-Plane 2.5D Layer Collector (分层渲染管理器接口)
 */
export interface LayerCollector {
  push: (
    plane: LayerPlaneId,
    markup: string,
    category?: CategoryId | null,
    headAttached?: boolean
  ) => void;
  buildPlaneGroups: () => string[];
}
