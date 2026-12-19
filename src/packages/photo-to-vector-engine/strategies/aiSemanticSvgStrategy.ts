import { sanitizeVectorSvg } from '../svgSanitizer';
import type {
  AiSemanticRouteOptions,
  VectorConversionInput,
  VectorConversionResult,
  VectorConversionStrategy,
} from '../types';

const DEFAULT_AI_SEMANTIC_OPTIONS: AiSemanticRouteOptions = {
  stylePreset: 'flat-editorial',
  detailLevel: 'balanced',
};

export const aiSemanticSvgStrategy: VectorConversionStrategy<'aiSemantic'> = {
  id: 'aiSemantic',
  meta: {
    id: 'aiSemantic',
    code: 'ROUTE B',
    title: { zh: '多模态语义直出 SVG', en: 'Multimodal Semantic SVG' },
    shortTitle: { zh: '语义直出', en: 'AI Semantic' },
    principle: {
      zh: '服务端视觉大模型理解构图与主体语义，按选定画风直接编排分层 <g> 与精简贝塞尔路径，经双端白名单净化渲染。',
      en: 'Server-side multimodal vision model interprets composition and synthesizes clean layered SVG paths, sanitized on both server and client.',
    },
    bestFor: {
      zh: '追求干净可编辑源码、画风重构（扁平/清线/时装插画/几何徽章），适合头像、海报与品牌图标二次创作。',
      en: 'Clean art-directed SVG code with low path count for avatars, editorial posters, and brand emblems.',
    },
    executionMode: 'server-gemini',
    strengths: {
      fidelity: { zh: '中高（艺术化语义提炼）', en: 'Medium-High' },
      editability: { zh: '高（语义分组 + 精简路径）', en: 'High' },
      speed: { zh: '数秒级（多模态推理）', en: 'Few Seconds' },
    },
  },
  defaultOptions: DEFAULT_AI_SEMANTIC_OPTIONS,

  async convert(
    input: VectorConversionInput,
    options: AiSemanticRouteOptions,
    signal?: AbortSignal
  ): Promise<VectorConversionResult> {
    const startedAt = performance.now();

    const response = await fetch('/api/photo-to-vector/semantic-svg', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        imageBase64: input.imageDataUrl,
        mimeType: input.mimeType,
        stylePreset: options.stylePreset,
        detailLevel: options.detailLevel,
        width: input.width,
        height: input.height,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      svg?: string;
      viewBox?: string;
      summary?: string;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(payload.error || '多模态语义直出请求失败，请稍后重试。');
    }

    // 双端纵深防御：客户端渲染前再次执行严格白名单净化
    const sanitized = sanitizeVectorSvg(payload.svg ?? '', payload.viewBox || '0 0 400 400');
    if (!sanitized) {
      throw new Error('返回内容未通过客户端安全 SVG 校验。');
    }

    const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      routeId: 'aiSemantic',
      svg: sanitized.svg,
      viewBox: sanitized.viewBox,
      palette: sanitized.palette,
      summary:
        typeof payload.summary === 'string' && payload.summary.trim()
          ? payload.summary.trim()
          : `语义直出 · ${sanitized.pathCount} 个矢量图元`,
      metrics: {
        durationMs,
        pathCount: sanitized.pathCount,
        elementCount: sanitized.elementCount,
        colorCount: sanitized.palette.length,
        byteSize: sanitized.byteSize,
      },
    };
  },
};
