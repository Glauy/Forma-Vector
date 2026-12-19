import React, { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { DismissibleTipBar } from '../components/DismissibleTipBar';
import { PortraitStagePreview } from '../components/PortraitStagePreview';
import { CURATED_PORTRAIT_PRESETS } from '../data/portrait/presets';
import {
  getStylePack,
  PORTRAIT_STYLE_PACKS,
  type PortraitStylePack,
  type StyleCategory,
} from '../data/portrait/styles';
import {
  clampFramingToStyle,
  formatPoseCapabilityLabel,
  resolveStyleCapabilities,
  supportsFullBody,
} from '../features/portrait/capabilities';
import { resolvePortraitRender } from '../features/portrait/engines/resolvePortraitRender';
import { generateCharacterInStyle } from '../features/portrait/portraitGenerator';
import { getViewBoxForFraming } from '../features/portrait/portraitRegistry';
import { useI18n } from '../hooks/useI18n';
import { localizePersonaName, localizePresetMeta } from '../lib/i18n/catalog';
import type {
  PortraitDnaRecord,
  PortraitFraming,
  PortraitRenderMode,
  PortraitStyleId,
} from '../types/portrait';
import { generateReadableSeed } from '../utils/seed';

interface LookbookPageProps {
  savedWorks: PortraitDnaRecord[];
  tipVisible: boolean;
  onDismissTip: () => void;
  onStartWithStyle: (styleId: PortraitStyleId, seed?: string) => void;
  onEditInAtelier: (record: PortraitDnaRecord) => void;
  onViewDossier: (record: PortraitDnaRecord) => void;
  onDeleteSaved: (id: string) => void;
}

type StyleFilter = 'all' | 'full-body-rig' | StyleCategory;
type PreviewFraming = 'default' | 'bust' | 'full-body';
type PreviewRenderMode = 'default' | PortraitRenderMode;

const BASE_TEMPLATE = CURATED_PORTRAIT_PRESETS[0];

function buildStyleSpecimenRecord(
  pack: PortraitStylePack,
  seed: string,
  framing: PortraitFraming,
  renderMode: PortraitRenderMode
): PortraitDnaRecord {
  const matchedLook = pack.quickLooks.find((l) => l.seed === seed);
  const generated = generateCharacterInStyle(BASE_TEMPLATE, pack.id, seed);
  return {
    ...generated,
    characterSvgOverrides: matchedLook?.characterSvgOverrides
      ? { ...matchedLook.characterSvgOverrides }
      : generated.characterSvgOverrides,
    externalTraits: matchedLook?.externalTraits
      ? { ...matchedLook.externalTraits }
      : generated.externalTraits,
    parameters: {
      ...generated.parameters,
      framing,
      renderMode,
    },
  };
}

/**
 * 风格目录页（Style Directory）：
 * 专注于浏览、筛选与实时对比全部 9 套自研/第三方 SVG 风格体系，
 * 并集中归档用户在「多风格定制」中保存的角色版本；不与首页总览混排。
 */
export const LookbookPage: React.FC<LookbookPageProps> = ({
  savedWorks,
  tipVisible,
  onDismissTip,
  onStartWithStyle,
  onEditInAtelier,
  onViewDossier,
  onDeleteSaved,
}) => {
  const { locale, messages } = useI18n();
  const isZh = locale === 'zh';
  const m = messages.lookbook;
  const framingMessages = messages.atelier.framing;
  const renderModeMessages = messages.atelier.renderMode;

  const [styleFilter, setStyleFilter] = useState<StyleFilter>('all');
  const [previewFraming, setPreviewFraming] = useState<PreviewFraming>('default');
  const [previewRenderMode, setPreviewRenderMode] = useState<PreviewRenderMode>('default');

  const [activeSeedsByStyle, setActiveSeedsByStyle] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PORTRAIT_STYLE_PACKS.forEach((pack) => {
      initial[pack.id] = pack.sampleSeeds[0];
    });
    return initial;
  });

  const filteredStyles = useMemo(() => {
    if (styleFilter === 'all') return PORTRAIT_STYLE_PACKS;
    if (styleFilter === 'full-body-rig') {
      return PORTRAIT_STYLE_PACKS.filter((pack) => supportsFullBody(pack.id));
    }
    return PORTRAIT_STYLE_PACKS.filter((pack) => pack.category === styleFilter);
  }, [styleFilter]);

  const categoryCounts = useMemo(
    () => ({
      all: PORTRAIT_STYLE_PACKS.length,
      fullBodyRig: PORTRAIT_STYLE_PACKS.filter((p) => supportsFullBody(p.id)).length,
      oriental: PORTRAIT_STYLE_PACKS.filter((p) => p.category === 'oriental').length,
      modern: PORTRAIT_STYLE_PACKS.filter((p) => p.category === 'modern').length,
      plugin: PORTRAIT_STYLE_PACKS.filter((p) => p.category === 'plugin').length,
    }),
    []
  );

  const handleShuffleStyleSeed = (pack: PortraitStylePack) => {
    const newSeed = generateReadableSeed(pack.seedPrefix);
    setActiveSeedsByStyle((prev) => ({ ...prev, [pack.id]: newSeed }));
  };

  const styleFilterTabs: Array<{ key: StyleFilter; label: string; count: number }> = [
    { key: 'all', label: isZh ? '全部风格' : 'All Styles', count: categoryCounts.all },
    {
      key: 'full-body-rig',
      label: isZh ? '全身与姿态' : 'Full-Body & Pose',
      count: categoryCounts.fullBodyRig,
    },
    { key: 'oriental', label: m.filters.neoChinese, count: categoryCounts.oriental },
    { key: 'modern', label: m.filters.modern, count: categoryCounts.modern },
    { key: 'plugin', label: m.filters.plugins, count: categoryCounts.plugin },
  ];

  const framingOptions: Array<{ key: PreviewFraming; label: string }> = [
    { key: 'default', label: m.previewFramingDefault },
    { key: 'bust', label: framingMessages.bust },
    { key: 'full-body', label: framingMessages['full-body'] },
  ];

  const renderModeOptions: Array<{ key: PreviewRenderMode; label: string }> = [
    { key: 'default', label: m.previewRenderModeDefault },
    { key: 'archival-color', label: renderModeMessages['archival-color'] },
    { key: 'clay-mono', label: renderModeMessages['clay-mono'] },
    { key: 'line-sketch', label: renderModeMessages['line-sketch'] },
  ];

  const overrideViewBox = useMemo(
    () => (previewFraming === 'default' ? undefined : getViewBoxForFraming(previewFraming)),
    [previewFraming]
  );

  return (
    <div>
      <DismissibleTipBar
        visible={tipVisible}
        title={m.tipTitle}
        description={m.tipDescription}
        onDismiss={onDismissTip}
      />

      {/* Dedicated Style Directory Header & Specimen Grid */}
      <section className="mx-auto max-w-[1360px] px-6 py-10">
        <div className="flex flex-col gap-5 border-b border-[var(--paper-rule)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[var(--ink-muted)]">
              {isZh ? '风格库 · 全部画风检索' : 'Style Library · Catalog'}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
              {m.sectionTitle}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--ink-secondary)]">
              {m.sectionSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartWithStyle('studio-oriental', 'Suzhou-Rain')}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{m.openAtelier}</span>
          </button>
        </div>

        {/* Filter Bar + Global Framing & Render Mode Controls */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={isZh ? '风格体系筛选' : 'Filter style systems'}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-1 self-start"
          >
            {styleFilterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={styleFilter === tab.key}
                onClick={() => setStyleFilter(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  styleFilter === tab.key
                    ? 'bg-[var(--ink-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start">
            <div className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5">
              {framingOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPreviewFraming(opt.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    previewFraming === opt.key
                      ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5">
              {renderModeOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPreviewRenderMode(opt.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    previewRenderMode === opt.key
                      ? 'bg-[var(--ink-primary)] text-white font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 9-Pack Interactive Style Grid */}
        <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredStyles.map((pack) => {
            const activeSeed = activeSeedsByStyle[pack.id] ?? pack.sampleSeeds[0];
            const caps = resolveStyleCapabilities(pack.id);
            const requestedFraming: PortraitFraming =
              previewFraming === 'default'
                ? pack.quickLooks[0]?.framing ?? 'bust'
                : previewFraming;
            const effectiveFraming = clampFramingToStyle(pack.id, requestedFraming);
            const fullBodyUnavailable =
              previewFraming === 'full-body' && !caps.supportedFramings.includes('full-body');
            const effectiveRenderMode: PortraitRenderMode =
              previewRenderMode === 'default' ? 'archival-color' : previewRenderMode;

            const mainRecord = buildStyleSpecimenRecord(
              pack,
              activeSeed,
              effectiveFraming,
              effectiveRenderMode
            );
            const mainRender = resolvePortraitRender(mainRecord);

            return (
              <article
                key={pack.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] transition-colors hover:border-[var(--paper-rule-strong)] min-w-0"
              >
                <button
                  type="button"
                  onClick={() => onStartWithStyle(pack.id, activeSeed)}
                  className="aspect-[4/4] w-full overflow-hidden border-b border-[var(--paper-rule)] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
                >
                  <PortraitStagePreview
                    renderResult={mainRender}
                    overrideViewBox={pack.engine === 'vector-core' ? overrideViewBox : undefined}
                    className="h-full w-full"
                  />
                </button>

                <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/70 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    {pack.sampleSeeds.map((sampleSeed) => {
                      const isSelected = activeSeed === sampleSeed;
                      const thumbRecord = buildStyleSpecimenRecord(
                        pack,
                        sampleSeed,
                        'bust',
                        effectiveRenderMode
                      );
                      const thumbRender = resolvePortraitRender(thumbRecord);
                      return (
                        <button
                          key={sampleSeed}
                          type="button"
                          onClick={() =>
                            setActiveSeedsByStyle((prev) => ({ ...prev, [pack.id]: sampleSeed }))
                          }
                          title={`${pack.name[locale]} · ${sampleSeed}`}
                          className={`h-10 w-10 overflow-hidden rounded-lg border transition-all shrink-0 cursor-pointer ${
                            isSelected
                              ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)]/25'
                              : 'border-[var(--paper-rule)] opacity-80 hover:opacity-100 hover:border-[var(--paper-rule-strong)]'
                          }`}
                        >
                          <PortraitStagePreview
                            renderResult={thumbRender}
                            className="h-full w-full"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleShuffleStyleSeed(pack)}
                    title={isZh ? '随机试看该风格样本' : 'Preview another random seed'}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{isZh ? '换样' : 'Try Seed'}</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)] truncate">
                      {pack.name[locale]}
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-muted)]">
                      <span>{formatPoseCapabilityLabel(caps, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pack.framingSupport[locale]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pack.traitSummary[locale]}</span>
                    </div>

                    {fullBodyUnavailable && (
                      <p className="mt-1.5 text-[11px] text-[var(--accent-vermilion)]">
                        {isZh
                          ? '当前为半身肖像风格（未挂载全身骨架扩展），试看保持半身展示'
                          : 'Bust-only portrait style (no full-body rig extension attached)'}
                      </p>
                    )}

                    <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                      {pack.summary[locale]}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--paper-rule)] pt-3.5">
                    <span className="text-[11px] text-[var(--ink-muted)] truncate pr-2">
                      {pack.licenseNote[locale]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartWithStyle(pack.id, activeSeed)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-vermilion)] transition-colors hover:text-[var(--accent-vermilion-hover)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isZh ? '进入定制' : 'Customize'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: User's Saved Character Editions */}
      <section className="border-t border-[var(--paper-rule)] bg-[var(--paper-surface)]/55">
        <div className="mx-auto max-w-[1360px] px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink-primary)] tabular-nums">
                {m.filters.saved} ({savedWorks.length})
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {isZh
                  ? '你在多风格定制中保存的个人角色版本统一归档于此，点击即可继续调整或导出约束档案。'
                  : 'Your saved character editions from Style Customizer are archived here for iterative editing or Dossier export.'}
              </p>
            </div>
          </div>

          {savedWorks.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-8 py-10 text-center">
              <p className="font-display text-base font-medium text-[var(--ink-primary)]">
                {m.emptyTitle}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{m.emptySubtitle}</p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {savedWorks.map((record) => {
                const renderResult = resolvePortraitRender(record);
                const pack = getStylePack(record.lineage ?? 'studio-oriental');
                const meta = localizePresetMeta(
                  record.id,
                  record.archetype,
                  record.editorialNote,
                  locale,
                  record.personaKey
                );
                const displayName = localizePersonaName(record.name, locale, record.personaKey);

                return (
                  <article
                    key={record.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => onEditInAtelier(record)}
                      className="aspect-[4/4] w-full overflow-hidden border-b border-[var(--paper-rule)] text-left cursor-pointer"
                    >
                      <PortraitStagePreview renderResult={renderResult} className="h-full w-full" />
                    </button>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-[var(--ink-primary)] truncate">
                            {displayName}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onDeleteSaved(record.id)}
                            aria-label={`${m.deleteEditionAria} ${record.name}`}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--ink-muted)] hover:bg-[var(--paper-inset)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--ink-muted)]">
                          <span>{pack.shortName[locale]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{meta.archetype}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--paper-rule)] pt-3">
                        <button
                          type="button"
                          onClick={() => onEditInAtelier(record)}
                          className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)] whitespace-nowrap cursor-pointer"
                        >
                          {m.editInAtelier}
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewDossier(record)}
                          className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap cursor-pointer"
                        >
                          {m.constraintDossier}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
