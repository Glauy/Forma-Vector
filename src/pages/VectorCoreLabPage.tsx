import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  Grid3X3,
  Layers,
  Minus,
  Package,
  Scissors,
  Shapes,
  Sparkles,
} from 'lucide-react';
import { DismissibleTipBar } from '../components/DismissibleTipBar';
import { StudioTooltip } from '../components/StudioTooltip';
import { VectorDocumentRenderer } from '../components/VectorDocumentRenderer';
import { VectorArchitectureAtlas } from '../components/vector-core/VectorArchitectureAtlas';
import { StylePackageWorkbench } from '../components/vector-core/StylePackageWorkbench';
import { TryOnArchitectureWorkbench } from '../components/vector-core/TryOnArchitectureWorkbench';
import { CREATION_MODES } from '../data/creationModes';
import {
  createMonogramBlueprint,
  MONOGRAM_REGISTRY,
} from '../data/non-portrait/botanicalMonogram';
import { PORTRAIT_STYLE_PACKS } from '../data/portrait/styles';
import {
  formatPoseCapabilityLabel,
  resolveStyleCapabilities,
} from '../features/portrait/capabilities';
import { assemblePortraitDocument } from '../features/portrait/portraitRegistry';
import { useI18n } from '../hooks/useI18n';
import { localizeAnchorLabel, localizeComponentName } from '../lib/i18n/catalog';
import { assembleVectorBlueprint } from '../lib/vector-core/assembler';
import { auditAndNormalizeSvg } from '../lib/vector-core/svgNormalizer';
import type { Locale } from '../types/i18n';
import type { AppPageId, PortraitDnaRecord } from '../types/portrait';
import type { SvgAuditIssue } from '../types/vector-core';
import { serializeAssembledDocumentToSvg, triggerFileDownload } from '../utils/svgExport';

interface VectorCoreLabPageProps {
  portrait: PortraitDnaRecord;
  tipVisible: boolean;
  onDismissTip: () => void;
  onNavigate?: (page: AppPageId) => void;
}

const SAMPLE_RAW_SVGS: Record<'cleanBadge' | 'dirtyLegacy', string> = {
  cleanBadge: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
  <circle cx="90" cy="90" r="72" fill="#EFEAE0" stroke="#141417" stroke-width="3" />
  <path d="M90 34 L132 90 L90 146 L48 90 Z" fill="#D94426" stroke="#141417" stroke-width="2.5" />
  <circle cx="90" cy="90" r="16" fill="#FFFFFF" stroke="#141417" stroke-width="2.5" />
</svg>`,
  dirtyLegacy: `<svg width="220px" height="220px" onload="alert('xss')">
  <script>console.log('strip me')</script>
  <g id="outer-frame">
    <g id="inner-group">
      <rect x="20" y="20" width="180" height="180" rx="14" fill="#23468C" stroke="#141417" stroke-width="4" />
      <path d="M55 110 C75 60 145 60 165 110 C145 160 75 160 55 110 Z" fill="#F8F6F1" stroke="#141417" stroke-width="3" />
    </g>
  </g>
</svg>`,
};

function formatAuditIssue(issue: SvgAuditIssue, locale: Locale): string {
  if (locale === 'en') return issue.fallbackMessage;
  switch (issue.code) {
    case 'missing_svg_root':
      return '输入内容未包含有效的 <svg> 根元素。';
    case 'xml_syntax_error':
      return '解析 SVG 文档时发现 XML 语法错误。';
    case 'invalid_root_tag':
      return '根元素必须为 <svg>。';
    case 'missing_viewbox_normalized':
      return `缺少 viewBox 属性，已自动规范化为 0 0 ${issue.params?.width ?? 240} ${issue.params?.height ?? 240}。`;
    case 'removed_fixed_dimensions':
      return '已移除固定像素 width/height 属性以支持响应式 viewBox 缩放。';
    case 'deep_nesting':
      return `SVG 树嵌套较深（深度 ${issue.params?.depth ?? 0}），建议展平冗余变换分组。`;
    case 'sanitized_unsafe_nodes':
      return `已清理 ${issue.params?.count ?? 0} 处不安全脚本或内联事件属性。`;
  }
}

export const VectorCoreLabPage: React.FC<VectorCoreLabPageProps> = ({
  portrait,
  tipVisible,
  onDismissTip,
  onNavigate,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.coreLab;

  const [activeTab, setActiveTab] = useState<
    'style-engine' | 'tryon-blocks' | 'atlas' | 'capabilities' | 'pipeline' | 'monogram' | 'normalizer'
  >('style-engine');
  const [highlightedSlot, setHighlightedSlot] = useState<string | null>(null);

  const [monoStroke, setMonoStroke] = useState(2.2);
  const [leafSpread, setLeafSpread] = useState(1.0);
  const [sunScale, setSunScale] = useState(1.0);
  const [sealColor, setSealColor] = useState('#D94426');
  const [foliageColor, setFoliageColor] = useState('#3D634D');

  const [rawSvgInput, setRawSvgInput] = useState(SAMPLE_RAW_SVGS.dirtyLegacy);

  const portraitDoc = useMemo(() => assemblePortraitDocument(portrait), [portrait]);

  const monogramDoc = useMemo(() => {
    const bp = createMonogramBlueprint({
      strokeWidth: monoStroke,
      leafSpread,
      sunScale,
      sealColor,
      foliageColor,
    });
    return assembleVectorBlueprint(bp, MONOGRAM_REGISTRY);
  }, [monoStroke, leafSpread, sunScale, sealColor, foliageColor]);

  const auditReport = useMemo(() => auditAndNormalizeSvg(rawSvgInput), [rawSvgInput]);

  return (
    <div>
      <DismissibleTipBar
        visible={tipVisible}
        title={m.tipTitle}
        description={m.tipDescription}
        onDismiss={onDismissTip}
      />

      <div className="mx-auto max-w-[1360px] px-6 py-10">
        {/* Header & Workbench Switcher */}
        <div className="flex flex-col gap-5 border-b border-[var(--paper-rule)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[var(--ink-muted)]">
              {m.eyebrow}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
              {m.title}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label={m.title}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'style-engine'}
              onClick={() => setActiveTab('style-engine')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'style-engine'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '风格包标准引擎' : 'Style Pack Engine'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tryon-blocks'}
              onClick={() => setActiveTab('tryon-blocks')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'tryon-blocks'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '试衣裁片架构' : 'Try-On Blocks'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'atlas'}
              onClick={() => setActiveTab('atlas')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'atlas'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '底层架构图谱' : 'Architecture Atlas'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'capabilities'}
              onClick={() => setActiveTab('capabilities')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'capabilities'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '能力与扩展矩阵' : 'Style Capabilities'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pipeline'}
              onClick={() => setActiveTab('pipeline')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'pipeline'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{m.tabs.pipeline}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'monogram'}
              onClick={() => setActiveTab('monogram')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'monogram'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Shapes className="h-3.5 w-3.5" />
              <span>{m.tabs.monogram}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'normalizer'}
              onClick={() => setActiveTab('normalizer')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'normalizer'
                  ? 'bg-[var(--ink-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{m.tabs.normalizer}</span>
            </button>
          </div>
        </div>

        {/* TAB -2: Universal Style Package Core Engine (Schema v1.0) */}
        {activeTab === 'style-engine' && (
          <div className="mt-8">
            <StylePackageWorkbench locale={locale} />
          </div>
        )}

        {/* TAB -1.5: Parametric Pattern-Block Virtual Try-On Architecture */}
        {activeTab === 'tryon-blocks' && (
          <div className="mt-8">
            <TryOnArchitectureWorkbench
              locale={locale}
              onOpenFittingRoom={onNavigate ? () => onNavigate('fitting-room') : undefined}
            />
          </div>
        )}

        {/* TAB -1: Interactive Architecture Atlas (Deep-Dive Principles) */}
        {activeTab === 'atlas' && (
          <div className="mt-8">
            <VectorArchitectureAtlas locale={locale} />
          </div>
        )}

        {/* TAB 0: Capability-Driven Style Matrix & Extension Points */}
        {activeTab === 'capabilities' && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div className="text-[11px] font-medium uppercase tracking-widest text-[var(--ink-muted)]">
                  {locale === 'zh' ? '架构原则 01' : 'Principle 01'}
                </div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? '通用能力与风格解耦' : 'Capabilities Over Hardcoding'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {locale === 'zh'
                    ? '画幅、姿态骨架、体型缩放、智能焦点镜头与渲染质感属于平台级正交能力；每个风格按需声明能力清单，工作台与相册据此自动显隐控件。'
                    : 'Framing, pose rigs, body proportions, camera focus, and render modes are orthogonal platform capabilities. Styles declare what they support; UI never shows dead controls.'}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div className="text-[11px] font-medium uppercase tracking-widest text-[var(--ink-muted)]">
                  {locale === 'zh' ? '架构原则 02' : 'Principle 02'}
                </div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? '声明式 Camera Focus 镜头' : 'Declarative Camera Focus'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {locale === 'zh'
                    ? '借鉴全身矢量编辑的最佳实践，将“预览镜头缩放”与“导出画幅”彻底分离：全身编辑五官时 viewBox 平滑推近面部，导出依然保持完整全身构图。'
                    : 'Preview viewport zoom is decoupled from export framing. Editing facial details on a full-body figure smoothly eases the SVG viewBox to the face while exports keep full-body framing.'}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div className="text-[11px] font-medium uppercase tracking-widest text-[var(--ink-muted)]">
                  {locale === 'zh' ? '架构原则 03' : 'Principle 03'}
                </div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh' ? 'BodyRigExtension 按需扩展点' : 'Opt-In BodyRig Extension Point'}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {locale === 'zh'
                    ? '半身肖像风格（如 Notion Color）默认专注头像体验；未来若要扩展全身与姿态，只需注册一套 BodyRigExtension 协议，全站风格库、定制台与三视图自动解锁。'
                    : 'Bust-only styles stay focused by default. Registering a BodyRigExtension upgrades any style to full-body poses, multi-framing, and auto-focus across the entire app without UI rewrites.'}
                </p>
              </div>
            </div>

            {/* Pluggable Creation Modes Registry */}
            <div className="overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
              <div className="border-b border-[var(--paper-rule)] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                    {locale === 'zh'
                      ? '可扩展 SVG 创作模式注册表（Creation Modes Registry）'
                      : 'Pluggable SVG Creation Modes Registry'}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {locale === 'zh'
                      ? '不同交互范式的 SVG 工作台共享底层规范化与导出管线，避免平台被锁死在单一抽卡形态。'
                      : 'Distinct SVG authoring paradigms share the same vector normalizer and export pipeline.'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 divide-y divide-[var(--paper-rule)] md:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-y-0">
                {CREATION_MODES.map((mode) => (
                  <div key={mode.id} className="flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
                        <span>{mode.code}</span>
                        <span>
                          {mode.status === 'active'
                            ? locale === 'zh'
                              ? '已启用'
                              : 'Active'
                            : locale === 'zh'
                              ? '扩展位'
                              : 'Extensible'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-sm font-semibold text-[var(--ink-primary)]">
                        {mode.title[locale]}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[var(--accent-vermilion)]">
                        {mode.paradigm[locale]}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {mode.mentalModel[locale]}
                      </p>
                    </div>
                    {onNavigate && mode.pageId && mode.pageId !== 'core-lab' && (
                      <button
                        type="button"
                        onClick={() => onNavigate(mode.pageId!)}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)] self-start"
                      >
                        <span>{mode.ctaLabel?.[locale]}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
              <div className="border-b border-[var(--paper-rule)] px-5 py-4">
                <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {locale === 'zh'
                    ? `风格体系 × 通用能力矩阵（${PORTRAIT_STYLE_PACKS.length} 套风格）`
                    : `Style Systems × Platform Capability Matrix (${PORTRAIT_STYLE_PACKS.length} Styles)`}
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 text-[11px] font-medium text-[var(--ink-muted)]">
                      <th className="px-5 py-3">{locale === 'zh' ? '风格体系' : 'Style System'}</th>
                      <th className="px-4 py-3">{locale === 'zh' ? '渲染引擎' : 'Engine'}</th>
                      <th className="px-4 py-3">{locale === 'zh' ? '支持画幅' : 'Framings'}</th>
                      <th className="px-4 py-3">{locale === 'zh' ? '姿态能力' : 'Pose Support'}</th>
                      <th className="px-4 py-3 text-center">{locale === 'zh' ? '体型比例' : 'Body Build'}</th>
                      <th className="px-4 py-3 text-center">{locale === 'zh' ? '智能推镜' : 'Auto-Focus'}</th>
                      <th className="px-4 py-3 text-center">{locale === 'zh' ? '持物手型联动' : 'Prop Coupling'}</th>
                      <th className="px-4 py-3 text-center">{locale === 'zh' ? '质感切换' : '3 Finishes'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--paper-rule)]">
                    {PORTRAIT_STYLE_PACKS.map((pack) => {
                      const caps = resolveStyleCapabilities(pack.id);
                      const BoolCell = ({ supported }: { supported: boolean }) =>
                        supported ? (
                          <Check className="mx-auto h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
                        ) : (
                          <Minus className="mx-auto h-3.5 w-3.5 text-[var(--paper-rule-strong)]" />
                        );
                      return (
                        <tr key={pack.id} className="hover:bg-[var(--paper-canvas)]/40">
                          <td className="px-5 py-3 font-medium text-[var(--ink-primary)] whitespace-nowrap">
                            {pack.name[locale]}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[var(--ink-muted)] whitespace-nowrap">
                            {pack.engine}
                          </td>
                          <td className="px-4 py-3 text-[var(--ink-secondary)] whitespace-nowrap">
                            {caps.supportedFramings.length > 1
                              ? `${caps.supportedFramings.length} (${pack.framingSupport[locale]})`
                              : pack.framingSupport[locale]}
                          </td>
                          <td className="px-4 py-3 text-[var(--ink-primary)] whitespace-nowrap">
                            {formatPoseCapabilityLabel(caps, locale)}
                          </td>
                          <td className="px-4 py-3">
                            <BoolCell supported={caps.bodyBuildSupport} />
                          </td>
                          <td className="px-4 py-3">
                            <BoolCell supported={caps.cameraFocusSupport} />
                          </td>
                          <td className="px-4 py-3">
                            <BoolCell supported={caps.propHandCoupling} />
                          </td>
                          <td className="px-4 py-3">
                            <BoolCell supported={caps.renderModes.length === 3} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: Fragment & Anchor Pipeline */}
        {activeTab === 'pipeline' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 min-w-0">
              <div className="studio-grid-canvas flex items-center justify-center rounded-2xl border border-[var(--paper-rule)] p-6">
                <div className="aspect-[3/4] w-full max-w-[360px] overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
                  <VectorDocumentRenderer
                    document={portraitDoc}
                    showAnchors
                    showGrid
                    highlightedSlot={highlightedSlot}
                    className="h-full w-full"
                  />
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {m.pipeline.stageCaption}
              </p>
            </div>

            <div className="lg:col-span-7 min-w-0 space-y-6">
              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                    {m.pipeline.fragmentsTitle} ({portraitDoc.layers.length})
                  </h2>
                  {highlightedSlot && (
                    <button
                      type="button"
                      onClick={() => setHighlightedSlot(null)}
                      className="text-xs font-medium text-[var(--accent-vermilion)]"
                    >
                      {m.pipeline.clearIsolation}
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[var(--paper-rule)]">
                  {portraitDoc.layers.map((layer, index) => {
                    const active = highlightedSlot === layer.slot;
                    const displayComponent = localizeComponentName(
                      layer.componentId,
                      layer.componentName,
                      locale
                    );
                    return (
                      <button
                        key={layer.key}
                        type="button"
                        onMouseEnter={() => setHighlightedSlot(layer.slot)}
                        onMouseLeave={() => setHighlightedSlot(null)}
                        onClick={() =>
                          setHighlightedSlot((prev) => (prev === layer.slot ? null : layer.slot))
                        }
                        className={`flex w-full items-center justify-between gap-4 px-2 py-2.5 text-left text-xs transition-colors ${
                          active ? 'bg-[var(--accent-vermilion-soft)]' : 'hover:bg-[var(--paper-canvas)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 shrink-0 font-mono text-[var(--ink-muted)] tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate font-medium text-[var(--ink-primary)]">
                            {displayComponent}
                          </span>
                          <span className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                            #{layer.fragmentId}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[var(--ink-secondary)] whitespace-nowrap shrink-0">
                          {m.pipeline.slotPrefix}: {layer.slot}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <h2 className="mb-3 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {m.pipeline.anchorsTitle} ({portraitDoc.anchors.length})
                </h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {portraitDoc.anchors.slice(0, 8).map((a) => (
                    <div
                      key={`${a.instanceId}-${a.anchorId}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--paper-rule)] px-3 py-2 text-xs min-w-0"
                    >
                      <span className="truncate font-medium text-[var(--ink-primary)]">
                        {localizeAnchorLabel(a.anchorId, a.label, locale)}
                      </span>
                      <span className="font-mono text-[var(--ink-muted)] tabular-nums shrink-0">
                        ({a.worldX.toFixed(0)}, {a.worldY.toFixed(0)}) · {a.worldRotation.toFixed(0)}°
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Non-Portrait Generality Proof */}
        {activeTab === 'monogram' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 min-w-0">
              <div className="studio-dot-canvas flex items-center justify-center rounded-2xl border border-[var(--paper-rule)] p-8">
                <div className="aspect-square w-full max-w-[380px] overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] shadow-sm">
                  <VectorDocumentRenderer
                    document={monogramDoc}
                    showAnchors
                    className="h-full w-full"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                    {m.monogram.title}
                  </h2>
                  <StudioTooltip content={m.monogram.tooltip} label={m.monogram.title} />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {m.monogram.description}
                </p>
              </div>

              <div className="space-y-4 border-t border-[var(--paper-rule)] pt-5">
                <label className="block">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {m.monogram.strokeSlider}
                    </span>
                    <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                      {monoStroke.toFixed(1)} pt
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={3.8}
                    step={0.2}
                    value={monoStroke}
                    onChange={(e) => setMonoStroke(Number.parseFloat(e.target.value))}
                    className="w-full accent-[var(--accent-vermilion)]"
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {m.monogram.spreadSlider}
                    </span>
                    <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                      {Math.round(leafSpread * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.75}
                    max={1.2}
                    step={0.05}
                    value={leafSpread}
                    onChange={(e) => setLeafSpread(Number.parseFloat(e.target.value))}
                    className="w-full accent-[var(--accent-vermilion)]"
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {m.monogram.scaleSlider}
                    </span>
                    <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                      {Math.round(sunScale * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.25}
                    step={0.05}
                    value={sunScale}
                    onChange={(e) => setSunScale(Number.parseFloat(e.target.value))}
                    className="w-full accent-[var(--accent-vermilion)]"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
                    <input
                      type="color"
                      value={sealColor}
                      onChange={(e) => setSealColor(e.target.value)}
                      className="h-7 w-7 cursor-pointer rounded border border-[var(--paper-rule)]"
                    />
                    <span>{m.monogram.sealColor}</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
                    <input
                      type="color"
                      value={foliageColor}
                      onChange={(e) => setFoliageColor(e.target.value)}
                      className="h-7 w-7 cursor-pointer rounded border border-[var(--paper-rule)]"
                    />
                    <span>{m.monogram.foliageColor}</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-rule)] pt-4">
                <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                  {m.monogram.statsTemplate.replace('{count}', String(monogramDoc.layers.length))}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const svg = serializeAssembledDocumentToSvg(monogramDoc);
                    triggerFileDownload('editorial-monogram.svg', svg, 'image/svg+xml;charset=utf-8');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-vermilion)] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{m.monogram.exportSvg}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SVG Import & Audit */}
        {activeTab === 'normalizer' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                  {m.normalizer.rawInputTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRawSvgInput(SAMPLE_RAW_SVGS.cleanBadge)}
                    className="rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    {m.normalizer.loadPrefix}: {m.normalizer.sampleClean}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRawSvgInput(SAMPLE_RAW_SVGS.dirtyLegacy)}
                    className="rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    {m.normalizer.loadPrefix}: {m.normalizer.sampleDirty}
                  </button>
                </div>
              </div>

              <textarea
                value={rawSvgInput}
                onChange={(e) => setRawSvgInput(e.target.value)}
                rows={13}
                aria-label={m.normalizer.rawInputTitle}
                className="w-full rounded-xl border border-[var(--paper-rule)] bg-[#141417] p-4 font-mono text-xs leading-relaxed text-[#F8F6F1] focus:border-[var(--accent-vermilion)] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-6 min-w-0 space-y-5">
              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                  {m.normalizer.auditTitle}
                </h2>

                {!auditReport.valid ? (
                  <p className="mt-3 text-sm text-[var(--accent-vermilion)]">
                    {auditReport.issueEntries[0]
                      ? formatAuditIssue(auditReport.issueEntries[0], locale)
                      : m.normalizer.invalidInput}
                  </p>
                ) : (
                  <>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-lg border border-[var(--paper-rule)] p-3">
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {m.normalizer.metrics.elements}
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
                          {auditReport.elementCount}
                        </div>
                      </div>
                      <div className="rounded-lg border border-[var(--paper-rule)] p-3">
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {m.normalizer.metrics.nestingDepth}
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
                          {auditReport.maxNestingDepth}
                        </div>
                      </div>
                      <div className="rounded-lg border border-[var(--paper-rule)] p-3">
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {m.normalizer.metrics.sanitized}
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
                          {auditReport.strippedUnsafeNodes}
                        </div>
                      </div>
                      <div className="rounded-lg border border-[var(--paper-rule)] p-3">
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {m.normalizer.metrics.complexity}
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-[var(--ink-primary)]">
                          {m.normalizer.complexityValues[auditReport.complexityScore]}
                        </div>
                      </div>
                    </div>

                    {auditReport.issueEntries.length > 0 && (
                      <ul className="mt-4 space-y-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5 text-xs text-[var(--ink-secondary)]">
                        {auditReport.issueEntries.map((issue) => (
                          <li key={issue.code}>{formatAuditIssue(issue, locale)}</li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
                      <div className="studio-dot-canvas flex aspect-square items-center justify-center rounded-xl border border-[var(--paper-rule)] p-4">
                        <div
                          className="h-44 w-44"
                          dangerouslySetInnerHTML={{ __html: auditReport.normalizedSvg }}
                        />
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-[var(--ink-primary)]">
                          {m.normalizer.inventoryTitle}
                        </div>
                        <div className="mt-2 max-h-44 overflow-auto divide-y divide-[var(--paper-rule)] rounded-lg border border-[var(--paper-rule)]">
                          {auditReport.extractedPaths.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between px-3 py-1.5 text-xs"
                            >
                              <span className="font-mono text-[var(--ink-primary)]">{p.id}</span>
                              <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                                &lt;{p.tag}&gt;
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
