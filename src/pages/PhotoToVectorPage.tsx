import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Columns3,
  Copy,
  Download,
  History,
  Loader2,
  Pin,
  Play,
  RefreshCw,
  SlidersHorizontal,
  SplitSquareHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { BeforeAfterVectorSlider } from '../components/photo-to-vector/BeforeAfterVectorSlider';
import { useI18n } from '../hooks/useI18n';
import type { ArtEngineId, FigureCharacter } from '../packages/character-data/types';
import { ART_ENGINE_LIST } from '../packages/character-engine';
import {
  SAMPLE_SPECIMENS,
  VECTOR_ROUTE_ORDER,
  createThumbnailDataUrl,
  defaultVectorHistoryRepository,
  photoToVectorRegistry,
  renderSampleSpecimenInput,
  runVectorStrategiesBatch,
  scopeVectorSvgIds,
  triggerPngFileDownload,
  triggerSvgFileDownload,
  type AiSemanticStylePreset,
  type VectorConversionInput,
  type VectorConversionResult,
  type VectorHistoryRecord,
  type VectorHistoryRepository,
  type VectorRouteId,
  type VectorRouteOptionsMap,
} from '../packages/photo-to-vector-engine';

interface PhotoToVectorPageProps {
  historyRepository?: VectorHistoryRepository;
  onImportRigCharacter: (character: FigureCharacter) => void;
}

type StageViewMode = 'compare-all' | 'inspect-split' | 'inspect-code';
type LeftRailTab = 'controls' | 'history';
type RouteRuntimeStatus = 'idle' | 'running' | 'success' | 'error';

const ALLOWED_FILE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

const ROUTE_DISPLAY_COPY: Record<
  VectorRouteId,
  {
    index: string;
    name: { zh: string; en: string };
    short: { zh: string; en: string };
    tagline: { zh: string; en: string };
    idleHint: { zh: string; en: string };
    runningHint: { zh: string; en: string };
  }
> = {
  trace: {
    index: '01',
    name: { zh: '算法描摹', en: 'Bitmap Trace' },
    short: { zh: '描摹', en: 'Trace' },
    tagline: { zh: '忠实还原构图与色块 · 毫秒本地出图', en: 'High spatial fidelity · Instant local' },
    idleHint: {
      zh: '按色阶聚类自动拟合贝塞尔路径，最忠实还原原图构图。',
      en: 'Quantizes colors and fits smooth Bezier contours locally with high fidelity.',
    },
    runningHint: { zh: '正在量化色阶并拟合曲线…', en: 'Tracing smooth Bezier contours…' },
  },
  aiSemantic: {
    index: '02',
    name: { zh: '语义重绘', en: 'Semantic Redraw' },
    short: { zh: '语义', en: 'Semantic' },
    tagline: { zh: '路径极简干净 · 可切换四种插画画风', en: 'Clean editable layers · 4 styles' },
    idleHint: {
      zh: '理解画面主体与构图后以分层精简路径重新绘制，适合二次编辑。',
      en: 'Interprets the subject and synthesizes clean art-directed SVG layers.',
    },
    runningHint: { zh: '正在理解主体并重绘矢量图层…', en: 'Synthesizing layered vector art…' },
  },
  photoToRig: {
    index: '03',
    name: { zh: '积木角色', en: 'Character Rig' },
    short: { zh: '积木', en: 'Rig' },
    tagline: { zh: '人像转可编辑角色 · 一键载入创作台', en: 'Editable figure · Creator handoff' },
    idleHint: {
      zh: '识别人像发型、五官与穿搭并装配为角色积木，可直接进创作台换装调姿。',
      en: 'Maps portrait traits onto modular character parts ready for live editing.',
    },
    runningHint: { zh: '正在识别五官与穿搭积木…', en: 'Mapping portrait traits to rig…' },
  },
};

const SEMANTIC_STYLE_OPTIONS: Array<{
  id: AiSemanticStylePreset;
  zh: string;
  en: string;
}> = [
  { id: 'flat-editorial', zh: '极简扁平', en: 'Flat Editorial' },
  { id: 'ligne-claire', zh: '经典清线', en: 'Ligne Claire' },
  { id: 'fashion-sketch', zh: '时装插画', en: 'Fashion Sketch' },
  { id: 'geometric-emblem', zh: '几何徽章', en: 'Geometric Emblem' },
];

const DETAIL_LEVEL_OPTIONS: Array<{
  id: 'minimal' | 'balanced' | 'rich';
  zh: string;
  en: string;
}> = [
  { id: 'minimal', zh: '极简', en: 'Minimal' },
  { id: 'balanced', zh: '均衡', en: 'Balanced' },
  { id: 'rich', zh: '丰富', en: 'Rich' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

function readUploadedImage(file: File): Promise<VectorConversionInput> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_FILE_MIMES.has(file.type)) {
      reject(new Error('仅支持 PNG、JPG 或 WebP 格式的图片。'));
      return;
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      reject(new Error('图片大小需控制在 6MB 以内。'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('图片读取失败，请重试。'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        resolve({
          imageDataUrl: dataUrl,
          mimeType: file.type,
          sourceName: file.name || 'uploaded-image.png',
          width: img.naturalWidth || 400,
          height: img.naturalHeight || 400,
        });
      };
      img.onerror = () => reject(new Error('无法解析该图片文件，请更换图片。'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('读取本地图片失败。'));
    reader.readAsDataURL(file);
  });
}

export const PhotoToVectorPage: React.FC<PhotoToVectorPageProps> = ({
  historyRepository = defaultVectorHistoryRepository,
  onImportRigCharacter,
}) => {
  const { locale } = useI18n();
  const isZh = locale === 'zh';

  // 预渲染内置 3 套测试样本缩略图，避免文字挤压裁切，提供所见即所得选择体验
  const specimenPreviews = useMemo(
    () =>
      SAMPLE_SPECIMENS.map((spec) => ({
        spec,
        input: renderSampleSpecimenInput(spec.id),
      })),
    []
  );

  const [sourceInput, setSourceInput] = useState<VectorConversionInput | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [leftTab, setLeftTab] = useState<LeftRailTab>('controls');
  const [activeParamRoute, setActiveParamRoute] = useState<VectorRouteId>('trace');
  const [optionsMap, setOptionsMap] = useState<VectorRouteOptionsMap>(() =>
    photoToVectorRegistry.getDefaultOptionsMap()
  );

  const [stageMode, setStageMode] = useState<StageViewMode>('compare-all');
  const [inspectRouteId, setInspectRouteId] = useState<VectorRouteId>('trace');

  const [routeStatus, setRouteStatus] = useState<Record<VectorRouteId, RouteRuntimeStatus>>({
    trace: 'idle',
    aiSemantic: 'idle',
    photoToRig: 'idle',
  });
  const [results, setResults] = useState<Partial<Record<VectorRouteId, VectorConversionResult>>>({});
  const [routeErrors, setRouteErrors] = useState<Partial<Record<VectorRouteId, string>>>({});

  const [historyList, setHistoryList] = useState<VectorHistoryRecord[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [exportingPngRoute, setExportingPngRoute] = useState<VectorRouteId | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let mounted = true;
    historyRepository.list().then((items) => {
      if (mounted) setHistoryList(items);
    });
    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, [historyRepository]);

  const isAnyRunning = VECTOR_ROUTE_ORDER.some((id) => routeStatus[id] === 'running');
  const completedRoutes = VECTOR_ROUTE_ORDER.filter((id) => Boolean(results[id]));
  const hasAnyResult = completedRoutes.length > 0;

  const handleSelectSource = (nextInput: VectorConversionInput) => {
    abortRef.current?.abort();
    setUploadError(null);
    setSourceInput(nextInput);
    setActiveHistoryId(null);
    setResults({});
    setRouteErrors({});
    setRouteStatus({ trace: 'idle', aiSemantic: 'idle', photoToRig: 'idle' });
    setStageMode('compare-all');
    setLeftTab('controls');
  };

  const handleFilesSelected = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    try {
      const parsed = await readUploadedImage(file);
      handleSelectSource(parsed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : '图片加载失败。');
    }
  };

  const persistSnapshot = async (
    input: VectorConversionInput,
    mergedResults: Partial<Record<VectorRouteId, VectorConversionResult>>,
    mergedErrors: Partial<Record<VectorRouteId, string>>
  ) => {
    if (Object.keys(mergedResults).length === 0) return;
    const thumbnailDataUrl = await createThumbnailDataUrl(input.imageDataUrl, 180);
    const recordId = activeHistoryId ?? `p2v-${Date.now().toString(36)}`;
    const record: VectorHistoryRecord = {
      id: recordId,
      createdAt: new Date().toISOString(),
      sourceName: input.sourceName,
      thumbnailDataUrl,
      width: input.width,
      height: input.height,
      results: mergedResults,
      errors: Object.keys(mergedErrors).length > 0 ? mergedErrors : undefined,
    };
    await historyRepository.save(record);
    setActiveHistoryId(recordId);
    setHistoryList(await historyRepository.list());
  };

  const executeRoutes = async (targetRoutes: VectorRouteId[]) => {
    if (!sourceInput) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const nextResults: Partial<Record<VectorRouteId, VectorConversionResult>> = { ...results };
    const nextErrors: Partial<Record<VectorRouteId, string>> = { ...routeErrors };

    setRouteStatus((prev) => {
      const copy = { ...prev };
      for (const id of targetRoutes) copy[id] = 'running';
      return copy;
    });
    setRouteErrors((prev) => {
      const copy = { ...prev };
      for (const id of targetRoutes) delete copy[id];
      return copy;
    });

    await runVectorStrategiesBatch(
      sourceInput,
      targetRoutes,
      optionsMap,
      {
        onRouteSettled: (outcome) => {
          if (controller.signal.aborted) return;
          if (outcome.status === 'success' && outcome.result) {
            nextResults[outcome.routeId] = outcome.result;
            delete nextErrors[outcome.routeId];
            setResults((prev) => ({ ...prev, [outcome.routeId]: outcome.result }));
            setRouteStatus((prev) => ({ ...prev, [outcome.routeId]: 'success' }));
            setInspectRouteId((prev) => (nextResults[prev] ? prev : outcome.routeId));
          } else {
            const errMsg = outcome.error || '转换失败';
            nextErrors[outcome.routeId] = errMsg;
            setRouteErrors((prev) => ({ ...prev, [outcome.routeId]: errMsg }));
            setRouteStatus((prev) => ({ ...prev, [outcome.routeId]: 'error' }));
          }
        },
      },
      controller.signal
    );

    if (!controller.signal.aborted) {
      await persistSnapshot(sourceInput, nextResults, nextErrors);
    }
  };

  const handleRestoreHistory = (record: VectorHistoryRecord) => {
    abortRef.current?.abort();
    setUploadError(null);
    setSourceInput({
      imageDataUrl: record.thumbnailDataUrl,
      mimeType: 'image/jpeg',
      sourceName: record.sourceName,
      width: record.width,
      height: record.height,
    });
    setActiveHistoryId(record.id);
    setResults(record.results);
    setRouteErrors(record.errors ?? {});
    setRouteStatus({
      trace: record.results.trace ? 'success' : record.errors?.trace ? 'error' : 'idle',
      aiSemantic: record.results.aiSemantic
        ? 'success'
        : record.errors?.aiSemantic
          ? 'error'
          : 'idle',
      photoToRig: record.results.photoToRig
        ? 'success'
        : record.errors?.photoToRig
          ? 'error'
          : 'idle',
    });
    const firstDone = VECTOR_ROUTE_ORDER.find((id) => Boolean(record.results[id]));
    if (firstDone) setInspectRouteId(firstDone);
    setStageMode('compare-all');
  };

  const handleTogglePinHistory = async (id: string) => {
    await historyRepository.togglePin(id);
    setHistoryList(await historyRepository.list());
  };

  const handleDeleteHistory = async (id: string) => {
    await historyRepository.remove(id);
    if (activeHistoryId === id) setActiveHistoryId(null);
    setHistoryList(await historyRepository.list());
  };

  const handleClearHistory = async () => {
    await historyRepository.clear();
    setActiveHistoryId(null);
    setHistoryList([]);
  };

  const handleDownloadPng = async (res: VectorConversionResult) => {
    setExportingPngRoute(res.routeId);
    try {
      const baseName = `${sourceInput?.sourceName.replace(/\.[^.]+$/, '') || 'vector'}-${res.routeId}`;
      await triggerPngFileDownload(res.svg, res.viewBox, baseName, 3);
    } finally {
      setExportingPngRoute(null);
    }
  };

  const handleCopySvgCode = async (svg: string) => {
    try {
      await navigator.clipboard.writeText(svg);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const openSplitInspect = (routeId: VectorRouteId) => {
    setInspectRouteId(routeId);
    setStageMode('inspect-split');
  };

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      className="hidden"
      onChange={(e) => {
        void handleFilesSelected(e.target.files);
        e.target.value = '';
      }}
    />
  );

  /* ==================== 状态一：零干扰引导舞台（未选图时居中聚焦上传与样本） ==================== */
  if (!sourceInput) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-58px)] max-w-[1040px] flex-col justify-center px-6 py-10">
        {hiddenFileInput}

        <div className="text-center">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
            {isZh ? '图转矢量' : 'Photo to Vector'}
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            {isZh
              ? '上传一张图片，同步对比「算法描摹」「语义重绘」「积木角色」三种矢量生成路线，自由挑选最适合你的方案。'
              : 'Upload one image to compare Bitmap Trace, Semantic Redraw, and Character Rig mapping side by side.'}
          </p>
        </div>

        {/* 核心拖拽上传画布 */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            void handleFilesSelected(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-7 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 transition-colors cursor-pointer ${
            isDragOver
              ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/45'
              : 'border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] hover:border-[var(--ink-primary)]'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-4 text-base font-semibold text-[var(--ink-primary)]">
            {isZh ? '点击选择图片，或直接拖拽到这里' : 'Drop an image here or click to upload'}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {isZh ? '支持 PNG / JPG / WebP · 大小不超过 6MB' : 'PNG, JPG, or WebP · Max 6 MB'}
          </p>
          {uploadError && (
            <p className="mt-3 text-xs font-medium text-[var(--accent-vermilion)]">{uploadError}</p>
          )}
        </div>

        {/* 所见即所得：内置三套真实缩略图测试样本 */}
        <div className="mt-8">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>{isZh ? '或直接用测试样本体验三路线对比' : 'Or start with a benchmark specimen'}</span>
            <span>{isZh ? '点击即进入工作台' : 'Click to open studio'}</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {specimenPreviews.map(({ spec, input }) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleSelectSource(input)}
                className="group flex items-center gap-3.5 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3 text-left transition-all hover:border-[var(--ink-primary)] hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--paper-rule)] bg-[#EFECE4]">
                  <img
                    src={input.imageDataUrl}
                    alt={spec.label[locale]}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)] transition-colors">
                    {spec.label[locale]}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                    {spec.category[locale]}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 若存在历史记录，提供安静的快捷恢复条 */}
        {historyList.length > 0 && (
          <div className="mt-8 border-t border-[var(--paper-rule)] pt-5">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                {isZh ? `最近转换历史（${historyList.length}）` : `Recent Conversions (${historyList.length})`}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {historyList.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRestoreHistory(item)}
                  className="flex items-center gap-2.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-2 text-left transition-colors hover:border-[var(--ink-primary)] cursor-pointer min-w-0"
                >
                  <img
                    src={item.thumbnailDataUrl}
                    alt={item.sourceName}
                    className="h-10 w-10 shrink-0 rounded border border-[var(--paper-rule)] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                      {item.sourceName}
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                      {VECTOR_ROUTE_ORDER.filter((id) => Boolean(item.results[id])).length}/3{' '}
                      {isZh ? '路线' : 'routes'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ==================== 状态二：锁屏两栏聚焦评测工作台（左控制栈 + 右核心对比舞台） ==================== */
  const inspectedResult = results[inspectRouteId];
  const inspectedCopy = ROUTE_DISPLAY_COPY[inspectRouteId];

  return (
    <div className="bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
      {hiddenFileInput}

      <div className="mx-auto flex max-w-[1440px] flex-col lg:h-[calc(100vh-58px)] lg:flex-row lg:overflow-hidden">
        {/* ==================== 左侧对接控制栏（源图 + 按需展开的单路线参数 / 历史记录） ==================== */}
        <aside className="flex w-full shrink-0 flex-col border-b border-[var(--paper-rule)] bg-[var(--paper-surface)] lg:w-[296px] xl:w-[312px] lg:border-b-0 lg:border-r lg:min-h-0">
          {/* 顶部双标签：源图与参数 | 历史记录 */}
          <div className="flex shrink-0 border-b border-[var(--paper-rule)] px-4">
            <button
              type="button"
              onClick={() => setLeftTab('controls')}
              className={`relative mr-5 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                leftTab === 'controls'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isZh ? '源图与参数' : 'Source & Params'}
              {leftTab === 'controls' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-vermilion)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('history')}
              className={`relative py-3 text-xs font-semibold transition-colors cursor-pointer ${
                leftTab === 'history'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isZh ? `历史记录` : 'History'}
              {historyList.length > 0 && (
                <span className="ml-1 font-mono text-[11px] text-[var(--ink-muted)]">
                  {historyList.length}
                </span>
              )}
              {leftTab === 'history' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-vermilion)]" />
              )}
            </button>
          </div>

          {leftTab === 'controls' ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* 1. 源图预览卡片（支持点击/拖拽直接替换） */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {isZh ? '当前源图' : 'Source Image'}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-medium text-[var(--accent-vermilion)] hover:underline cursor-pointer"
                  >
                    {isZh ? '更换图片' : 'Replace'}
                  </button>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    void handleFilesSelected(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-2 overflow-hidden rounded-xl border transition-colors cursor-pointer ${
                    isDragOver
                      ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/35'
                      : 'border-[var(--paper-rule-strong)] bg-[#EFECE4] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex h-40 w-full items-center justify-center p-2.5">
                    <img
                      src={sourceInput.imageDataUrl}
                      alt={sourceInput.sourceName}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-3 py-2 text-[11px]">
                    <span className="truncate font-medium text-[var(--ink-primary)]">
                      {sourceInput.sourceName}
                    </span>
                    <span className="shrink-0 font-mono text-[var(--ink-muted)] tabular-nums">
                      {sourceInput.width}×{sourceInput.height}
                    </span>
                  </div>
                </div>

                {uploadError && (
                  <p className="mt-2 text-xs text-[var(--accent-vermilion)]">{uploadError}</p>
                )}

                {/* 样本小缩略图条：所见即所得 1 秒切图 */}
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                    {isZh ? '样本' : 'Samples'}
                  </span>
                  <div className="flex flex-1 items-center gap-1.5">
                    {specimenPreviews.map(({ spec, input }) => {
                      const active = sourceInput.sourceName === `${spec.label.zh}.png`;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          title={spec.label[locale]}
                          onClick={() => handleSelectSource(input)}
                          className={`h-10 w-10 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--accent-vermilion)] ring-1 ring-[var(--accent-vermilion)]'
                              : 'border-[var(--paper-rule-strong)] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={input.imageDataUrl}
                            alt={spec.label[locale]}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2. 渐进式单路线参数微调（按需切页，避免冗长表单） */}
              <div className="border-t border-[var(--paper-rule)] pt-4 space-y-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
                  <span>{isZh ? '路线参数微调' : 'Route Parameters'}</span>
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-1">
                  {VECTOR_ROUTE_ORDER.map((rid) => {
                    const active = activeParamRoute === rid;
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => setActiveParamRoute(rid)}
                        className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--ink-primary)] text-white'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {ROUTE_DISPLAY_COPY[rid].short[locale]}
                      </button>
                    );
                  })}
                </div>

                {activeParamRoute === 'trace' && (
                  <div className="space-y-3">
                    <label className="block space-y-1.5">
                      <span className="flex justify-between text-xs text-[var(--ink-secondary)]">
                        <span>{isZh ? '色彩数量' : 'Color Count'}</span>
                        <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                          {optionsMap.trace.colorCount}
                        </span>
                      </span>
                      <input
                        type="range"
                        min={4}
                        max={16}
                        step={1}
                        value={optionsMap.trace.colorCount}
                        onChange={(e) =>
                          setOptionsMap((prev) => ({
                            ...prev,
                            trace: { ...prev.trace, colorCount: Number(e.target.value) },
                          }))
                        }
                        className="h-1.5 w-full accent-[var(--accent-vermilion)] cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="flex justify-between text-xs text-[var(--ink-secondary)]">
                        <span>{isZh ? '线条平滑度' : 'Curve Smoothness'}</span>
                        <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                          {optionsMap.trace.smoothness.toFixed(1)}
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.5}
                        max={3.0}
                        step={0.1}
                        value={optionsMap.trace.smoothness}
                        onChange={(e) =>
                          setOptionsMap((prev) => ({
                            ...prev,
                            trace: { ...prev.trace, smoothness: Number(e.target.value) },
                          }))
                        }
                        className="h-1.5 w-full accent-[var(--accent-vermilion)] cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] cursor-pointer">
                      <span>{isZh ? '色块墨线勾边' : 'Ink Contour Outline'}</span>
                      <input
                        type="checkbox"
                        checked={optionsMap.trace.includeOutline}
                        onChange={(e) =>
                          setOptionsMap((prev) => ({
                            ...prev,
                            trace: { ...prev.trace, includeOutline: e.target.checked },
                          }))
                        }
                        className="accent-[var(--accent-vermilion)]"
                      />
                    </label>
                  </div>
                )}

                {activeParamRoute === 'aiSemantic' && (
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        {isZh ? '目标插画画风' : 'Illustration Style'}
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {SEMANTIC_STYLE_OPTIONS.map((opt) => {
                          const active = optionsMap.aiSemantic.stylePreset === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setOptionsMap((prev) => ({
                                  ...prev,
                                  aiSemantic: { ...prev.aiSemantic, stylePreset: opt.id },
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                                  : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {isZh ? opt.zh : opt.en}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        {isZh ? '路径精细度' : 'Detail Density'}
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-1">
                        {DETAIL_LEVEL_OPTIONS.map((lvl) => {
                          const active = optionsMap.aiSemantic.detailLevel === lvl.id;
                          return (
                            <button
                              key={lvl.id}
                              type="button"
                              onClick={() =>
                                setOptionsMap((prev) => ({
                                  ...prev,
                                  aiSemantic: { ...prev.aiSemantic, detailLevel: lvl.id },
                                }))
                              }
                              className={`rounded-md py-1 text-xs font-medium cursor-pointer ${
                                active
                                  ? 'bg-[var(--ink-primary)] text-white'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {isZh ? lvl.zh : lvl.en}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {activeParamRoute === 'photoToRig' && (
                  <div className="space-y-2.5">
                    <div className="text-xs text-[var(--ink-secondary)]">
                      {isZh ? '目标角色画风' : 'Character Art Style'}
                    </div>
                    <div className="space-y-1.5">
                      {ART_ENGINE_LIST.map((engine) => {
                        const active = optionsMap.photoToRig.artEngine === engine.id;
                        return (
                          <button
                            key={engine.id}
                            type="button"
                            onClick={() =>
                              setOptionsMap((prev) => ({
                                ...prev,
                                photoToRig: { artEngine: engine.id as ArtEngineId },
                              }))
                            }
                            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                              active
                                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                                : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
                            }`}
                          >
                            <span className="font-medium">{engine.label[locale]}</span>
                            <span
                              className={`text-[10px] ${
                                active ? 'text-white/75' : 'text-[var(--ink-muted)]'
                              }`}
                            >
                              {engine.proportionsBadge[locale]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 调完单路线参数可直接单跑该路线 */}
                <button
                  type="button"
                  disabled={routeStatus[activeParamRoute] === 'running'}
                  onClick={() => void executeRoutes([activeParamRoute])}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] disabled:opacity-45 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      routeStatus[activeParamRoute] === 'running' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {isZh
                      ? `仅运行「${ROUTE_DISPLAY_COPY[activeParamRoute].name.zh}」`
                      : `Run ${ROUTE_DISPLAY_COPY[activeParamRoute].name.en} Only`}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* 左侧标签 2：历史记录（无需滚动整页，随时点击即回放） */
            <div className="flex flex-1 flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {historyList.length === 0 ? (
                  <div className="py-12 px-4 text-center text-xs leading-relaxed text-[var(--ink-muted)]">
                    {isZh
                      ? '完成转换后，每次对比结果都会自动保留在这里，方便随时回看。'
                      : 'Completed conversions will appear here for instant reload.'}
                  </div>
                ) : (
                  historyList.map((item) => {
                    const isSelected = activeHistoryId === item.id;
                    const count = VECTOR_ROUTE_ORDER.filter((id) => Boolean(item.results[id])).length;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleRestoreHistory(item)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/35'
                            : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] hover:border-[var(--paper-rule-strong)]'
                        }`}
                      >
                        <img
                          src={item.thumbnailDataUrl}
                          alt={item.sourceName}
                          className="h-12 w-12 shrink-0 rounded-lg border border-[var(--paper-rule)] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                            {item.sourceName}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--ink-muted)] tabular-nums">
                            {isZh ? `${count}/3 路线已生成` : `${count}/3 completed`}
                          </div>
                        </div>
                        <div className="flex flex-col gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleTogglePinHistory(item.id);
                            }}
                            title={isZh ? '置顶' : 'Pin'}
                            className={`rounded p-1 cursor-pointer ${
                              item.pinned
                                ? 'text-[var(--accent-vermilion)]'
                                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteHistory(item.id);
                            }}
                            title={isZh ? '删除' : 'Delete'}
                            className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {historyList.length > 0 && (
                <div className="shrink-0 border-t border-[var(--paper-rule)] px-4 py-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleClearHistory()}
                    className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                  >
                    {isZh ? '清空全部历史' : 'Clear All'}
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* ==================== 右侧核心对比舞台（首屏完整可见，主按钮始终置顶） ==================== */}
        <section
          aria-label={isZh ? '矢量转换对比舞台' : 'Vectorization comparison stage'}
          className="flex min-w-0 flex-1 flex-col lg:min-h-0"
        >
          {/* 顶部单行指挥栏：视图模式 + 核心行动按钮始终在首屏 */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              {/* 视图切换器：无结果时禁用深检视图，杜绝空洞占位 */}
              <div className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setStageMode('compare-all')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    stageMode === 'compare-all'
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '三路对比' : 'Compare 3'}</span>
                </button>
                <button
                  type="button"
                  disabled={!hasAnyResult}
                  onClick={() => setStageMode('inspect-split')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    stageMode === 'inspect-split'
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <SplitSquareHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '滑块对比' : 'Split'}</span>
                </button>
                <button
                  type="button"
                  disabled={!hasAnyResult}
                  onClick={() => setStageMode('inspect-code')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    stageMode === 'inspect-code'
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '源码' : 'SVG'}</span>
                </button>
              </div>

              {/* 仅在滑块/源码模式下显示路线切换 */}
              {stageMode !== 'compare-all' && (
                <div className="inline-flex items-center gap-1 border-l border-[var(--paper-rule)] pl-3">
                  {VECTOR_ROUTE_ORDER.map((rid) => {
                    const ready = Boolean(results[rid]);
                    const active = inspectRouteId === rid;
                    return (
                      <button
                        key={rid}
                        type="button"
                        disabled={!ready}
                        onClick={() => setInspectRouteId(rid)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {ROUTE_DISPLAY_COPY[rid].name[locale]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 右侧主 CTA：一键三路并行对比 */}
            <div className="flex items-center gap-2 shrink-0">
              {isAnyRunning && (
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setRouteStatus((prev) => ({
                      trace: prev.trace === 'running' ? 'idle' : prev.trace,
                      aiSemantic: prev.aiSemantic === 'running' ? 'idle' : prev.aiSemantic,
                      photoToRig: prev.photoToRig === 'running' ? 'idle' : prev.photoToRig,
                    }));
                  }}
                  className="rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {isZh ? '中止' : 'Stop'}
                </button>
              )}
              <button
                type="button"
                disabled={isAnyRunning}
                onClick={() => void executeRoutes([...VECTOR_ROUTE_ORDER])}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-vermilion-hover)] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {isAnyRunning ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>{isZh ? '三路转换中…' : 'Converting…'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>
                      {hasAnyResult
                        ? isZh
                          ? '重新三路对比'
                          : 'Re-run All 3'
                        : isZh
                          ? '开始三路对比'
                          : 'Run All 3 Routes'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 舞台主内容区 */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5">
            {/* 视图 1：三路并排画廊对比 */}
            {stageMode === 'compare-all' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:h-full">
                {VECTOR_ROUTE_ORDER.map((rid) => {
                  const copy = ROUTE_DISPLAY_COPY[rid];
                  const status = routeStatus[rid];
                  const res = results[rid];
                  const err = routeErrors[rid];
                  const scopedPreview = res ? scopeVectorSvgIds(res.svg, `card-${rid}`) : '';

                  return (
                    <article
                      key={rid}
                      className="flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] lg:min-h-0"
                    >
                      {/* 极简标本头 */}
                      <div className="flex shrink-0 items-start justify-between gap-2 border-b border-[var(--paper-rule)] px-4 py-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[var(--accent-vermilion)]">
                              {copy.index}
                            </span>
                            <h2 className="truncate font-display text-sm font-semibold text-[var(--ink-primary)]">
                              {copy.name[locale]}
                            </h2>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                            {copy.tagline[locale]}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setLeftTab('controls');
                              setActiveParamRoute(rid);
                            }}
                            title={isZh ? '调节此路线参数' : 'Tune parameters'}
                            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)] cursor-pointer"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={status === 'running'}
                            onClick={() => void executeRoutes([rid])}
                            title={isZh ? '单独运行此路线' : 'Run this route'}
                            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${status === 'running' ? 'animate-spin' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* 矢量艺术展示区 */}
                      <div className="relative flex flex-1 min-h-[260px] items-center justify-center bg-[#EFECE4] p-3">
                        {status === 'running' ? (
                          <div className="flex flex-col items-center gap-2.5 px-4 text-center">
                            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-vermilion)]" />
                            <p className="text-xs font-medium text-[var(--ink-primary)]">
                              {copy.runningHint[locale]}
                            </p>
                          </div>
                        ) : status === 'error' ? (
                          <div className="space-y-3 px-5 text-center">
                            <p className="text-xs leading-relaxed text-[var(--accent-vermilion)]">
                              {err || (isZh ? '该路线转换失败' : 'Conversion failed')}
                            </p>
                            <button
                              type="button"
                              onClick={() => void executeRoutes([rid])}
                              className="rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer"
                            >
                              {isZh ? '重试' : 'Retry'}
                            </button>
                          </div>
                        ) : res ? (
                          <div
                            role="button"
                            tabIndex={0}
                            title={isZh ? '点击进入原图滑块对比' : 'Click for split compare'}
                            onClick={() => openSplitInspect(rid)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openSplitInspect(rid);
                              }
                            }}
                            className="flex h-full w-full items-center justify-center cursor-zoom-in [&>svg]:h-full [&>svg]:w-full [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:object-contain"
                            dangerouslySetInnerHTML={{ __html: scopedPreview }}
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-3 px-5 text-center">
                            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                              {copy.idleHint[locale]}
                            </p>
                            <button
                              type="button"
                              onClick={() => void executeRoutes([rid])}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] cursor-pointer"
                            >
                              <Play className="h-3 w-3" />
                              <span>{isZh ? '单独运行' : 'Run Route'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* 底部结果栏：有结果时才出现，保持空白态纯粹克制 */}
                      {res && (
                        <div className="shrink-0 border-t border-[var(--paper-rule)] px-3.5 py-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums truncate">
                              {res.metrics.pathCount} 路径 · {formatBytes(res.metrics.byteSize)} ·{' '}
                              {formatDuration(res.metrics.durationMs)}
                            </div>
                            {res.palette.length > 0 && (
                              <div className="flex items-center gap-1 shrink-0">
                                {res.palette.slice(0, 5).map((hex) => (
                                  <span
                                    key={hex}
                                    title={hex}
                                    className="h-3 w-3 rounded-full border border-black/15"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => openSplitInspect(rid)}
                              className="rounded-md border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer"
                            >
                              {isZh ? '滑块对比' : 'Compare'}
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  triggerSvgFileDownload(
                                    res.svg,
                                    `${sourceInput.sourceName.replace(/\.[^.]+$/, '')}-${rid}`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                <span>SVG</span>
                              </button>
                              <button
                                type="button"
                                disabled={exportingPngRoute === rid}
                                onClick={() => void handleDownloadPng(res)}
                                className="inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                <span>PNG</span>
                              </button>
                            </div>
                          </div>

                          {res.rigCharacter && (
                            <button
                              type="button"
                              onClick={() => onImportRigCharacter(res.rigCharacter!)}
                              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-vermilion)] cursor-pointer"
                            >
                              <span>{isZh ? '载入角色创作台精修' : 'Edit in Character Creator'}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* 视图 2：原图 / 矢量 滑块细节对比 */}
            {stageMode === 'inspect-split' && inspectedResult && (
              <div className="mx-auto flex h-full max-w-4xl flex-col gap-4 rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-5">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                      {inspectedCopy.index} · {inspectedCopy.name[locale]}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {inspectedResult.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {inspectedResult.rigCharacter && (
                      <button
                        type="button"
                        onClick={() => onImportRigCharacter(inspectedResult.rigCharacter!)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-vermilion)] cursor-pointer"
                      >
                        <span>{isZh ? '载入角色创作台' : 'Open in Creator'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        triggerSvgFileDownload(
                          inspectedResult.svg,
                          `${sourceInput.sourceName.replace(/\.[^.]+$/, '')}-${inspectedResult.routeId}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>SVG</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportingPngRoute === inspectedResult.routeId}
                      onClick={() => void handleDownloadPng(inspectedResult)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0">
                  <BeforeAfterVectorSlider
                    originalDataUrl={sourceInput.imageDataUrl}
                    vectorSvg={inspectedResult.svg}
                    scopeKey={inspectedResult.routeId}
                    originalLabel={isZh ? '原始图片' : 'Original'}
                    vectorLabel={inspectedCopy.name[locale]}
                  />
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-rule)] pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[var(--ink-secondary)] tabular-nums">
                    <span>{inspectedResult.metrics.pathCount} 路径</span>
                    <span>{formatBytes(inspectedResult.metrics.byteSize)}</span>
                    <span>{inspectedResult.metrics.colorCount} 色阶</span>
                    <span>{formatDuration(inspectedResult.metrics.durationMs)}</span>
                  </div>

                  {inspectedResult.rigMatchedTraits &&
                    inspectedResult.rigMatchedTraits.length > 0 && (
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink-muted)]">
                        {inspectedResult.rigMatchedTraits.slice(0, 5).map((item) => (
                          <span key={`${item.label}-${item.value}`}>
                            {item.label}：{item.value}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* 视图 3：纯净 SVG 源码检视 */}
            {stageMode === 'inspect-code' && inspectedResult && (
              <div className="mx-auto flex h-full max-w-4xl flex-col gap-3 rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-5">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    {inspectedCopy.name[locale]} · viewBox=&quot;{inspectedResult.viewBox}&quot; ·{' '}
                    {formatBytes(inspectedResult.metrics.byteSize)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopySvgCode(inspectedResult.svg)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          <span>{isZh ? '已复制' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isZh ? '复制源码' : 'Copy SVG'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerSvgFileDownload(
                          inspectedResult.svg,
                          `${sourceInput.sourceName.replace(/\.[^.]+$/, '')}-${inspectedResult.routeId}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-vermilion)] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isZh ? '下载 SVG' : 'Download'}</span>
                    </button>
                  </div>
                </div>

                <pre className="flex-1 min-h-[340px] overflow-auto rounded-lg border border-[var(--paper-rule)] bg-[#1F1D1A] p-4 font-mono text-[11px] leading-relaxed text-[#EFEAE0] whitespace-pre-wrap break-all">
                  {inspectedResult.svg}
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
