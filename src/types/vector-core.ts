export interface ViewBoxSpec {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export interface Transform2D {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number; // degrees
  originX?: number;
  originY?: number;
}

export type ParameterType = 'number' | 'color' | 'enum' | 'boolean';

export interface ParameterSpec {
  key: string;
  label: string;
  type: ParameterType;
  defaultValue: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  description?: string;
}

export type ParameterValues = Record<string, number | string | boolean>;

export interface AnchorPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  rotation?: number;
  inheritRotation?: boolean;
  inheritScale?: boolean;
}

/**
 * A single logical VectorComponent may emit multiple non-continuous RenderFragments
 * placed into different global draw slots (e.g., hair-back vs hair-front, or
 * container-back vs container-front).
 */
export interface RenderFragment {
  id: string;
  slot: string;
  localOrder: number;
  label?: string;
  render: (params: ParameterValues) => string; // inner SVG markup in component local coordinates
}

export interface VectorComponentMetadata {
  author?: string;
  styleProfile?: string;
  version: string;
  tags: string[];
}

export interface VectorComponent {
  id: string;
  name: string;
  category: string;
  domain: string;
  viewBox: ViewBoxSpec;
  fragments: RenderFragment[];
  anchors: AnchorPoint[];
  parameters: ParameterSpec[];
  dependencies?: string[];
  metadata: VectorComponentMetadata;
}

export interface ComponentInstance {
  instanceId: string;
  componentId: string;
  label?: string;
  visible: boolean;
  parentInstanceId?: string;
  parentAnchorId?: string;
  selfAnchorId?: string;
  localTransform?: Partial<Transform2D>;
  parameterOverrides?: ParameterValues;
  slotOverrides?: Record<string, string>;
}

export interface AssemblyBlueprint {
  id: string;
  title: string;
  domain: string;
  viewBox: ViewBoxSpec;
  slotOrder: string[];
  globalParameters: ParameterValues;
  instances: ComponentInstance[];
  backgroundColor?: string;
}

export interface ResolvedAnchor {
  instanceId: string;
  anchorId: string;
  label: string;
  worldX: number;
  worldY: number;
  worldRotation: number;
}

export interface ResolvedDrawLayer {
  key: string;
  instanceId: string;
  componentId: string;
  componentName: string;
  fragmentId: string;
  fragmentLabel?: string;
  slot: string;
  slotIndex: number;
  localOrder: number;
  transformMatrixString: string;
  worldTransform: Transform2D;
  svgContent: string;
}

export interface AssembledVectorDocument {
  blueprintId: string;
  title: string;
  viewBox: ViewBoxSpec;
  backgroundColor?: string;
  layers: ResolvedDrawLayer[];
  anchors: ResolvedAnchor[];
  warnings: string[];
}

export type SvgAuditIssueCode =
  | 'missing_svg_root'
  | 'xml_syntax_error'
  | 'invalid_root_tag'
  | 'missing_viewbox_normalized'
  | 'removed_fixed_dimensions'
  | 'deep_nesting'
  | 'sanitized_unsafe_nodes';

export interface SvgAuditIssue {
  code: SvgAuditIssueCode;
  params?: Record<string, string | number>;
  fallbackMessage: string;
}

export interface SvgAuditReport {
  valid: boolean;
  viewBox: ViewBoxSpec | null;
  elementCount: number;
  pathCount: number;
  groupCount: number;
  maxNestingDepth: number;
  strippedUnsafeNodes: number;
  hasExplicitDimensions: boolean;
  complexityScore: 'clean' | 'moderate' | 'dense';
  issues: string[];
  issueEntries: SvgAuditIssue[];
  normalizedSvg: string;
  extractedPaths: Array<{ id: string; tag: string; dLength: number; fill: string | null; stroke: string | null }>;
}
