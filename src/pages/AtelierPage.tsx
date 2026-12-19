import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  Copy,
  Crosshair,
  Dices,
  Focus,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import { CharacterSvgInspector } from '../components/CharacterSvgInspector';
import { DismissibleTipBar } from '../components/DismissibleTipBar';
import { ExternalTraitInspector } from '../components/ExternalTraitInspector';
import { NativeVectorInspector } from '../components/NativeVectorInspector';
import { PortraitStagePreview } from '../components/PortraitStagePreview';
import { CURATED_PORTRAIT_PRESETS } from '../data/portrait/presets';
import {
  getStylePack,
  PORTRAIT_STYLE_PACKS,
  type StyleQuickLook,
} from '../data/portrait/styles';
import {
  formatPoseCapabilityLabel,
  resolveStyleCapabilities,
} from '../features/portrait/capabilities';
import { resolvePortraitRender } from '../features/portrait/engines/resolvePortraitRender';
import { generateCharacterInStyle } from '../features/portrait/portraitGenerator';
import { useI18n } from '../hooks/useI18n';
import { localizePersonaName, localizePresetMeta } from '../lib/i18n/catalog';
import type { CameraFocusRegion } from '../types/capabilities';
import type {
  AtelierPinConfig,
  CharacterSvgOverrides,
  ExternalTraitsMap,
  PortraitDnaRecord,
  PortraitFraming,
  PortraitPalette,
  PortraitParameters,
  PortraitRenderMode,
  PortraitSelections,
  PortraitStagePaper,
  PortraitStyleId,
} from '../types/portrait';

interface AtelierPageProps {
  portrait: PortraitDnaRecord;
  atelierPins: AtelierPinConfig;
  canUndo: boolean;
  canRedo: boolean;
  tipVisible: boolean;
  onDismissTip: () => void;
  onUpdateSelections: (patch: Partial<PortraitSelections>) => void;
  onUpdateParameters: (patch: Partial<PortraitParameters>) => void;
  onUpdatePalette: (palette: PortraitPalette) => void;
  onUpdateExternalTraits: (patch: Record<string, ExternalTraitsMap[string] | undefined>) => void;
  onUpdateCharacterSvgOverrides: (patch: Partial<CharacterSvgOverrides>) => void;
  onResetOverrides: () => void;
  onApplyQuickLook: (styleId: PortraitStyleId, look: StyleQuickLook) => void;
  onUpdateMeta: (patch: { name?: string; archetype?: string }) => void;
  onTogglePin: (key: keyof AtelierPinConfig) => void;
  onClearPins: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSwitchStyle: (styleId: PortraitStyleId) => void;
  onRollCharacter: (seed?: string) => void;
  onVaryParameters: () => void;
  onSaveEdition: () => void;
  onOpenDossier: () => void;
}

const HEAD_ANGLE_PRESETS = [-10, -5, 0, 5, 10] as const;

const PAPER_SWATCHES: Array<{ id: PortraitStagePaper; hex: string }> = [
  { id: 'archival', hex: '#EDEAE2' },
  { id: 'ivory', hex: '#FAF8F3' },
  { id: 'blueprint', hex: '#E6EEF4' },
  { id: 'stark', hex: '#FFFFFF' },
];

const BASE_TEMPLATE = CURATED_PORTRAIT_PRESETS[0];

export const AtelierPage: React.FC<AtelierPageProps> = ({
  portrait,
  atelierPins,
  canUndo,
  canRedo,
  tipVisible,
  onDismissTip,
  onUpdateSelections,
  onUpdateParameters,
  onUpdatePalette,
  onUpdateExternalTraits,
  onUpdateCharacterSvgOverrides,
  onResetOverrides,
  onApplyQuickLook,
  onUpdateMeta,
  onTogglePin,
  onClearPins,
  onUndo,
  onRedo,
  onSwitchStyle,
  onRollCharacter,
  onVaryParameters,
  onSaveEdition,
  onOpenDossier,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.atelier;
  const common = messages.common;

  const [showGuides, setShowGuides] = useState(false);
  const [showCheckerboard, setShowCheckerboard] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [seedDraft, setSeedDraft] = useState(portrait.seed || portrait.id);
  const [copiedSeed, setCopiedSeed] = useState(false);
  const [cameraFocus, setCameraFocus] = useState<CameraFocusRegion>('overview');
  const [autoFocusCamera, setAutoFocusCamera] = useState(true);

  useEffect(() => {
    setSeedDraft(portrait.seed || portrait.id);
  }, [portrait.seed, portrait.id]);

  const activeStyleId: PortraitStyleId = portrait.lineage ?? 'studio-oriental';
  const activeStylePack = useMemo(() => getStylePack(activeStyleId), [activeStyleId]);
  const capabilities = useMemo(
    () => resolveStyleCapabilities(activeStyleId),
    [activeStyleId]
  );

  const renderResult = useMemo(
    () =>
      resolvePortraitRender(portrait, {
        showGuides: capabilities.guideOverlay !== 'none' && showGuides,
      }),
    [portrait, showGuides, capabilities.guideOverlay]
  );

  const supportsMultiFraming = capabilities.supportedFramings.length > 1;
  const supportsGuides = capabilities.guideOverlay !== 'none';
  const isFullBodyCanvas =
    supportsMultiFraming &&
    (portrait.parameters.framing === 'full-body' ||
      portrait.parameters.framing === 'three-quarter');
  const canUseCameraFocus = capabilities.cameraFocusSupport && isFullBodyCanvas;

  useEffect(() => {
    if (!canUseCameraFocus) {
      setCameraFocus('overview');
    }
  }, [canUseCameraFocus, activeStyleId]);

  const handleInspectorRegionChange = (region: CameraFocusRegion) => {
    if (canUseCameraFocus && autoFocusCamera) {
      setCameraFocus(region);
    }
  };

  const displayName = useMemo(
    () => localizePersonaName(portrait.name, locale, portrait.personaKey),
    [portrait.name, portrait.personaKey, locale]
  );

  const localizedMeta = useMemo(
    () =>
      localizePresetMeta(
        portrait.id,
        portrait.archetype,
        portrait.editorialNote,
        locale,
        portrait.personaKey
      ),
    [portrait.id, portrait.archetype, portrait.editorialNote, portrait.personaKey, locale]
  );

  const overrideCount = useMemo(() => {
    if (renderResult.engine === 'character-svg') {
      return Object.keys(portrait.characterSvgOverrides ?? {}).length;
    }
    if (renderResult.engine === 'dicebear') {
      const traits = portrait.externalTraits ?? {};
      return Object.keys(traits).filter(
        (key) => !key.endsWith('Probability') || traits[key] === 0
      ).length;
    }
    return 0;
  }, [renderResult.engine, portrait.characterSvgOverrides, portrait.externalTraits]);

  // Pre-render compact thumbnails for the active style's Quick Starting Looks
  const quickLookThumbs = useMemo(() => {
    return activeStylePack.quickLooks.map((look) => {
      const generated = generateCharacterInStyle(BASE_TEMPLATE, activeStylePack.id, look.seed);
      const previewRecord: PortraitDnaRecord = {
        ...generated,
        characterSvgOverrides: look.characterSvgOverrides
          ? { ...look.characterSvgOverrides }
          : generated.characterSvgOverrides,
        externalTraits: look.externalTraits
          ? { ...look.externalTraits }
          : generated.externalTraits,
        parameters: {
          ...generated.parameters,
          framing: look.framing,
          renderMode: look.renderMode,
        },
      };
      return {
        look,
        renderResult: resolvePortraitRender(previewRecord),
      };
    });
  }, [activeStylePack]);

  const handleSave = () => {
    onSaveEdition();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReplaySeed = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = seedDraft.trim();
    onRollCharacter(trimmed || undefined);
  };

  const handleCopySeed = () => {
    const value = seedDraft.trim() || portrait.seed || portrait.id;
    navigator.clipboard.writeText(value);
    setCopiedSeed(true);
    window.setTimeout(() => setCopiedSeed(false), 1600);
  };

  const framingButtons: PortraitFraming[] = capabilities.supportedFramings;

  const focusRegions: Array<{ key: CameraFocusRegion; label: string }> = [
    { key: 'overview', label: locale === 'zh' ? '全览' : 'Full' },
    { key: 'face', label: locale === 'zh' ? '面部' : 'Face' },
    { key: 'upper', label: locale === 'zh' ? '上身' : 'Upper' },
    { key: 'lower', label: locale === 'zh' ? '下装' : 'Lower' },
  ];

  return (
    <div>
      <DismissibleTipBar
        visible={tipVisible}
        title={m.tipTitle}
        description={m.tipDescription}
        onDismiss={onDismissTip}
      />

      {/* Unified Studio Header: Style Family Selector + Capability-Driven Document Controls + Quick Looks */}
      <section className="border-b border-[var(--paper-rule)] bg-[var(--paper-surface)]">
        <div className="mx-auto max-w-[1360px] px-6 py-5">
          {/* Row 1: Style System Title + Document Settings (Framing & Render Mode) */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs text-[var(--ink-muted)]">
                {activeStylePack.licenseNote[locale]} · {formatPoseCapabilityLabel(capabilities, locale)} · {activeStylePack.traitSummary[locale]}
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                {activeStylePack.name[locale]}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {supportsMultiFraming ? (
                <div
                  role="group"
                  aria-label={locale === 'zh' ? '画幅景别' : 'Framing'}
                  className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5"
                >
                  {framingButtons.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onUpdateParameters({ framing: f })}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        portrait.parameters.framing === f
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] font-semibold shadow-2xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {m.framing[f]}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-[var(--ink-muted)] whitespace-nowrap">
                  {activeStylePack.framingSupport[locale]}
                </span>
              )}

              <div
                role="group"
                aria-label={locale === 'zh' ? '渲染风格' : 'Render mode'}
                className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5"
              >
                {(['archival-color', 'clay-mono', 'line-sketch'] as PortraitRenderMode[]).map(
                  (mode) => {
                    const active = (portrait.parameters.renderMode ?? 'archival-color') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateParameters({ renderMode: mode })}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-[var(--ink-primary)] text-white'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {m.renderMode[mode]}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Layer 1 Style Switcher (Clean Single-Row Horizontal Rail for All 6 Styles) */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-[var(--ink-muted)] whitespace-nowrap shrink-0 pr-1">
              {m.styleLabel}
            </span>
            {PORTRAIT_STYLE_PACKS.map((pack) => {
              const active = activeStyleId === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => onSwitchStyle(pack.id)}
                  title={pack.summary[locale]}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {pack.shortName[locale]}
                </button>
              );
            })}
          </div>

          {/* Row 3: Active Style Quick Starting Looks Strip */}
          {quickLookThumbs.length > 0 && (
            <div className="mt-4 flex items-center gap-2.5 overflow-x-auto pb-1">
              {quickLookThumbs.map(({ look, renderResult: thumbResult }) => {
                const isCurrentLook =
                  portrait.seed === look.seed &&
                  portrait.parameters.framing === look.framing &&
                  (portrait.parameters.renderMode ?? 'archival-color') === look.renderMode;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => onApplyQuickLook(activeStylePack.id, look)}
                    className={`group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors shrink-0 ${
                      isCurrentLook
                        ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/50'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 hover:border-[var(--paper-rule-strong)] hover:bg-[var(--paper-surface)]'
                    }`}
                  >
                    <div className="h-10 w-10 overflow-hidden rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] shrink-0">
                      <PortraitStagePreview renderResult={thumbResult} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 pr-1">
                      <div className="text-xs font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                        {look.title[locale]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--ink-muted)] whitespace-nowrap">
                        {look.subtitle[locale]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Two-Column Studio Workbench: Sticky Stage (5 cols) + High-Density Inspector (7 cols) */}
      <div className="mx-auto max-w-[1360px] px-6 py-7">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* Left Sticky Stage Column (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 min-w-0">
            <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-4 sm:p-5">
              {/* Layer 2 & 3 Controls: Seed Input + New Character + Vary Look + Reset */}
              <form onSubmit={handleReplaySeed} className="flex items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <input
                    id="atelier-seed-input"
                    type="text"
                    value={seedDraft}
                    onChange={(e) => setSeedDraft(e.target.value)}
                    aria-label={m.seedLabel}
                    className="w-full rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] py-1.5 pl-2.5 pr-8 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--ink-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopySeed}
                    aria-label={m.seedCopyAria}
                    title={m.seedCopyAria}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    {copiedSeed ? (
                      <Check className="h-3 w-3 text-[var(--accent-vermilion)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRollCharacter()}
                  title={m.newCharacterHint}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                >
                  <Dices className="h-3.5 w-3.5" />
                  <span>{m.newCharacter}</span>
                </button>

                <button
                  type="button"
                  onClick={onVaryParameters}
                  title={m.varyParametersHint}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{m.varyParameters}</span>
                </button>

                <button
                  type="submit"
                  title={m.seedReplayHint}
                  aria-label={m.seedReplay}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </form>

              {/* Quiet Override & Fixed-Person Status Row */}
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                <span className="truncate">
                  {overrideCount > 0
                    ? locale === 'zh'
                      ? `当前手动微调 ${overrideCount} 项（点「随机参数」保持当前人物不变）`
                      : `${overrideCount} manual overrides · Vary Look keeps person fixed`
                    : locale === 'zh'
                      ? '由当前 Seed 驱动 · 点「随机参数」可固定人物换造型'
                      : 'Driven by Seed · Vary Look keeps person fixed'}
                </span>
                {overrideCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetOverrides}
                    className="font-medium text-[var(--accent-vermilion)] hover:underline whitespace-nowrap shrink-0"
                  >
                    {locale === 'zh' ? '全部随种子' : 'Reset all'}
                  </button>
                )}
              </div>

              {/* Portrait Canvas with Smooth Camera Focus Projection */}
              <div className="mt-3.5 overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)]">
                <div
                  className={`mx-auto w-full ${
                    isFullBodyCanvas ? 'aspect-[4/5]' : 'aspect-square'
                  }`}
                >
                  <PortraitStagePreview
                    renderResult={renderResult}
                    cameraFocus={canUseCameraFocus ? cameraFocus : 'overview'}
                    framing={portrait.parameters.framing}
                    animateCamera={canUseCameraFocus}
                    showAnchors={capabilities.guideOverlay === 'anchors' && showGuides}
                    showGrid={capabilities.guideOverlay === 'anchors' && showGuides}
                    showCheckerboard={showCheckerboard}
                    className="h-full w-full"
                  />
                </div>
              </div>

              {/* Capability-Driven Camera Focus Lens Strip (Full-Body / 3-4 Figures Only) */}
              {canUseCameraFocus && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 px-2.5 py-1.5">
                  <div className="flex items-center gap-1">
                    {focusRegions.map((item) => {
                      const active = cameraFocus === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setCameraFocus(item.key)}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[var(--ink-primary)] text-white'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAutoFocusCamera((v) => !v)}
                    title={
                      locale === 'zh'
                        ? '切换右侧编辑页签时自动平滑推进镜头，不影响导出画幅'
                        : 'Smoothly zoom preview camera to edited region without changing export framing'
                    }
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      autoFocusCamera
                        ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Focus className="h-3 w-3" />
                    <span>{locale === 'zh' ? '自动聚焦' : 'Auto-Focus'}</span>
                  </button>
                </div>
              )}

              {/* Compact Canvas Toolbar: Undo/Redo + Guides + Circular Paper Swatches */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    aria-label={common.actions.undo}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] disabled:opacity-35"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    aria-label={common.actions.redo}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] disabled:opacity-35"
                  >
                    <Redo2 className="h-3.5 w-3.5" />
                  </button>

                  {supportsGuides && (
                    <button
                      type="button"
                      onClick={() => setShowGuides((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                        showGuides
                          ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                          : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Crosshair className="h-3 w-3" />
                      <span>
                        {renderResult.engine === 'character-svg'
                          ? locale === 'zh'
                            ? '骨骼参考线'
                            : 'Rig Guides'
                          : m.anchorsToggle}
                      </span>
                    </button>
                  )}
                </div>

                {/* Paper / Backdrop Circular Swatches */}
                <div className="flex items-center gap-1.5">
                  {PAPER_SWATCHES.map((swatch) => {
                    const active = !showCheckerboard && portrait.parameters.paperStock === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        title={m.paper[swatch.id]}
                        aria-label={m.paper[swatch.id]}
                        onClick={() => {
                          setShowCheckerboard(false);
                          onUpdateParameters({ paperStock: swatch.id });
                        }}
                        className={`h-5 w-5 rounded-full border transition-transform ${
                          active
                            ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)]/35 scale-105'
                            : 'border-[var(--paper-rule-strong)] hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                  <button
                    type="button"
                    title={m.checkerboardToggle}
                    aria-label={m.checkerboardToggle}
                    onClick={() => setShowCheckerboard((v) => !v)}
                    className={`studio-checkerboard h-5 w-5 rounded-full border transition-transform ${
                      showCheckerboard
                        ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)]/35 scale-105'
                        : 'border-[var(--paper-rule-strong)] hover:scale-105'
                    }`}
                  />
                </div>
              </div>

              {/* Quick Head Angle Strip */}
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--paper-rule)] pt-3">
                <span className="text-[11px] font-medium text-[var(--ink-muted)] whitespace-nowrap">
                  {m.headAngleStripTitle}
                </span>
                <div className="inline-flex items-center gap-1">
                  {HEAD_ANGLE_PRESETS.map((angle) => {
                    const active = portrait.parameters.headTilt === angle;
                    return (
                      <button
                        key={angle}
                        type="button"
                        onClick={() => onUpdateParameters({ headTilt: angle })}
                        className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                          active
                            ? 'bg-[var(--ink-primary)] text-white'
                            : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {angle > 0 ? `+${angle}°` : `${angle}°`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Character Identity Name + Primary Actions */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--paper-rule)] pt-3.5">
                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => onUpdateMeta({ name: e.target.value })}
                    aria-label={m.nameAria}
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 font-display text-sm font-semibold text-[var(--ink-primary)] hover:border-[var(--paper-rule)] focus:border-[var(--ink-primary)] focus:bg-[var(--paper-canvas)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={localizedMeta.archetype}
                    onChange={(e) => onUpdateMeta({ archetype: e.target.value })}
                    aria-label={m.roleAria}
                    className="w-full rounded border border-transparent bg-transparent px-1 text-[11px] text-[var(--ink-muted)] hover:border-[var(--paper-rule)] focus:border-[var(--ink-primary)] focus:bg-[var(--paper-canvas)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span>{savedNotice ? m.saved : m.saveEdition}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenDossier}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                  >
                    <span>{m.handoffCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right High-Density Tabbed Workbench Column (7 cols) */}
          <div className="lg:col-span-7 min-w-0">
            {renderResult.engine === 'character-svg' && (
              <CharacterSvgInspector
                styleId={renderResult.styleId}
                framing={portrait.parameters.framing}
                headTilt={portrait.parameters.headTilt}
                overrides={portrait.characterSvgOverrides ?? {}}
                resolved={renderResult.output.resolvedTraits}
                atelierPins={atelierPins}
                onUpdateOverrides={onUpdateCharacterSvgOverrides}
                onUpdateHeadTilt={(headTilt) => onUpdateParameters({ headTilt })}
                onSwitchFraming={(framing) => onUpdateParameters({ framing })}
                onTogglePin={onTogglePin}
                onClearPins={onClearPins}
                onFocusRegionChange={handleInspectorRegionChange}
              />
            )}

            {renderResult.engine === 'vector-core' && (
              <NativeVectorInspector
                portrait={portrait}
                atelierPins={atelierPins}
                onUpdateSelections={onUpdateSelections}
                onUpdateParameters={onUpdateParameters}
                onUpdatePalette={onUpdatePalette}
                onTogglePin={onTogglePin}
                onClearPins={onClearPins}
                onFocusRegionChange={handleInspectorRegionChange}
              />
            )}

            {renderResult.engine === 'dicebear' && (
              <ExternalTraitInspector
                styleId={renderResult.styleId}
                licenseNote={activeStylePack.licenseNote[locale]}
                traits={portrait.externalTraits ?? {}}
                resolvedTraits={renderResult.output.resolvedTraits}
                atelierPins={atelierPins}
                headTilt={portrait.parameters.headTilt}
                onUpdateTraits={onUpdateExternalTraits}
                onUpdateHeadTilt={(headTilt) => onUpdateParameters({ headTilt })}
                onTogglePin={onTogglePin}
                onClearPins={onClearPins}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
