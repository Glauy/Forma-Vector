import React, { useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import {
  CATEGORY_MANIFEST,
  PARTS_BY_CATEGORY,
  buildThumbnailPreviewCharacter,
  composeFigure,
  formatViewBox,
  getArtEngineDescriptor,
  getEngineCapabilityContract,
  getPoseArchetypeForEngine,
  getRenderArchitectureMeta,
  isPoseSupportedForEngine,
  mirrorPoseDescriptor,
  resolveArtEngineId,
  resolveEffectivePoseDescriptor,
  resolveSafePoseForEngine,
  sanitizePoseDescriptor,
} from '../../../packages/character-engine';
import type { BodyPoseId, FigureCharacter, PoseDescriptor } from '../types';

type PoseStudioTab = 'presets' | 'studio';

interface PoseStudioPanelProps {
  character: FigureCharacter;
  onSelectPresetPose: (poseId: BodyPoseId) => void;
  onApplyCustomPose: (descriptor: PoseDescriptor) => void;
  onClearCustomPose: () => void;
}

const MAX_UPLOAD_EDGE_PX = 1024;
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

interface PreparedReferenceImage {
  previewDataUrl: string;
  imageBase64: string;
  mimeType: string;
}

/**
 * 客户端参考图预处理：验证 MIME 格式后在 Canvas 内按比例缩放至长边 <= 1024px，
 * 再编码为轻量 JPEG/PNG Base64 上传至服务端视觉识别路由，减少传输延迟与流量。
 */
async function prepareReferenceImage(file: File): Promise<PreparedReferenceImage> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('UNSUPPORTED_MIME');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
      el.src = objectUrl;
    });

    const srcW = Math.max(1, img.naturalWidth || img.width);
    const srcH = Math.max(1, img.naturalHeight || img.height);
    const scale = Math.min(1, MAX_UPLOAD_EDGE_PX / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('CANVAS_UNAVAILABLE');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl =
      outMime === 'image/png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.88);
    const base64 = dataUrl.split(',')[1] ?? '';
    if (!base64) {
      throw new Error('ENCODE_FAILED');
    }

    return {
      previewDataUrl: dataUrl,
      imageBase64: base64,
      mimeType: outMime,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface FineTuneSliderRowProps {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (nextVal: number) => void;
}

const FineTuneSliderRow: React.FC<FineTuneSliderRowProps> = ({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <label htmlFor={id} className="font-medium text-[var(--ink-secondary)]">
        {label}
      </label>
      <span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
        {valueText}
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-1.5 w-full cursor-pointer accent-[var(--accent-vermilion)]"
    />
  </div>
);

/**
 * 专业姿态工作台面板（Pose Studio）：
 * - 分栏 1「招牌预设」：展示按当前画风底层能力过滤的写真/动态预设缩略图网格；
 * - 分栏 2「参考提取与微调」：支持上传人台/摄影参考图经服务端视觉接口抽取姿态，
 *   并允许跨画风实时微调头部倾斜、骨盆重心、左右臂抬落与小腿勾腿角度。
 */
export const PoseStudioPanel: React.FC<PoseStudioPanelProps> = ({
  character,
  onSelectPresetPose,
  onApplyCustomPose,
  onClearCustomPose,
}) => {
  const { locale } = useI18n();
  const panelUid = useId().replace(/:/g, '');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<PoseStudioTab>(() =>
    character.customPose ? 'studio' : 'presets'
  );
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractSummary, setExtractSummary] = useState<string | null>(null);
  const [referencePreviewUrl, setReferencePreviewUrl] = useState<string | null>(null);

  const engineId = resolveArtEngineId(character.artEngine);
  const engineSpec = getArtEngineDescriptor(engineId);
  const contract = getEngineCapabilityContract(engineId);
  const supportsCustomRig = contract.supportsCustomPoseRig;
  const archMeta = getRenderArchitectureMeta(engineSpec.renderArchitecture);
  const poseMeta = CATEGORY_MANIFEST.pose;
  const viewBoxStr = formatViewBox(poseMeta.thumbViewBox);

  const effectiveTab: PoseStudioTab = supportsCustomRig ? activeTab : 'presets';
  const hasCustomPose = supportsCustomRig && Boolean(character.customPose);
  const activeSafePose = resolveSafePoseForEngine(
    engineId,
    character.parts.pose,
    character.parts.prop !== 'none'
  );
  const effectivePose = useMemo(
    () => resolveEffectivePoseDescriptor(character, activeSafePose, supportsCustomRig),
    [character, activeSafePose, supportsCustomRig]
  );

  // 严格按当前画风设计师编排的 `supportedPoses` 顺序展示专属造型，不暴露已淘汰的纸娃娃姿势
  const presetParts = useMemo(() => {
    const orderMap = new Map(contract.supportedPoses.map((id, idx) => [id, idx]));
    return PARTS_BY_CATEGORY.pose
      .filter((part) => isPoseSupportedForEngine(engineId, part.id as BodyPoseId))
      .sort(
        (a, b) =>
          (orderMap.get(a.id as BodyPoseId) ?? 999) - (orderMap.get(b.id as BodyPoseId) ?? 999)
      );
  }, [engineId, contract.supportedPoses]);

  const presetThumbnails = useMemo(() => {
    return presetParts.map((part) => {
      const previewChar = buildThumbnailPreviewCharacter(character, 'pose', part.id);
      const composed = composeFigure(previewChar, {
        backdropColor: null,
        showGuides: false,
        clipPrefix: `pose-th-${panelUid}-${part.id}`,
      });
      return {
        part,
        innerSvg: scopeSvgIds(composed.innerSvg, `pose-th-${panelUid}-${part.id}`),
      };
    });
  }, [character, presetParts, panelUid]);

  const commitTweakedPose = (updater: (base: PoseDescriptor) => PoseDescriptor) => {
    const base: PoseDescriptor = {
      ...effectivePose,
      source: effectivePose.source === 'reference' ? 'reference' : 'custom',
      label:
        effectivePose.source === 'preset'
          ? {
              zh: `${effectivePose.label.zh} · 微调`,
              en: `${effectivePose.label.en} (Tuned)`,
            }
          : effectivePose.label,
    };
    const next = sanitizePoseDescriptor(updater(base), character.parts.pose);
    next.source = effectivePose.source === 'reference' ? 'reference' : 'custom';
    onApplyCustomPose(next);
  };

  const handleUploadReference = async (file: File | undefined) => {
    if (!file) return;
    setExtractError(null);
    setExtractSummary(null);
    setExtracting(true);
    try {
      const prepared = await prepareReferenceImage(file);
      setReferencePreviewUrl(prepared.previewDataUrl);

      const response = await fetch('/api/character-creator/extract-pose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: prepared.imageBase64,
          mimeType: prepared.mimeType,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        pose?: PoseDescriptor;
        summary?: string;
        error?: string;
      };

      if (!response.ok || !payload.pose) {
        throw new Error(
          payload.error ||
            (locale === 'zh'
              ? '参考图姿态识别失败，请更换全身清晰照片重试。'
              : 'Pose extraction failed. Try a clear full-body reference photo.')
        );
      }

      const cleanPose = sanitizePoseDescriptor(payload.pose, character.parts.pose);
      cleanPose.source = 'reference';
      onApplyCustomPose(cleanPose);
      setExtractSummary(
        payload.summary ||
          (locale === 'zh'
            ? `已应用参考图姿态：${cleanPose.label.zh}`
            : `Applied reference pose: ${cleanPose.label.en}`)
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'UNSUPPORTED_MIME') {
        setExtractError(
          locale === 'zh'
            ? '仅支持 PNG、JPG 或 WebP 格式的参考图片。'
            : 'Only PNG, JPG, or WebP images are supported.'
        );
      } else if (msg === 'IMAGE_DECODE_FAILED') {
        setExtractError(
          locale === 'zh'
            ? '图片无法解析，请重新选择有效的图片文件。'
            : 'Could not read image file. Please try another file.'
        );
      } else {
        setExtractError(
          msg ||
            (locale === 'zh'
              ? '参考图识别暂不可用，请稍后重试。'
              : 'Pose extraction is temporarily unavailable.')
        );
      }
    } finally {
      setExtracting(false);
    }
  };

  const sourceLabel =
    effectivePose.source === 'reference'
      ? locale === 'zh'
        ? '参考图识别'
        : 'Reference AI'
      : effectivePose.source === 'custom'
        ? locale === 'zh'
          ? '关节微调'
          : 'Custom Tuned'
        : locale === 'zh'
          ? '预设基底'
          : 'Preset Base';

  const leftArmLift = Number((-effectivePose.leftArm.elbowDropNorm).toFixed(2));
  const rightArmLift = Number((-effectivePose.rightArm.elbowDropNorm).toFixed(2));
  const rightLegKickLift = Number(
    Math.max(0, -effectivePose.rightLeg.ankleYOffsetNorm).toFixed(2)
  );

  return (
    <div className="flex flex-col">
      {/* 仅对骨骼动态驱动与模板插画引擎开放「姿态实验室」独立分页；高精分层穿搭引擎纯净锁定设计师预设 */}
      {supportsCustomRig && (
        <div className="border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/45 px-3.5 py-2.5">
          <div
            role="tablist"
            aria-label={locale === 'zh' ? '姿态模式切换' : 'Pose Studio Mode'}
            className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'presets'}
              onClick={() => setActiveTab('presets')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                effectiveTab === 'presets'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>{locale === 'zh' ? '招牌造型' : 'Curated Poses'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'studio'}
              onClick={() => setActiveTab('studio')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                effectiveTab === 'studio'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>{locale === 'zh' ? '姿态实验室' : 'Pose Lab'}</span>
            </button>
          </div>
        </div>
      )}

      {effectiveTab === 'presets' ? (
        <div className="flex flex-col">
          {/* Architecture Boundary Card */}
          <div className="mx-3.5 mt-3.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/75 px-3 py-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--ink-primary)]">
                {archMeta.label[locale]}
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                {archMeta.badge[locale]}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
              {archMeta.posePanelHint[locale]}
            </p>
          </div>

          {/* Active Custom/Reference Override Banner */}
          {hasCustomPose && (
            <div className="mx-3.5 mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[var(--accent-vermilion)]/45 bg-[var(--accent-vermilion-soft)]/50 px-3 py-2 text-[11px]">
              <div className="min-w-0">
                <div className="truncate font-semibold text-[var(--accent-vermilion)]">
                  {effectivePose.label[locale]}
                </div>
                <div className="text-[10px] text-[var(--ink-secondary)]">
                  {locale === 'zh'
                    ? '当前正使用参考提取或微调姿态，点选下方预设可切回。'
                    : 'Custom pose active. Pick any preset below or adjust in Tune.'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                className="shrink-0 rounded-md border border-[var(--accent-vermilion)] bg-[var(--paper-surface)] px-2 py-1 text-[10px] font-semibold text-[var(--accent-vermilion)] hover:bg-[var(--accent-vermilion)] hover:text-white"
              >
                {locale === 'zh' ? '调参' : 'Edit'}
              </button>
            </div>
          )}

          {/* Live Preset Pose Thumbnail Grid */}
          <div className="grid gap-2.5 p-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {presetThumbnails.map(({ part, innerSvg }) => {
              const active = !hasCustomPose && part.id === activeSafePose;
              const archetype = getPoseArchetypeForEngine(engineId, part.id);
              const displayLabel = archetype ? archetype.label[locale] : part.label[locale];
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => onSelectPresetPose(part.id as BodyPoseId)}
                  aria-pressed={active}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                    active
                      ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/40 ring-1 ring-[var(--accent-vermilion)]'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:border-[var(--paper-rule-strong)]'
                  }`}
                >
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[var(--paper-canvas)]/70 p-1.5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox={viewBoxStr}
                      preserveAspectRatio="xMidYMid meet"
                      className="h-full w-full block transition-transform duration-200 group-hover:scale-[1.04]"
                      dangerouslySetInnerHTML={{ __html: innerSvg }}
                    />
                  </div>
                  <div className="border-t border-[var(--paper-rule)] px-2.5 py-1.5 space-y-0.5">
                    <div
                      className={`truncate text-[11px] font-medium ${
                        active
                          ? 'text-[var(--accent-vermilion)] font-semibold'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {displayLabel}
                    </div>
                    {archetype && (
                      <div className="truncate text-[10px] text-[var(--ink-muted)]">
                        {archetype.tag[locale]}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {!supportsCustomRig && (
            <div className="mx-3.5 mb-3.5 rounded-lg border border-dashed border-[var(--paper-rule)] bg-[var(--paper-canvas)]/55 px-3 py-2 text-[10px] leading-relaxed text-[var(--ink-muted)]">
              {locale === 'zh'
                ? '为防止多层内搭、比甲与袖笼在大角度扭转时穿模，本高精穿搭画风已禁用自由关节滑块。如需实验参考图提姿或大动态动作，请切换至「手绘墨线」「经典清线」或「都市漫志」等动态画风。'
                : 'Free joint sliders are disabled in this tailored wardrobe engine to prevent sleeve/vest clipping. Switch to Ink Comic, Ligne Claire, or City-Pop for experimental Pose Lab rigging.'}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5 p-3.5">
          {/* Isolated Pose Lab Banner */}
          <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/75 px-3 py-2 text-[10px] leading-relaxed text-[var(--ink-muted)]">
            <span className="font-semibold text-[var(--ink-primary)]">
              {locale === 'zh' ? '姿态实验室（实验性动态探索）' : 'Pose Lab (Experimental Sandbox)'}
            </span>
            <span className="ml-1">
              {locale === 'zh'
                ? '独立于标准换装预设，可通过照片提姿或滑块测试骨骼极限姿态。'
                : 'Isolated from curated dress-up presets for reference photo extraction and joint tuning.'}
            </span>
          </div>

          {/* Reference Photo Upload Card */}
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 p-3 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? '参考图姿态提取' : 'Reference Pose Extraction'}
                </div>
                <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--ink-muted)]">
                  {locale === 'zh'
                    ? '上传站姿照片或人台参考图，自动抽取肩肘腕与膝踝语义骨骼并套用到当前动态骨架。'
                    : 'Upload a standing photo or pose mannequin to map joint semantics onto the dynamic rig.'}
                </p>
              </div>
              {referencePreviewUrl && (
                <img
                  src={referencePreviewUrl}
                  alt={locale === 'zh' ? '姿态参考缩略图' : 'Pose reference preview'}
                  className="h-12 w-10 shrink-0 rounded-md border border-[var(--paper-rule)] object-cover bg-[var(--paper-surface)]"
                />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void handleUploadReference(file);
              }}
            />

            <button
              type="button"
              disabled={extracting}
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] disabled:opacity-55"
            >
              {extracting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-vermilion)]" />
                  <span>
                    {locale === 'zh' ? '正在识别人体骨骼姿态...' : 'Extracting pose joints...'}
                  </span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {locale === 'zh'
                      ? '上传参考图提取姿势 (PNG / JPG / WebP)'
                      : 'Upload Reference Photo (PNG / JPG / WebP)'}
                  </span>
                </>
              )}
            </button>

            {extractSummary && !extractError && (
              <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-secondary)]">
                {extractSummary}
              </div>
            )}

            {extractError && (
              <div
                role="alert"
                className="flex items-start gap-1.5 rounded-lg border border-[var(--accent-vermilion)]/50 bg-[var(--accent-vermilion-soft)]/60 px-2.5 py-1.5 text-[11px] text-[var(--accent-vermilion)]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{extractError}</span>
              </div>
            )}
          </div>

          {/* Joint Fine-Tune Header + Mirror / Reset Actions */}
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] pb-2.5">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                  {effectivePose.label[locale]}
                </div>
                <div className="text-[10px] font-mono text-[var(--ink-muted)]">
                  {sourceLabel}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onApplyCustomPose(
                      sanitizePoseDescriptor(
                        mirrorPoseDescriptor(effectivePose),
                        character.parts.pose
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
                >
                  <FlipHorizontal2 className="h-3 w-3" />
                  <span>{locale === 'zh' ? '左右镜像' : 'Mirror'}</span>
                </button>

                <button
                  type="button"
                  disabled={!hasCustomPose}
                  onClick={() => {
                    setExtractSummary(null);
                    setExtractError(null);
                    onClearCustomPose();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{locale === 'zh' ? '恢复预设' : 'Reset'}</span>
                </button>
              </div>
            </div>

            {/* Torso & Balance Sliders */}
            <div className="space-y-2.5">
              <FineTuneSliderRow
                id={`pose-head-tilt-${panelUid}`}
                label={locale === 'zh' ? '头部微倾' : 'Head Tilt'}
                valueText={`${effectivePose.torso.headTiltDeg.toFixed(1)}°`}
                min={-12}
                max={12}
                step={0.5}
                value={effectivePose.torso.headTiltDeg}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    torso: { ...b.torso, headTiltDeg: val },
                  }))
                }
              />

              <FineTuneSliderRow
                id={`pose-pelvis-shift-${panelUid}`}
                label={locale === 'zh' ? '骨盆重心偏移' : 'Hip Contrapposto'}
                valueText={effectivePose.torso.pelvisShiftNorm.toFixed(2)}
                min={-1}
                max={1}
                step={0.05}
                value={effectivePose.torso.pelvisShiftNorm}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    torso: {
                      ...b.torso,
                      pelvisShiftNorm: val,
                      hipTiltDeg: Number((val * 6.5).toFixed(1)),
                      shoulderTiltDeg: Number((-val * 5.2).toFixed(1)),
                    },
                  }))
                }
              />
            </div>

            {/* Left Arm Controls */}
            <div className="border-t border-[var(--paper-rule)] pt-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? '左臂关节' : 'Left Arm'}
                </span>
                <div className="inline-flex rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5 text-[10px]">
                  {(['front', 'back'] as const).map((plane) => (
                    <button
                      key={plane}
                      type="button"
                      onClick={() =>
                        commitTweakedPose((b) => ({
                          ...b,
                          leftArm: { ...b.leftArm, plane },
                        }))
                      }
                      className={`rounded px-1.5 py-0.5 font-medium ${
                        effectivePose.leftArm.plane === plane
                          ? 'bg-[var(--ink-primary)] text-white'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {plane === 'front'
                        ? locale === 'zh'
                          ? '前景'
                          : 'Front'
                        : locale === 'zh'
                          ? '背景'
                          : 'Back'}
                    </button>
                  ))}
                </div>
              </div>

              <FineTuneSliderRow
                id={`pose-left-arm-lift-${panelUid}`}
                label={locale === 'zh' ? '左肘抬落幅度' : 'Left Elbow Elevation'}
                valueText={leftArmLift.toFixed(2)}
                min={-0.85}
                max={0.55}
                step={0.05}
                value={leftArmLift}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    leftArm: {
                      ...b.leftArm,
                      elbowDropNorm: Number((-val).toFixed(2)),
                    },
                  }))
                }
              />

              <FineTuneSliderRow
                id={`pose-left-wrist-dy-${panelUid}`}
                label={locale === 'zh' ? '左手腕上下微调' : 'Left Wrist Offset'}
                valueText={effectivePose.leftArm.wristDyNorm.toFixed(2)}
                min={-0.8}
                max={0.8}
                step={0.05}
                value={effectivePose.leftArm.wristDyNorm}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    leftArm: { ...b.leftArm, wristDyNorm: val },
                  }))
                }
              />
            </div>

            {/* Right Arm Controls */}
            <div className="border-t border-[var(--paper-rule)] pt-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? '右臂关节' : 'Right Arm'}
                </span>
                <div className="inline-flex rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5 text-[10px]">
                  {(['front', 'back'] as const).map((plane) => (
                    <button
                      key={plane}
                      type="button"
                      onClick={() =>
                        commitTweakedPose((b) => ({
                          ...b,
                          rightArm: { ...b.rightArm, plane },
                        }))
                      }
                      className={`rounded px-1.5 py-0.5 font-medium ${
                        effectivePose.rightArm.plane === plane
                          ? 'bg-[var(--ink-primary)] text-white'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {plane === 'front'
                        ? locale === 'zh'
                          ? '前景'
                          : 'Front'
                        : locale === 'zh'
                          ? '背景'
                          : 'Back'}
                    </button>
                  ))}
                </div>
              </div>

              <FineTuneSliderRow
                id={`pose-right-arm-lift-${panelUid}`}
                label={locale === 'zh' ? '右肘抬落幅度' : 'Right Elbow Elevation'}
                valueText={rightArmLift.toFixed(2)}
                min={-0.85}
                max={0.55}
                step={0.05}
                value={rightArmLift}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    rightArm: {
                      ...b.rightArm,
                      elbowDropNorm: Number((-val).toFixed(2)),
                    },
                  }))
                }
              />

              <FineTuneSliderRow
                id={`pose-right-wrist-dy-${panelUid}`}
                label={locale === 'zh' ? '右手腕上下微调' : 'Right Wrist Offset'}
                valueText={effectivePose.rightArm.wristDyNorm.toFixed(2)}
                min={-0.8}
                max={0.8}
                step={0.05}
                value={effectivePose.rightArm.wristDyNorm}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    rightArm: { ...b.rightArm, wristDyNorm: val },
                  }))
                }
              />
            </div>

            {/* Right Calf Kick Control */}
            <div className="border-t border-[var(--paper-rule)] pt-2.5 space-y-2">
              <FineTuneSliderRow
                id={`pose-right-kick-${panelUid}`}
                label={locale === 'zh' ? '右小腿后勾高度' : 'Right Calf Kick'}
                valueText={rightLegKickLift.toFixed(2)}
                min={0}
                max={0.55}
                step={0.02}
                value={rightLegKickLift}
                onChange={(val) =>
                  commitTweakedPose((b) => ({
                    ...b,
                    rightLeg: {
                      ...b.rightLeg,
                      ankleYOffsetNorm: Number((-val).toFixed(2)),
                      ankleOutNorm: val > 0.14 ? Math.max(b.rightLeg.ankleOutNorm, 0.72) : b.rightLeg.ankleOutNorm,
                      footMode: val >= 0.18 ? 'lifted-pointed' : 'side-three-quarter',
                    },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
