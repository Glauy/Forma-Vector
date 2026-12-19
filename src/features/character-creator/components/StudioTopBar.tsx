import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Columns3,
  Dices,
  Download,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Maximize2,
  Redo2,
  Sparkles,
  Undo2,
  Users,
} from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import {
  ALL_STYLE_OPTIONS,
  REGION_GROUPS,
  STYLE_CATEGORY_MAP,
  getPresetsForSelection,
  getRegionDefinition,
  getRegionGroupMeta,
  getStyleOptionMeta,
  getSubRegionsForGroup,
} from '../../../packages/character-data';
import {
  ART_ENGINE_LIST,
  composeFigure,
  getArtEngineDescriptor,
  getEngineCuratedPresets,
} from '../../../packages/character-engine';
import type { ArtEngineId, FigureCharacter, RegionGroupId, RegionId, StyleId } from '../types';

export type StudioLayoutMode = 'studio' | 'canvas';

interface StudioTopBarProps {
  characterName: string;
  activeCharacterId: string;
  activeSeed?: string;
  onChangeName: (name: string) => void;
  castCount: number;
  onOpenCast: () => void;
  activeEngineId: ArtEngineId;
  onSelectEngine: (engineId: ArtEngineId) => void;
  activeGroupId: RegionGroupId;
  subRegionScope: 'all' | RegionId;
  activeStyleId: StyleId;
  onSelectGroup: (groupId: RegionGroupId) => void;
  onSelectSubRegion: (scope: 'all' | RegionId) => void;
  onSelectStyle: (styleId: StyleId) => void;
  onApplyPreset: (preset: FigureCharacter) => void;
  onRollInRegion: () => void;
  layoutMode: StudioLayoutMode;
  onChangeLayoutMode: (mode: StudioLayoutMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onExportSvg: () => void;
  onExportPng: () => void;
  exportingPng: boolean;
  doneMode: boolean;
  tipVisible: boolean;
  onToggleTip: () => void;
  onExitStudio?: () => void;
}

/**
 * Docked Dual-Strip Workspace Header:
 * - Row 1 (Primary Workspace Bar): Back · Character Identity · Cast · 6 Art Style Engines · Docked/Focus Switch · History & Exports
 * - Row 2 (Unified Context Strip): Unified Base Model Gallery Popover · Region (when supported) · Style Theme Scope · Contextual Randomizer
 * Strictly docked in flow so it never occludes sidebars or triggers jarring hover-show/hide jumps.
 */
export const StudioTopBar: React.FC<StudioTopBarProps> = ({
  characterName,
  activeCharacterId,
  activeSeed,
  onChangeName,
  castCount,
  onOpenCast,
  activeEngineId,
  onSelectEngine,
  activeGroupId,
  subRegionScope,
  activeStyleId,
  onSelectGroup,
  onSelectSubRegion,
  onSelectStyle,
  onApplyPreset,
  onRollInRegion,
  layoutMode,
  onChangeLayoutMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onExportSvg,
  onExportPng,
  exportingPng,
  doneMode,
  tipVisible,
  onToggleTip,
  onExitStudio,
}) => {
  const { locale, toggleLocale, messages } = useI18n();
  const uid = useId().replace(/:/g, '');
  const [archetypesOpen, setArchetypesOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const engineMeta = getArtEngineDescriptor(activeEngineId);
  const supportsRegions = engineMeta.supportsRegionSelector;

  useEffect(() => {
    setArchetypesOpen(false);
  }, [activeEngineId]);

  useEffect(() => {
    if (!archetypesOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setArchetypesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setArchetypesOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [archetypesOpen]);

  const groupMeta = getRegionGroupMeta(activeGroupId);
  const subRegions = useMemo(() => getSubRegionsForGroup(activeGroupId), [activeGroupId]);
  const hasMultipleSubs = subRegions.length > 1;
  const activeSubMeta =
    hasMultipleSubs && subRegionScope !== 'all'
      ? getRegionDefinition(subRegionScope)
      : null;
  const activeStyleMeta = getStyleOptionMeta(activeStyleId);

  const scopedStyleOptions = useMemo(
    () => ALL_STYLE_OPTIONS.filter((opt) => engineMeta.supportedStyles.includes(opt.id)),
    [engineMeta.supportedStyles]
  );

  // Unified list of curated base presets for the active Art Style Engine
  const basePresets = useMemo(() => {
    if (supportsRegions) {
      return getPresetsForSelection(activeGroupId, subRegionScope).map((p) => ({
        ...p,
        artEngine: activeEngineId,
      }));
    }
    return getEngineCuratedPresets(activeEngineId);
  }, [supportsRegions, activeEngineId, activeGroupId, subRegionScope]);

  const activePresetMatch = useMemo(
    () =>
      basePresets.find(
        (preset) =>
          (activeSeed && preset.seed && activeSeed === preset.seed) ||
          activeCharacterId === preset.id
      ) ?? null,
    [basePresets, activeSeed, activeCharacterId]
  );

  const basePresetThumbs = useMemo(() => {
    if (!archetypesOpen) return [];
    return basePresets.map((preset) => {
      const composed = composeFigure(preset, {
        backdropColor: null,
        showGuides: false,
        gaze: { dx: 0, dy: 0 },
        clipPrefix: `pop-${uid}-${activeEngineId}-${preset.id}`,
      });
      return {
        preset,
        innerSvg: scopeSvgIds(composed.innerSvg, `pop-${uid}-${activeEngineId}-${preset.id}`),
      };
    });
  }, [archetypesOpen, basePresets, uid, activeEngineId]);

  const regionShort = activeSubMeta
    ? activeSubMeta.shortLabel[locale]
    : groupMeta.shortLabel[locale];

  const rollScopeHint = supportsRegions
    ? activeStyleId !== 'all'
      ? `${regionShort} · ${activeStyleMeta.shortLabel[locale]}`
      : regionShort
    : activeStyleId !== 'all'
      ? `${engineMeta.shortLabel[locale]} · ${activeStyleMeta.shortLabel[locale]}`
      : engineMeta.shortLabel[locale];

  return (
    <div className="border-b border-[var(--paper-rule)] bg-[var(--paper-surface)]">
      <div className="mx-auto w-full max-w-[1680px] px-3 sm:px-5">
        {/* Row 1: Navigation & Character Identity · 6 Art Style Engines · View & Output */}
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 py-2">
          {/* Left Identity Cluster */}
          <div className="flex items-center gap-1.5 min-w-0 shrink-0">
            {onExitStudio && (
              <>
                <button
                  type="button"
                  onClick={onExitStudio}
                  aria-label={locale === 'zh' ? '退出创作台并返回首页' : 'Exit studio'}
                  className="group inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--paper-canvas)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
                  <span>{locale === 'zh' ? '返回' : 'Back'}</span>
                </button>
                <span className="h-4 w-px bg-[var(--paper-rule)] shrink-0" aria-hidden="true" />
              </>
            )}

            <input
              type="text"
              value={characterName}
              onChange={(e) => onChangeName(e.target.value)}
              aria-label={locale === 'zh' ? '角色名称' : 'Character name'}
              placeholder={locale === 'zh' ? '未命名角色' : 'Untitled'}
              className="w-[126px] sm:w-[152px] xl:w-[196px] truncate rounded-lg border border-transparent bg-transparent px-2 py-1 font-display text-sm font-semibold text-[var(--ink-primary)] hover:border-[var(--paper-rule)] focus:border-[var(--accent-vermilion)] focus:bg-[var(--paper-canvas)] focus:outline-none"
            />

            <button
              type="button"
              onClick={onOpenCast}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0 tabular-nums"
            >
              <Users className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
              <span>{locale === 'zh' ? `阵容 ${castCount}` : `Cast ${castCount}`}</span>
            </button>
          </div>

          {/* Center 6 Art Style Engines */}
          {!doneMode && (
            <div
              role="tablist"
              aria-label={locale === 'zh' ? '角色画风体系' : 'Character Art Style'}
              className="order-3 lg:order-2 flex w-full lg:w-auto items-center gap-0.5 overflow-x-auto rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5 min-w-0"
            >
              {ART_ENGINE_LIST.map((engine) => {
                const active = engine.id === activeEngineId;
                return (
                  <button
                    key={engine.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectEngine(engine.id)}
                    title={engine.tagline[locale]}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[var(--ink-primary)] text-white font-semibold'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: active ? '#ffffff' : engine.accentSwatch,
                        opacity: active ? 0.85 : 0.9,
                      }}
                    />
                    <span>{engine.shortLabel[locale]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Right Utilities & Output */}
          <div className="order-2 lg:order-3 flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title={messages.common.actions.undo}
                aria-label={messages.common.actions.undo}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title={messages.common.actions.redo}
                aria-label={messages.common.actions.redo}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {!doneMode && (
              <div
                role="group"
                aria-label={locale === 'zh' ? '工作区视图' : 'Workspace View'}
                className="hidden lg:inline-flex items-center gap-0.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeLayoutMode('studio')}
                  aria-pressed={layoutMode === 'studio'}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    layoutMode === 'studio'
                      ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] font-semibold shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Columns3 className="h-3 w-3" />
                  <span>{locale === 'zh' ? '三栏' : 'Studio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLayoutMode('canvas')}
                  aria-pressed={layoutMode === 'canvas'}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    layoutMode === 'canvas'
                      ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] font-semibold shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>{locale === 'zh' ? '专注' : 'Focus'}</span>
                </button>
              </div>
            )}

            {!doneMode && (
              <>
                <button
                  type="button"
                  onClick={onExportSvg}
                  className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--ink-primary)] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>SVG</span>
                </button>
                <button
                  type="button"
                  onClick={onExportPng}
                  disabled={exportingPng}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>
                    {exportingPng ? (locale === 'zh' ? '渲染中' : '...') : 'PNG'}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleLocale}
              title={messages.common.actions.toggleLanguage}
              aria-label={messages.common.actions.toggleLanguage}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
            >
              <Globe className="h-3 w-3 text-[var(--accent-vermilion)]" />
              <span>{locale === 'zh' ? 'EN' : '中'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTip}
              aria-pressed={tipVisible}
              title={locale === 'zh' ? '显示/隐藏操作说明' : 'Toggle studio guide'}
              aria-label={locale === 'zh' ? '操作说明' : 'Studio guide'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                tipVisible
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                  : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Unified Style Context & Preset Strip */}
      {!doneMode && (
        <div className="border-t border-[var(--paper-rule)]/70 bg-[var(--paper-canvas)]/55">
          <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-1.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {/* Unified Base Model Gallery Popover across ALL 6 Art Engines */}
              <div className="relative shrink-0" ref={popoverRef}>
                <button
                  type="button"
                  onClick={() => setArchetypesOpen((v) => !v)}
                  aria-expanded={archetypesOpen}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    archetypesOpen
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--paper-rule-strong)]'
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[var(--accent-vermilion)]" />
                  <span>
                    {activePresetMatch
                      ? `${locale === 'zh' ? '原型' : 'Base'} · ${activePresetMatch.name.split(' · ')[0]}`
                      : locale === 'zh'
                        ? `基础原型 (${basePresets.length})`
                        : `Base Models (${basePresets.length})`}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${archetypesOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {archetypesOpen && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-[340px] sm:w-[460px] max-h-[65vh] overflow-y-auto rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-[var(--paper-rule)] pb-2 mb-2.5">
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {locale === 'zh'
                          ? `载入「${engineMeta.shortLabel.zh}」基础原型`
                          : `Load ${engineMeta.shortLabel.en} Base Model`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setArchetypesOpen(false)}
                        className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      >
                        {locale === 'zh' ? '收起' : 'Close'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {basePresetThumbs.map(({ preset, innerSvg }) => {
                        const isSelected =
                          (activeSeed && preset.seed && activeSeed === preset.seed) ||
                          activeCharacterId === preset.id;
                        const styleLabel =
                          preset.styleId !== 'all'
                            ? getStyleOptionMeta(preset.styleId).shortLabel[locale]
                            : null;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              onApplyPreset(preset);
                              setArchetypesOpen(false);
                            }}
                            className={`group flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors ${
                              isSelected
                                ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/35'
                                : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 hover:border-[var(--accent-vermilion)] hover:bg-[var(--paper-canvas)]'
                            }`}
                          >
                            <span
                              className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-[var(--paper-rule)]"
                              style={{ backgroundColor: engineMeta.defaultBackdrop }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="76 18 168 195"
                                preserveAspectRatio="xMidYMid meet"
                                className="h-full w-full block transition-transform duration-200 group-hover:scale-105"
                                dangerouslySetInnerHTML={{ __html: innerSvg }}
                              />
                            </span>
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="block truncate text-xs font-semibold text-[var(--ink-primary)]">
                                {preset.name.split(' · ')[0]}
                              </span>
                              <span className="mt-0.5 block truncate text-[10px] text-[var(--ink-muted)]">
                                {styleLabel ? `${styleLabel} · ` : ''}
                                {preset.role}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Region Selector (when Art Style Engine supports cultural sub-regions) */}
              {supportsRegions && (
                <>
                  <div className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5 shrink-0">
                    {REGION_GROUPS.map((group) => {
                      const active = group.id === activeGroupId;
                      return (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => onSelectGroup(group.id)}
                          aria-pressed={active}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? group.id === 'china'
                                ? 'bg-[var(--accent-vermilion)] text-white'
                                : 'bg-[var(--ink-primary)] text-white'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {group.shortLabel[locale]}
                        </button>
                      );
                    })}
                  </div>

                  {hasMultipleSubs && (
                    <div className="flex flex-wrap items-center gap-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => onSelectSubRegion('all')}
                        className={`rounded-md px-2 py-0.5 font-medium whitespace-nowrap transition-colors ${
                          subRegionScope === 'all'
                            ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {locale === 'zh' ? '全部' : 'All'}
                      </button>
                      {subRegions.map((sub) => {
                        const active = subRegionScope === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => onSelectSubRegion(sub.id)}
                            className={`rounded-md px-2 py-0.5 font-medium whitespace-nowrap transition-colors ${
                              active
                                ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {sub.shortLabel[locale]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              <span className="hidden md:inline-block h-4 w-px bg-[var(--paper-rule)] shrink-0" aria-hidden="true" />

              {/* Scoped Wardrobe Theme Filter */}
              <div className="flex flex-wrap items-center gap-1 min-w-0">
                <span className="hidden xl:inline-block text-[10px] font-medium text-[var(--ink-muted)] mr-0.5 whitespace-nowrap">
                  {locale === 'zh' ? '主题' : 'Theme'}
                </span>
                {scopedStyleOptions.map((styleOpt) => {
                  const active = styleOpt.id === activeStyleId;
                  const catPrefix = styleOpt.categoryId
                    ? `${STYLE_CATEGORY_MAP[styleOpt.categoryId].label[locale]} · `
                    : '';
                  return (
                    <button
                      key={styleOpt.id}
                      type="button"
                      onClick={() => onSelectStyle(styleOpt.id)}
                      aria-pressed={active}
                      title={`${catPrefix}${styleOpt.tagline[locale]}`}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[var(--ink-primary)] text-white font-semibold'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-surface)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {styleOpt.id === 'all'
                        ? locale === 'zh'
                          ? '自由混搭'
                          : 'Mix'
                        : styleOpt.shortLabel[locale]}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onRollInRegion}
              title={
                locale === 'zh'
                  ? `按当前「${rollScopeHint}」规则随机生成（保留锁定图层）`
                  : `Randomize within ${rollScopeHint} (keeps locked layers)`
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-vermilion)]/40 bg-[var(--accent-vermilion-soft)]/55 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-vermilion)] transition-colors hover:bg-[var(--accent-vermilion)] hover:text-white whitespace-nowrap shrink-0"
            >
              <Dices className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '按主题随机' : 'Roll Theme'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
