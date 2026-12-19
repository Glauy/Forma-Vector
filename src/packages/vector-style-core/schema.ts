/**
 * Universal Vector Style Package Schema v1.0
 *
 * Pure TypeScript contract with zero React or DOM dependencies.
 * Enforces strict separation between:
 *  - Engine Developer (schema, validator, rule solver, Z-plane compiler)
 *  - Style Designer (style.json, layers, slots, color tokens, rules.json)
 *  - Asset Provider (raw SVG fragments + metadata.json + license)
 */

export interface StyleLocalizedLabel {
  zh: string;
  en: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export type StyleDomain = 'portrait' | 'emblem' | 'scene' | 'character' | 'custom';

/** 1. manifest.json — Style Package identity & compatibility contract */
export interface StyleManifest {
  schemaVersion: '1.0';
  id: string;
  name: StyleLocalizedLabel;
  description: StyleLocalizedLabel;
  domain: StyleDomain;
  version: string;
  author: string;
  license: string;
  engineVersion: string;
  tags?: string[];
}

/** Z-Plane layer declaration in style.json */
export interface StyleLayerSpec {
  id: string;
  zIndex: number;
  label: StyleLocalizedLabel;
}

/** Component slot declaration in style.json */
export interface StyleSlotSpec {
  id: string;
  label: StyleLocalizedLabel;
  required: boolean;
  allowNone?: boolean;
  anchor: Point2D;
  defaultAssetId?: string;
}

/** Named color token exposed by the style designer */
export interface StyleColorTokenSpec {
  key: string;
  label: StyleLocalizedLabel;
  defaultHex: string;
}

/** Designer-curated color palette preset */
export interface StylePalettePreset {
  id: string;
  label: StyleLocalizedLabel;
  colors: Record<string, string>;
}

/** 2. style.json — Visual grammar, canvas, Z-plane stack, slots & palettes */
export interface StyleDefinition {
  canvas: {
    width: number;
    height: number;
    viewBox: string;
    backgroundToken?: string;
  };
  strokeWidth: number;
  layers: StyleLayerSpec[];
  slots: StyleSlotSpec[];
  colorTokens: StyleColorTokenSpec[];
  palettes: StylePalettePreset[];
}

/** One Z-plane slice belonging to a logical asset component */
export interface AssetLayerSlice {
  layerId: string;
  assetKey: string;
}

/** 3. metadata.json — Asset registry entry (supplied by designer or asset provider) */
export interface AssetMetadataEntry {
  id: string;
  slot: string;
  label: StyleLocalizedLabel;
  anchor: Point2D;
  bounds?: { width: number; height: number };
  slices: AssetLayerSlice[];
  tags?: string[];
  license?: string;
  source?: string;
  weight?: number;
}

/** Condition matcher for declarative rules.json */
export interface StyleRuleCondition {
  slot: string;
  /** Matches if selected asset ID is in this list */
  assetIds?: string[];
  /** Matches if selected asset ID is NOT this value (e.g. notAssetId: 'none') */
  notAssetId?: string;
}

/** Action executed when a declarative rule matches */
export interface StyleRuleAction {
  /** Completely suppress rendering these slots */
  hideSlots?: string[];
  /** Suppress only specific (slot, layerId) slices while keeping other slices visible */
  hideSlices?: Array<{ slot: string; layerId: string }>;
  /** Force a slot to switch to a compatible asset ID */
  forceAsset?: { slot: string; assetId: string };
  /** Exclude incompatible assets during seeded random selection */
  excludeAssets?: Array<{ slot: string; assetIds: string[] }>;
}

/** 4. rules.json — Declarative compatibility & mutual-exclusion constraints */
export interface StyleRule {
  id: string;
  description: StyleLocalizedLabel;
  when: StyleRuleCondition;
  then: StyleRuleAction;
}

/** Complete canonical Style Package payload */
export interface StylePackage {
  manifest: StyleManifest;
  style: StyleDefinition;
  metadata: AssetMetadataEntry[];
  rules: StyleRule[];
  /** Map of assetKey -> clean SVG inner markup fragment (supports {{color.*}} tokens) */
  assets: Record<string, string>;
}

/** Runtime render input passed to the core compiler */
export interface StyleRenderOptions {
  seed?: string;
  paletteId?: string;
  slotOverrides?: Record<string, string>;
  colorOverrides?: Record<string, string>;
  strokeWidthOverride?: number;
  /** Optional debug filter: hide specific Z-plane layer IDs */
  disabledLayerIds?: string[];
  /** Optional unique ID prefix for clipPath/gradient isolation */
  idScope?: string;
}

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  severity: ValidationSeverity;
  code: string;
  path: string;
  message: StyleLocalizedLabel;
}

export interface StyleValidationReport {
  valid: boolean;
  errorCount: number;
  warningCount: number;
  issues: ValidationIssue[];
  stats: {
    layerCount: number;
    slotCount: number;
    assetEntryCount: number;
    svgFragmentCount: number;
    ruleCount: number;
  };
}

export interface TriggeredRuleRecord {
  ruleId: string;
  description: StyleLocalizedLabel;
  summary: StyleLocalizedLabel;
}

export interface AssembledLayerRecord {
  layerId: string;
  zIndex: number;
  label: StyleLocalizedLabel;
  sliceCount: number;
  slotIds: string[];
  disabled: boolean;
}

export interface CompiledStyleResult {
  svg: string;
  seed: string;
  paletteId: string;
  resolvedColors: Record<string, string>;
  resolvedSlots: Record<string, string>;
  hiddenSlots: string[];
  triggeredRules: TriggeredRuleRecord[];
  assembledLayers: AssembledLayerRecord[];
  validation: StyleValidationReport;
}
