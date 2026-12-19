import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ImageDown, Lock, Unlock } from 'lucide-react';
import { DismissibleTipBar } from '../components/DismissibleTipBar';
import { PortraitStagePreview } from '../components/PortraitStagePreview';
import { StudioTooltip } from '../components/StudioTooltip';
import { getStylePack } from '../data/portrait/styles';
import {
  formatPoseCapabilityLabel,
  resolveStyleCapabilities,
} from '../features/portrait/capabilities';
import { buildConstraintBrief } from '../features/portrait/constraintBuilder';
import { resolvePortraitRender } from '../features/portrait/engines/resolvePortraitRender';
import { getViewBoxForFraming } from '../features/portrait/portraitRegistry';
import { useI18n } from '../hooks/useI18n';
import { localizePaletteNote, localizePersonaName } from '../lib/i18n/catalog';
import type { IdentityLockConfig, PortraitDnaRecord } from '../types/portrait';
import {
  exportSvgStringToPng,
  triggerFileDownload,
} from '../utils/svgExport';

interface DossierPageProps {
  portrait: PortraitDnaRecord;
  tipVisible: boolean;
  onDismissTip: () => void;
  onUpdateLocks: (patch: Partial<IdentityLockConfig>) => void;
  onBackToAtelier: () => void;
}

const LOCK_KEYS: Array<keyof IdentityLockConfig> = [
  'lockHeadAndFace',
  'lockHairSilhouette',
  'lockPalette',
  'lockSignatureAccessory',
  'lockWardrobe',
  'lockPoseAndProp',
];

export const DossierPage: React.FC<DossierPageProps> = ({
  portrait,
  tipVisible,
  onDismissTip,
  onUpdateLocks,
  onBackToAtelier,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.dossier;
  const atelierMessages = messages.atelier;
  const common = messages.common;

  const [activeTab, setActiveTab] = useState<'prompt' | 'json'>('prompt');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportingPng, setExportingPng] = useState(false);

  const stylePack = useMemo(
    () => getStylePack(portrait.lineage ?? 'studio-oriental'),
    [portrait.lineage]
  );
  const capabilities = useMemo(
    () => resolveStyleCapabilities(stylePack.id),
    [stylePack.id]
  );

  const renderResult = useMemo(() => resolvePortraitRender(portrait), [portrait]);
  const plateBRenderResult = useMemo(() => {
    if (renderResult.engine === 'character-svg') {
      return resolvePortraitRender(portrait, { overrideFraming: 'headshot', showGuides: true });
    }
    if (renderResult.engine === 'dicebear') {
      const altMode =
        (portrait.parameters.renderMode ?? 'archival-color') === 'line-sketch'
          ? 'clay-mono'
          : 'line-sketch';
      return resolvePortraitRender(portrait, { overrideRenderMode: altMode });
    }
    return renderResult;
  }, [portrait, renderResult]);
  const headshotViewBox = useMemo(() => getViewBoxForFraming('headshot'), []);
  const brief = useMemo(() => buildConstraintBrief(portrait, locale), [portrait, locale]);

  const paletteNote =
    renderResult.engine === 'vector-core'
      ? localizePaletteNote(portrait.palette.id, portrait.palette.note, locale)
      : stylePack.licenseNote[locale];
  const framingLabel =
    renderResult.engine === 'dicebear'
      ? stylePack.name[locale]
      : atelierMessages.framing[portrait.parameters.framing];
  const slugName = portrait.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'portrait-dna';

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleDownloadSvg = () => {
    const svg = renderResult.exportSvg();
    triggerFileDownload(`${slugName}.svg`, svg, 'image/svg+xml;charset=utf-8');
  };

  const handleDownloadPng = async () => {
    setExportingPng(true);
    try {
      const svg = renderResult.exportSvg();
      const isSquare =
        renderResult.engine === 'dicebear' ||
        (renderResult.engine === 'character-svg' &&
          (portrait.parameters.framing === 'bust' || portrait.parameters.framing === 'headshot'));
      const width = isSquare ? 1200 : 1080;
      const height = isSquare ? 1200 : 1440;
      await exportSvgStringToPng(svg, `${slugName}-2x.png`, width, height);
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <div>
      <DismissibleTipBar
        visible={tipVisible}
        title={m.tipTitle}
        description={m.tipDescription}
        onDismiss={onDismissTip}
      />

      <div className="mx-auto max-w-[1360px] px-6 py-10">
        {/* Header Bar */}
        <div className="flex flex-col gap-4 border-b border-[var(--paper-rule)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-widest uppercase text-[var(--ink-muted)]">
              {m.eyebrowPrefix} · {brief.archetype}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)] truncate">
              {localizePersonaName(portrait.name, locale, portrait.personaKey)}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToAtelier}
              className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0"
            >
              {m.backToAtelier}
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{m.exportSvg}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exportingPng}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <ImageDown className="h-3.5 w-3.5" />
              <span>{exportingPng ? m.renderingPng : m.exportPng}</span>
            </button>
          </div>
        </div>

        {/* Section 1: 3-Plate Visual Reference Sheet */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              {m.sectionPlates}
            </h2>
            <StudioTooltip content={m.sectionPlatesTooltip} label={m.sectionPlates} />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] min-w-0">
              <div className="aspect-[4/5] border-b border-[var(--paper-rule)]">
                <PortraitStagePreview renderResult={renderResult} className="h-full w-full" />
              </div>
              <div className="px-4 py-3 text-xs text-[var(--ink-secondary)]">
                {m.plateACaption} ({framingLabel})
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] min-w-0">
              <div className="aspect-[4/5] border-b border-[var(--paper-rule)]">
                <PortraitStagePreview
                  renderResult={plateBRenderResult}
                  overrideViewBox={
                    renderResult.engine === 'vector-core' ? headshotViewBox : undefined
                  }
                  showGrid={renderResult.engine === 'vector-core'}
                  showCheckerboard={false}
                  className="h-full w-full"
                />
              </div>
              <div className="px-4 py-3 text-xs text-[var(--ink-secondary)]">
                {capabilities.supportedFramings.length > 1
                  ? m.plateBCaption
                  : locale === 'zh'
                    ? '图版 B · 单色墨线结构参照'
                    : 'Plate B · Monochrome Ink Structure'}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 min-w-0">
              <div>
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {m.plateCTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {paletteNote}
                </p>

                <div className="mt-5 space-y-2.5">
                  {brief.colorTokens.map((token) => (
                    <div
                      key={token.key}
                      className="flex items-center justify-between gap-3 border-b border-[var(--paper-rule)] pb-2 last:border-b-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-5 w-5 shrink-0 rounded border border-[var(--paper-rule-strong)]"
                          style={{ backgroundColor: token.hex }}
                        />
                        <span className="truncate text-xs font-medium text-[var(--ink-primary)]">
                          {token.role}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                        {token.hex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--paper-rule)] pt-3 text-xs text-[var(--ink-secondary)]">
                {renderResult.engine !== 'vector-core' ? (
                  <>
                    <span>{stylePack.name[locale]}</span>
                    <span className="mx-2 text-[var(--paper-rule-strong)]">·</span>
                    <span>{formatPoseCapabilityLabel(capabilities, locale)}</span>
                    <span className="mx-2 text-[var(--paper-rule-strong)]">·</span>
                    <span className="font-mono">{portrait.seed || portrait.id}</span>
                  </>
                ) : (
                  <>
                    {m.contourStrokeLabel}:{' '}
                    <span className="font-mono">{portrait.parameters.inkWeight.toFixed(1)}pt</span>
                    <span className="mx-2 text-[var(--paper-rule-strong)]">·</span>
                    {m.shadingLabel}: {m.shadingValue}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Identity Lock Matrix + Structured Output */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Lock Matrix */}
          <div className="lg:col-span-5 min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                {m.sectionLocks}
              </h2>
              <StudioTooltip content={m.sectionLocksTooltip} label={m.sectionLocks} />
            </div>

            <div className="divide-y divide-[var(--paper-rule)] rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
              {LOCK_KEYS.map((key) => {
                const locked = portrait.locks[key];
                const itemCopy = m.lockItems[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateLocks({ [key]: !locked })}
                    className="flex w-full items-start justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-[var(--paper-canvas)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--ink-primary)]">
                        {itemCopy.label}
                      </div>
                      <div className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {itemCopy.detail}
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                        locked
                          ? 'bg-[var(--ink-primary)] text-white'
                          : 'bg-[var(--paper-inset)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      <span>{locked ? m.lockedBadge : m.flexibleBadge}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Structured Output Tabs */}
          <div className="lg:col-span-7 min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                {m.sectionOutput}
              </h2>

              <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('prompt')}
                  className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === 'prompt'
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {m.tabs.prompt}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('json')}
                  className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === 'json'
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {m.tabs.json}
                </button>
              </div>
            </div>

            {activeTab === 'prompt' ? (
              <div className="space-y-5 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {m.briefTitle}
                      </span>
                      <span className="ml-2 text-xs text-[var(--ink-muted)]">
                        · {m.briefLanguageNote}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('prompt', brief.generationPrompt)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion-hover)] whitespace-nowrap shrink-0"
                    >
                      {copiedKey === 'prompt' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>{common.actions.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{m.copyBrief}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--ink-primary)]">
                    {brief.generationPrompt}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                      {m.strictLocksTitle} ({brief.lockedInvariants.length})
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {brief.lockedInvariants.map((item) => (
                        <li
                          key={item}
                          className="border-b border-[var(--paper-rule)] pb-1.5 last:border-b-0"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                      {m.negativeConstraintsTitle}
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {brief.negativeConstraints.map((item) => (
                        <li
                          key={item}
                          className="border-b border-[var(--paper-rule)] pb-1.5 last:border-b-0"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    {m.jsonTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('json', brief.dnaJson)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion-hover)] whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'json' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{common.actions.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{m.copyJson}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="max-h-[420px] overflow-auto rounded-lg border border-[var(--paper-rule)] bg-[#141417] p-4 font-mono text-xs leading-relaxed text-[#F8F6F1]">
                  {brief.dnaJson}
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
