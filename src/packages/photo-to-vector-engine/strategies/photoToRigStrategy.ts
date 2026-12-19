import {
  getFlagshipCharacterForEngine,
  resolveRegionGroupForSubRegion,
} from '../../character-data';
import type {
  CharacterColorMap,
  CharacterPartsSelection,
  FigureCharacter,
  RegionId,
} from '../../character-data/types';
import {
  composeFigure,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  resolveArtEngineId,
  resolveSafePoseForEngine,
} from '../../character-engine';
import { sanitizeVectorSvg } from '../svgSanitizer';
import type {
  PhotoToRigRouteOptions,
  VectorConversionInput,
  VectorConversionResult,
  VectorConversionStrategy,
} from '../types';

const DEFAULT_PHOTO_TO_RIG_OPTIONS: PhotoToRigRouteOptions = {
  artEngine: 'editorial-fashion',
};

interface RigMapApiResponse {
  characterName?: string;
  regionId?: RegionId;
  summary?: string;
  parts?: Partial<CharacterPartsSelection>;
  colors?: Partial<CharacterColorMap>;
  matchedTraits?: Array<{ label: string; value: string }>;
  error?: string;
}

export const photoToRigStrategy: VectorConversionStrategy<'photoToRig'> = {
  id: 'photoToRig',
  meta: {
    id: 'photoToRig',
    code: 'ROUTE C',
    title: { zh: '人像积木参数映射', en: 'Photo-to-Character Rig' },
    shortTitle: { zh: '积木映射', en: 'Rig Mapping' },
    principle: {
      zh: '服务端视觉模型按 character-engine 资产目录结构化抽取发型、五官、服饰与配色参数，再由本地积木引擎实时拼装出图。',
      en: 'Server vision model extracts structured traits constrained to character-engine part IDs, then composes a live parametric figure locally.',
    },
    bestFor: {
      zh: '人像照片转为平台可控角色资产，支持一键载入「角色创作台」继续换装、换姿势、切六大画风与联动试衣。',
      en: 'Turning portraits into editable character assets that transfer directly into the Character Creator for styling and posing.',
    },
    executionMode: 'server-gemini-plus-rig',
    strengths: {
      fidelity: { zh: '语义映射（结构化风格化）', en: 'Semantic' },
      editability: { zh: '极强（可导入创作台全维度精修）', en: 'Maximum (Live Rig)' },
      speed: { zh: '数秒级（抽取 + 本地合成）', en: 'Few Seconds' },
    },
  },
  defaultOptions: DEFAULT_PHOTO_TO_RIG_OPTIONS,

  async convert(
    input: VectorConversionInput,
    options: PhotoToRigRouteOptions,
    signal?: AbortSignal
  ): Promise<VectorConversionResult> {
    const startedAt = performance.now();

    const response = await fetch('/api/photo-to-vector/rig-map', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        imageBase64: input.imageDataUrl,
        mimeType: input.mimeType,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as RigMapApiResponse;
    if (!response.ok) {
      throw new Error(payload.error || '人像积木参数映射失败，请稍后重试。');
    }

    const artEngine = resolveArtEngineId(options.artEngine);
    const base = getFlagshipCharacterForEngine(artEngine);

    const mergedParts: CharacterPartsSelection = {
      ...base.parts,
      ...(payload.parts ?? {}),
    };

    const safePose = resolveSafePoseForEngine(
      artEngine,
      mergedParts.pose,
      mergedParts.prop !== 'none'
    );
    const safeCheek =
      isFacialHairPart(mergedParts.cheek) && !isFacialHairAllowedForParts(mergedParts)
        ? 'none'
        : mergedParts.cheek;

    const finalParts: CharacterPartsSelection = {
      ...mergedParts,
      pose: safePose,
      cheek: safeCheek,
    };

    const finalColors: CharacterColorMap = {
      ...base.colors,
      ...(payload.colors ?? {}),
    };

    const regionId: RegionId = payload.regionId ?? base.regionId;
    const rigCharacter: FigureCharacter = {
      ...base,
      id: `p2v-rig-${Date.now().toString(36)}`,
      artEngine,
      regionId,
      regionGroup: resolveRegionGroupForSubRegion(regionId),
      name: payload.characterName?.trim() || '图转积木角色',
      role: `图转矢量映射 · ${input.sourceName.slice(0, 18)}`,
      updatedAt: new Date().toISOString(),
      parts: finalParts,
      customPose: null,
      colors: finalColors,
    };

    const composed = composeFigure(rigCharacter, {
      backdropColor: '#F5F2EA',
      showGuides: false,
      clipPrefix: `p2v-${Date.now().toString(36)}`,
    });

    const sanitized = sanitizeVectorSvg(composed.svg, composed.viewBoxString);
    if (!sanitized) {
      throw new Error('角色积木合成输出异常，未能生成合法 SVG。');
    }

    const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      routeId: 'photoToRig',
      svg: sanitized.svg,
      viewBox: sanitized.viewBox,
      palette: sanitized.palette,
      summary:
        payload.summary?.trim() ||
        `已映射至「${rigCharacter.name}」积木参数，可一键载入角色创作台继续精修。`,
      rigCharacter,
      rigMatchedTraits: Array.isArray(payload.matchedTraits) ? payload.matchedTraits : [],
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
