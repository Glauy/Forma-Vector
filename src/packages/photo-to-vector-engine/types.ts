import type { ArtEngineId, FigureCharacter } from '../character-data/types';

/**
 * 图转矢量三条技术路线的唯一标识：
 * - trace:      Route A · 纯前端算法精准描摹（K-Means++ 色彩量化 + 轮廓追踪 + 贝塞尔平滑）
 * - aiSemantic: Route B · 多模态视觉语义直出 SVG（Gemini 视觉理解 + 分层矢量重绘）
 * - photoToRig: Route C · 人像积木参数映射（Gemini 结构化识别 -> character-engine 实时装配）
 */
export type VectorRouteId = 'trace' | 'aiSemantic' | 'photoToRig';

export const VECTOR_ROUTE_ORDER: readonly VectorRouteId[] = [
  'trace',
  'aiSemantic',
  'photoToRig',
] as const;

export type AiSemanticStylePreset =
  | 'flat-editorial'
  | 'ligne-claire'
  | 'fashion-sketch'
  | 'geometric-emblem';

export interface TraceRouteOptions {
  /** 色彩聚类数量（4 ~ 16） */
  colorCount: number;
  /** 路径抽稀与平滑强度（0.5 ~ 3.0，越大越极简顺滑） */
  smoothness: number;
  /** 是否在色块边缘叠加克制墨线轮廓 */
  includeOutline: boolean;
  /** 采样长边分辨率（96 ~ 192） */
  resolution: number;
}

export interface AiSemanticRouteOptions {
  /** 目标矢量插画语言 */
  stylePreset: AiSemanticStylePreset;
  /** 细节精细度 */
  detailLevel: 'minimal' | 'balanced' | 'rich';
}

export interface PhotoToRigRouteOptions {
  /** 映射落地到 character-engine 的目标基础画风 */
  artEngine: ArtEngineId;
}

export interface VectorRouteOptionsMap {
  trace: TraceRouteOptions;
  aiSemantic: AiSemanticRouteOptions;
  photoToRig: PhotoToRigRouteOptions;
}

export interface VectorConversionInput {
  /** 完整 Data URL（data:image/...;base64,...） */
  imageDataUrl: string;
  /** MIME 类型（仅允许 image/png, image/jpeg, image/webp） */
  mimeType: string;
  /** 原始文件名或样本名称 */
  sourceName: string;
  /** 原图宽度（px） */
  width: number;
  /** 原图高度（px） */
  height: number;
}

export interface VectorConversionMetrics {
  /** 耗时（ms） */
  durationMs: number;
  /** 矢量图元路径数（path/circle/ellipse/rect/polygon 等） */
  pathCount: number;
  /** 总 SVG 元素节点数 */
  elementCount: number;
  /** 提取到的不重复色彩数 */
  colorCount: number;
  /** SVG 源码字节数 */
  byteSize: number;
}

export interface VectorConversionResult {
  routeId: VectorRouteId;
  /** 严格净化后的完整 <svg ...>...</svg> 字符串 */
  svg: string;
  /** 规范化 viewBox 字符串（例如 "0 0 400 400"） */
  viewBox: string;
  /** 量化评测指标 */
  metrics: VectorConversionMetrics;
  /** 提取到的主色板（十六进制色值列表） */
  palette: string[];
  /** 本次转换的简短说明或 AI 视觉理解摘要 */
  summary: string;
  /** Route C 专属：映射生成的可编辑角色对象，可直接导入「角色创作台」继续精修 */
  rigCharacter?: FigureCharacter;
  /** Route C 专属：识别出的部位特征标签摘要 */
  rigMatchedTraits?: Array<{ label: string; value: string }>;
}

export interface VectorRouteMeta {
  id: VectorRouteId;
  code: string;
  title: { zh: string; en: string };
  shortTitle: { zh: string; en: string };
  principle: { zh: string; en: string };
  bestFor: { zh: string; en: string };
  executionMode: 'local-canvas' | 'server-gemini' | 'server-gemini-plus-rig';
  /** 三维定性定位，供评测参考 */
  strengths: {
    fidelity: { zh: string; en: string };
    editability: { zh: string; en: string };
    speed: { zh: string; en: string };
  };
}

/**
 * 策略模式核心契约（Strategy Pattern）：
 * 三条路线完全实现同一异步接口，上层编排器与 UI 与具体实现解耦。
 */
export interface VectorConversionStrategy<K extends VectorRouteId = VectorRouteId> {
  readonly id: K;
  readonly meta: VectorRouteMeta;
  readonly defaultOptions: VectorRouteOptionsMap[K];
  convert(
    input: VectorConversionInput,
    options: VectorRouteOptionsMap[K],
    signal?: AbortSignal
  ): Promise<VectorConversionResult>;
}

export interface RouteExecutionOutcome {
  routeId: VectorRouteId;
  status: 'success' | 'error';
  result?: VectorConversionResult;
  error?: string;
}

export interface VectorHistoryRecord {
  id: string;
  createdAt: string;
  sourceName: string;
  /** 压缩后的原图缩略图 Data URL，便于在历史区预览并控制存储体积 */
  thumbnailDataUrl: string;
  width: number;
  height: number;
  pinned?: boolean;
  /** 本次运行中成功沉淀的路线结果（支持单路或三路同图对比快照） */
  results: Partial<Record<VectorRouteId, VectorConversionResult>>;
  /** 记录单条路线执行失败时的简短原因，便于复盘 */
  errors?: Partial<Record<VectorRouteId, string>>;
}

/**
 * 历史记录仓储契约（Repository Pattern）：
 * 当前默认使用 LocalStorageVectorHistoryRepository；
 * 未来接入云端 Firestore 时仅需替换适配器，UI 与引擎零改动。
 */
export interface VectorHistoryRepository {
  readonly adapterName: string;
  list(): Promise<VectorHistoryRecord[]>;
  save(record: VectorHistoryRecord): Promise<void>;
  togglePin(id: string): Promise<VectorHistoryRecord | null>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}
