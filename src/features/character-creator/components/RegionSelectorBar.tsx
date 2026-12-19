import React, { useId, useMemo } from 'react';
import { Compass, Dices, Palette, Sparkles } from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import {
  ALL_STYLE_OPTIONS,
  REGION_GROUPS,
  getPresetsForSelection,
  getRegionDefinition,
  getRegionGroupMeta,
  getStyleOptionMeta,
  getSubRegionsForGroup,
} from '../../../packages/character-data';
import { composeFigure, getEngineCuratedPresets } from '../../../packages/character-engine';
import type { ArtEngineId, FigureCharacter, RegionGroupId, RegionId, StyleId } from '../types';

interface RegionSelectorBarProps {
  activeEngineId: ArtEngineId;
  activeGroupId: RegionGroupId;
  subRegionScope: 'all' | RegionId;
  activeStyleId: StyleId;
  activeCharacterName: string;
  onSelectGroup: (groupId: RegionGroupId) => void;
  onSelectSubRegion: (scope: 'all' | RegionId) => void;
  onSelectStyle: (styleId: StyleId) => void;
  onApplyPreset: (preset: FigureCharacter) => void;
  onRollInRegion: () => void;
}

/**
 * Orthogonal Region × Style Control Bar:
 * - Row 1 (Region): Cultural person base (China 5 sub-regions / JP-KR / Europe & Americas)
 * - Row 2 (Style): Cross-regional wardrobe aesthetic (New-Chinese, Ming Hanfu, Urban Commute, Street-Tech, Euro Vintage, JP/KR Minimal)
 * - Row 3: Combined description + Quick Regional Archetype thumbnails
 */
export const RegionSelectorBar: React.FC<RegionSelectorBarProps> = ({
  activeEngineId,
  activeGroupId,
  subRegionScope,
  activeStyleId,
  activeCharacterName,
  onSelectGroup,
  onSelectSubRegion,
  onSelectStyle,
  onApplyPreset,
  onRollInRegion,
}) => {
  const { locale } = useI18n();
  const uid = useId().replace(/:/g, '');

  const groupMeta = getRegionGroupMeta(activeGroupId);
  const subRegions = useMemo(() => getSubRegionsForGroup(activeGroupId), [activeGroupId]);
  const hasMultipleSubs = subRegions.length > 1;
  const activeSubMeta =
    hasMultipleSubs && subRegionScope !== 'all'
      ? getRegionDefinition(subRegionScope)
      : null;

  const activeStyleMeta = getStyleOptionMeta(activeStyleId);

  const presets = useMemo(() => {
    const enginePresets = getEngineCuratedPresets(activeEngineId);
    if (enginePresets.length > 0) {
      const matchingGroup = enginePresets.filter((p) => p.regionGroup === activeGroupId);
      const others = enginePresets.filter((p) => p.regionGroup !== activeGroupId);
      return [...matchingGroup, ...others].slice(0, 4);
    }
    return getPresetsForSelection(activeGroupId, subRegionScope).map((p) => ({
      ...p,
      artEngine: activeEngineId,
    }));
  }, [activeEngineId, activeGroupId, subRegionScope]);

  const presetThumbs = useMemo(() => {
    return presets.map((preset) => {
      const composed = composeFigure(preset, {
        backdropColor: null,
        showGuides: false,
        gaze: { dx: 0, dy: 0 },
        clipPrefix: `reg-${uid}-${activeEngineId}-${preset.id}`,
      });
      return {
        preset,
        innerSvg: scopeSvgIds(composed.innerSvg, `reg-${uid}-${activeEngineId}-${preset.id}`),
      };
    });
  }, [presets, uid, activeEngineId]);

  const regionShort = activeSubMeta
    ? activeSubMeta.shortLabel[locale]
    : groupMeta.shortLabel[locale];

  const rollButtonLabel =
    activeStyleId !== 'all'
      ? locale === 'zh'
        ? `按「${regionShort} × ${activeStyleMeta.shortLabel.zh}」生成`
        : `Roll ${regionShort} × ${activeStyleMeta.shortLabel.en}`
      : activeSubMeta
        ? locale === 'zh'
          ? `按「${groupMeta.shortLabel.zh} · ${activeSubMeta.shortLabel.zh}」生成`
          : `Roll ${activeSubMeta.shortLabel.en}`
        : locale === 'zh'
          ? `按「${groupMeta.shortLabel.zh}」生成`
          : `Roll ${groupMeta.shortLabel.en}`;

  const taglineText =
    activeStyleId !== 'all'
      ? `${activeStyleMeta.label[locale]} · ${activeStyleMeta.tagline[locale]}`
      : activeSubMeta
        ? activeSubMeta.tagline[locale]
        : groupMeta.tagline[locale];

  return (
    <div className="mt-3 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-4 py-3">
      {/* Row 1: Region Base (Person / Skin / Hair / Facial Identity) + Roll CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
            <Compass className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
            <span>{locale === 'zh' ? '地域基底' : 'Region'}</span>
          </div>

          <div className="inline-flex items-center rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5">
            {REGION_GROUPS.map((group) => {
              const active = group.id === activeGroupId;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onSelectGroup(group.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? group.id === 'china'
                        ? 'bg-[var(--accent-vermilion)] text-white shadow-xs'
                        : 'bg-[var(--ink-primary)] text-white shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {group.label[locale]}
                </button>
              );
            })}
          </div>

          {/* Optional Sub-Region refinement (only shown when macro category has >1 sub-region) */}
          {hasMultipleSubs && (
            <div className="flex flex-wrap items-center gap-1 pl-1 text-[11px]">
              <span className="text-[var(--ink-muted)] mr-0.5 whitespace-nowrap">
                {locale === 'zh' ? '细分：' : 'Sub:'}
              </span>
              <button
                type="button"
                onClick={() => onSelectSubRegion('all')}
                className={`rounded-md px-2 py-0.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                    className={`rounded-md px-2 py-0.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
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
        </div>

        <button
          type="button"
          onClick={onRollInRegion}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-vermilion)]/45 bg-[var(--accent-vermilion-soft)]/55 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-vermilion)] transition-colors hover:bg-[var(--accent-vermilion)] hover:text-white whitespace-nowrap shrink-0"
        >
          <Dices className="h-3.5 w-3.5" />
          <span>{rollButtonLabel}</span>
        </button>
      </div>

      {/* Row 2: Orthogonal Dressing Style (Cross-Regional: works for China / JP-KR / Europe & Americas) */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[var(--paper-rule)] pt-2.5">
        <div className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
          <Palette className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
          <span>{locale === 'zh' ? '穿搭风格' : 'Style'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {ALL_STYLE_OPTIONS.map((styleOpt) => {
            const active = styleOpt.id === activeStyleId;
            return (
              <button
                key={styleOpt.id}
                type="button"
                onClick={() => onSelectStyle(styleOpt.id)}
                aria-pressed={active}
                title={styleOpt.tagline[locale]}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white font-semibold shadow-xs'
                    : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {styleOpt.label[locale]}
              </button>
            );
          })}
        </div>

        <span className="ml-auto hidden text-[10px] text-[var(--ink-muted)] xl:inline whitespace-nowrap">
          {locale === 'zh'
            ? '跨地域通用 · 切换风格自动换装并保留面容与肤发特征'
            : 'Cross-regional · swaps outfit while preserving face, skin & hair'}
        </span>
      </div>

      {/* Row 3: Tagline + Quick Regional Archetype Strip */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-rule)] pt-2.5">
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] min-w-0">
          <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent-vermilion)]/80" />
          <span className="truncate">{taglineText}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)] whitespace-nowrap">
            {locale === 'zh' ? '典型人物' : 'Archetypes'}
          </span>
          {presetThumbs.map(({ preset, innerSvg }) => {
            const isMatched = activeCharacterName === preset.name;
            const styleLabel =
              preset.styleId !== 'all'
                ? getStyleOptionMeta(preset.styleId).shortLabel[locale]
                : null;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`group inline-flex items-center gap-2 rounded-xl border px-2 py-1 text-left transition-colors ${
                  isMatched
                    ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/45'
                    : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 hover:border-[var(--paper-rule-strong)] hover:bg-[var(--paper-canvas)]'
                }`}
              >
                <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="78 20 164 205"
                    preserveAspectRatio="xMidYMid meet"
                    className="h-full w-full block transition-transform duration-200 group-hover:scale-105"
                    dangerouslySetInnerHTML={{ __html: innerSvg }}
                  />
                </span>
                <span className="flex flex-col leading-tight min-w-0 max-w-[146px]">
                  <span className="truncate text-[11px] font-semibold text-[var(--ink-primary)]">
                    {preset.name.split(' · ')[0]}
                    {styleLabel ? (
                      <span className="ml-1 font-normal text-[10px] text-[var(--ink-muted)]">
                        · {styleLabel}
                      </span>
                    ) : null}
                  </span>
                  <span className="truncate text-[10px] text-[var(--ink-muted)]">
                    {preset.role}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
