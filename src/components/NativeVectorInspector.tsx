import React, { useMemo, useState } from 'react';
import {
  Maximize2,
  Move,
  Scissors,
  Shirt,
  Sliders,
  UserRound,
} from 'lucide-react';
import {
  EAR_JEWELRY_COMPONENTS,
  HEADWEAR_COMPONENTS,
  NECKWEAR_COMPONENTS,
} from '../data/portrait/accessories';
import { BODY_BUILD_LIST } from '../data/portrait/bodyMetrics';
import {
  BLUSH_COMPONENTS,
  BROWS_COMPONENTS,
  EYES_COMPONENTS,
  HEAD_SHAPE_COMPONENTS,
  MOUTH_COMPONENTS,
  NOSE_COMPONENTS,
} from '../data/portrait/faceAndMakeup';
import { HAIR_FRONT_COMPONENTS } from '../data/portrait/hairstyles';
import { PORTRAIT_PALETTES } from '../data/portrait/palettes';
import {
  filterComponentsForStyle,
  getStylePack,
} from '../data/portrait/styles';
import { FOOTWEAR_COMPONENTS } from '../data/portrait/wardrobe';
import {
  ALL_EYEWEAR_COMPONENTS,
  ALL_GARMENT_COMPONENTS,
  ALL_HAIR_BACK_COMPONENTS,
  ALL_HAND_PROP_COMPONENTS,
  ALL_POSE_COMPONENTS,
} from '../features/portrait/portraitRegistry';
import { useI18n } from '../hooks/useI18n';
import { localizeComponentName, localizePaletteName } from '../lib/i18n/catalog';
import type { CameraFocusRegion } from '../types/capabilities';
import type {
  AtelierPinConfig,
  PortraitBodyBuild,
  PortraitDnaRecord,
  PortraitPalette,
  PortraitParameters,
  PortraitSelections,
  PortraitStepKey,
} from '../types/portrait';
import type { VectorComponent } from '../types/vector-core';
import { StudioChipList, StudioTraitSection } from './StudioTraitSection';

interface NativeVectorInspectorProps {
  portrait: PortraitDnaRecord;
  atelierPins: AtelierPinConfig;
  onUpdateSelections: (patch: Partial<PortraitSelections>) => void;
  onUpdateParameters: (patch: Partial<PortraitParameters>) => void;
  onUpdatePalette: (palette: PortraitPalette) => void;
  onTogglePin: (key: keyof AtelierPinConfig) => void;
  onClearPins: () => void;
  onFocusRegionChange?: (region: CameraFocusRegion) => void;
}

const STEP_TO_FOCUS_REGION: Record<PortraitStepKey, CameraFocusRegion> = {
  form: 'overview',
  face: 'face',
  hair: 'face',
  wardrobe: 'upper',
  props: 'overview',
};

export const NativeVectorInspector: React.FC<NativeVectorInspectorProps> = ({
  portrait,
  atelierPins,
  onUpdateSelections,
  onUpdateParameters,
  onUpdatePalette,
  onTogglePin,
  onClearPins,
  onFocusRegionChange,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.atelier;
  const [activeStep, setActiveStep] = useState<PortraitStepKey>('face');
  const [styleOnlyFilter, setStyleOnlyFilter] = useState(true);

  const activeStylePack = useMemo(
    () => getStylePack(portrait.lineage ?? 'modern'),
    [portrait.lineage]
  );

  const pinLabels = useMemo(
    () => ({
      aria: m.pinToggleAria,
      pinned: m.pinnedLabel,
      unpinned: m.unpinnedLabel,
    }),
    [m.pinToggleAria, m.pinnedLabel, m.unpinnedLabel]
  );

  const pinnedCount = useMemo(
    () => Object.values(atelierPins).filter(Boolean).length,
    [atelierPins]
  );

  const toOptions = (items: VectorComponent[]) =>
    items.map((item) => ({
      id: item.id,
      label: localizeComponentName(item.id, item.name, locale),
    }));

  const activeName = (items: VectorComponent[], id: string) => {
    const found = items.find((c) => c.id === id);
    return found ? localizeComponentName(found.id, found.name, locale) : '';
  };

  const visiblePalettes = useMemo(() => {
    if (!styleOnlyFilter) return PORTRAIT_PALETTES;
    const allowSet = new Set(activeStylePack.paletteIds);
    allowSet.add(portrait.palette.id);
    return PORTRAIT_PALETTES.filter((p) => allowSet.has(p.id));
  }, [activeStylePack.paletteIds, portrait.palette.id, styleOnlyFilter]);

  const visibleHairBack = useMemo(
    () =>
      filterComponentsForStyle(
        ALL_HAIR_BACK_COMPONENTS,
        activeStylePack.hairBackIds,
        portrait.selections.hairBackId,
        styleOnlyFilter
      ),
    [activeStylePack.hairBackIds, portrait.selections.hairBackId, styleOnlyFilter]
  );

  const visibleGarments = useMemo(
    () =>
      filterComponentsForStyle(
        ALL_GARMENT_COMPONENTS,
        activeStylePack.garmentIds,
        portrait.selections.garmentId,
        styleOnlyFilter
      ),
    [activeStylePack.garmentIds, portrait.selections.garmentId, styleOnlyFilter]
  );

  const visibleFootwear = useMemo(
    () =>
      filterComponentsForStyle(
        FOOTWEAR_COMPONENTS,
        activeStylePack.footwearIds,
        portrait.selections.footwearId,
        styleOnlyFilter
      ),
    [activeStylePack.footwearIds, portrait.selections.footwearId, styleOnlyFilter]
  );

  const visibleHeadwear = useMemo(
    () =>
      filterComponentsForStyle(
        HEADWEAR_COMPONENTS,
        activeStylePack.headwearIds,
        portrait.selections.headwearId,
        styleOnlyFilter
      ),
    [activeStylePack.headwearIds, portrait.selections.headwearId, styleOnlyFilter]
  );

  const visibleEyewear = useMemo(
    () =>
      filterComponentsForStyle(
        ALL_EYEWEAR_COMPONENTS,
        activeStylePack.eyewearIds,
        portrait.selections.eyewearId,
        styleOnlyFilter
      ),
    [activeStylePack.eyewearIds, portrait.selections.eyewearId, styleOnlyFilter]
  );

  const visibleEarJewelry = useMemo(
    () =>
      filterComponentsForStyle(
        EAR_JEWELRY_COMPONENTS,
        activeStylePack.earJewelryIds,
        portrait.selections.earJewelryId,
        styleOnlyFilter
      ),
    [activeStylePack.earJewelryIds, portrait.selections.earJewelryId, styleOnlyFilter]
  );

  const visibleNeckwear = useMemo(
    () =>
      filterComponentsForStyle(
        NECKWEAR_COMPONENTS,
        activeStylePack.neckwearIds,
        portrait.selections.neckwearId,
        styleOnlyFilter
      ),
    [activeStylePack.neckwearIds, portrait.selections.neckwearId, styleOnlyFilter]
  );

  const visibleProps = useMemo(
    () =>
      filterComponentsForStyle(
        ALL_HAND_PROP_COMPONENTS,
        activeStylePack.propIds,
        portrait.selections.handPropId,
        styleOnlyFilter
      ),
    [activeStylePack.propIds, portrait.selections.handPropId, styleOnlyFilter]
  );

  const tabs: Array<{ key: PortraitStepKey; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'face', label: locale === 'zh' ? '面部五官' : 'Face', Icon: UserRound },
    { key: 'hair', label: locale === 'zh' ? '发型层次' : 'Hair', Icon: Scissors },
    { key: 'form', label: locale === 'zh' ? '姿态与色系' : 'Pose & Ink', Icon: Move },
    { key: 'wardrobe', label: locale === 'zh' ? '服饰鞋履' : 'Wardrobe', Icon: Shirt },
    { key: 'props', label: locale === 'zh' ? '配饰道具' : 'Props', Icon: Sliders },
  ];

  const showStyleScopeToggle = activeStep !== 'face';
  const activeBuild: PortraitBodyBuild = portrait.parameters.bodyBuild ?? 'balanced';

  return (
    <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
      {/* Unified Editorial Underline Tab Bar */}
      <div
        role="tablist"
        aria-label={locale === 'zh' ? '创作阶段' : 'Design stage'}
        className="flex items-center gap-1 overflow-x-auto border-b border-[var(--paper-rule)] px-4 pt-2"
      >
        {tabs.map(({ key, label, Icon }) => {
          const active = activeStep === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveStep(key);
                onFocusRegionChange?.(STEP_TO_FOCUS_REGION[key]);
              }}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-[var(--ink-primary)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--accent-vermilion)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Quiet Asset Scope + Opt-In Pin Status */}
      {(showStyleScopeToggle || pinnedCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 px-5 py-2 text-xs">
          {showStyleScopeToggle ? (
            <div className="inline-flex items-center rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setStyleOnlyFilter(true)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  styleOnlyFilter
                    ? 'bg-[var(--ink-primary)] text-white'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {m.styleFilterCurated}
              </button>
              <button
                type="button"
                onClick={() => setStyleOnlyFilter(false)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  !styleOnlyFilter
                    ? 'bg-[var(--ink-primary)] text-white'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {m.styleFilterAll}
              </button>
            </div>
          ) : (
            <span />
          )}

          {pinnedCount > 0 && (
            <div className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
              <span>{m.pinnedStatusTemplate.replace('{count}', String(pinnedCount))}</span>
              <button
                type="button"
                onClick={onClearPins}
                className="font-medium text-[var(--accent-vermilion)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 hover:text-[var(--ink-primary)] whitespace-nowrap"
              >
                {m.clearPins}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="p-5 space-y-5">
        {activeStep === 'face' && (
          <>
            <StudioTraitSection
              title={m.groups.facialContour}
              activeLabel={activeName(HEAD_SHAPE_COMPONENTS, portrait.selections.headShapeId)}
            >
              <StudioChipList
                options={toOptions(HEAD_SHAPE_COMPONENTS)}
                selectedId={portrait.selections.headShapeId}
                onSelect={(headShapeId) => onUpdateSelections({ headShapeId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.eyes}
              activeLabel={activeName(EYES_COMPONENTS, portrait.selections.eyesId)}
            >
              <StudioChipList
                options={toOptions(EYES_COMPONENTS)}
                selectedId={portrait.selections.eyesId}
                onSelect={(eyesId) => onUpdateSelections({ eyesId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.brows}
              activeLabel={activeName(BROWS_COMPONENTS, portrait.selections.browsId)}
            >
              <StudioChipList
                options={toOptions(BROWS_COMPONENTS)}
                selectedId={portrait.selections.browsId}
                onSelect={(browsId) => onUpdateSelections({ browsId })}
              />
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-5 border-b border-[var(--paper-rule)] pb-5 sm:grid-cols-2">
              <StudioTraitSection
                title={m.groups.nose}
                activeLabel={activeName(NOSE_COMPONENTS, portrait.selections.noseId)}
                noDivider
              >
                <StudioChipList
                  options={toOptions(NOSE_COMPONENTS)}
                  selectedId={portrait.selections.noseId}
                  onSelect={(noseId) => onUpdateSelections({ noseId })}
                />
              </StudioTraitSection>

              <StudioTraitSection
                title={m.groups.cheek}
                activeLabel={activeName(BLUSH_COMPONENTS, portrait.selections.blushId)}
                noDivider
              >
                <StudioChipList
                  options={toOptions(BLUSH_COMPONENTS)}
                  selectedId={portrait.selections.blushId}
                  onSelect={(blushId) => onUpdateSelections({ blushId })}
                />
              </StudioTraitSection>
            </div>

            <StudioTraitSection
              title={m.groups.mouth}
              activeLabel={activeName(MOUTH_COMPONENTS, portrait.selections.mouthId)}
            >
              <StudioChipList
                options={toOptions(MOUTH_COMPONENTS)}
                selectedId={portrait.selections.mouthId}
                onSelect={(mouthId) => onUpdateSelections({ mouthId })}
              />
            </StudioTraitSection>

            <label className="block">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[var(--ink-primary)]">
                  {m.sliders.expressionWarmth}
                </span>
                <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                  {Math.round(portrait.parameters.expressionWarmth * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={portrait.parameters.expressionWarmth}
                onChange={(e) =>
                  onUpdateParameters({ expressionWarmth: Number.parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--accent-vermilion)]"
              />
            </label>
          </>
        )}

        {activeStep === 'hair' && (
          <>
            <StudioTraitSection
              title={m.groups.backHair}
              hint={m.groups.backHairHint}
              activeLabel={activeName(ALL_HAIR_BACK_COMPONENTS, portrait.selections.hairBackId)}
              pinned={atelierPins.pinHair}
              onTogglePin={() => onTogglePin('pinHair')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={toOptions(visibleHairBack)}
                selectedId={portrait.selections.hairBackId}
                onSelect={(hairBackId) => onUpdateSelections({ hairBackId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.frontHair}
              hint={m.groups.frontHairHint}
              activeLabel={activeName(HAIR_FRONT_COMPONENTS, portrait.selections.hairFrontId)}
            >
              <StudioChipList
                options={toOptions(HAIR_FRONT_COMPONENTS)}
                selectedId={portrait.selections.hairFrontId}
                onSelect={(hairFrontId) => onUpdateSelections({ hairFrontId })}
              />
            </StudioTraitSection>

            <label className="block">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[var(--ink-primary)]">{m.sliders.hairVolume}</span>
                <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                  {Math.round(portrait.parameters.hairVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.92}
                max={1.12}
                step={0.02}
                value={portrait.parameters.hairVolume}
                onChange={(e) =>
                  onUpdateParameters({ hairVolume: Number.parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--accent-vermilion)]"
              />
            </label>
          </>
        )}

        {activeStep === 'form' && (
          <>
            <StudioTraitSection
              title={m.groups.posture}
              hint={m.groups.postureHint}
              activeLabel={activeName(ALL_POSE_COMPONENTS, portrait.selections.poseId)}
              pinned={atelierPins.pinPose}
              onTogglePin={() => onTogglePin('pinPose')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={toOptions(ALL_POSE_COMPONENTS)}
                selectedId={portrait.selections.poseId}
                onSelect={(poseId) => onUpdateSelections({ poseId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.bodyBuild}
              hint={m.groups.bodyBuildHint}
              activeLabel={BODY_BUILD_LIST.find((b) => b.id === activeBuild)?.label[locale]}
            >
              <StudioChipList
                options={BODY_BUILD_LIST.map((b) => ({ id: b.id, label: b.label[locale] }))}
                selectedId={activeBuild}
                onSelect={(id) => onUpdateParameters({ bodyBuild: id as PortraitBodyBuild })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.colorSystem}
              hint={m.groups.colorSystemHint}
              activeLabel={localizePaletteName(portrait.palette.id, portrait.palette.name, locale)}
              pinned={atelierPins.pinColorway}
              onTogglePin={() => onTogglePin('pinColorway')}
              pinLabels={pinLabels}
            >
              <div className="flex flex-wrap gap-2">
                {visiblePalettes.map((pal) => {
                  const active = pal.id === portrait.palette.id;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => onUpdatePalette(pal)}
                      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[var(--ink-primary)] bg-[var(--paper-inset)] text-[var(--ink-primary)]'
                          : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)]'
                      }`}
                    >
                      <span>{localizePaletteName(pal.id, pal.name, locale)}</span>
                      <span className="flex items-center -space-x-1">
                        <span
                          className="h-3 w-3 rounded-full border border-white"
                          style={{ backgroundColor: pal.skinBase }}
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-white"
                          style={{ backgroundColor: pal.garmentPrimary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-white"
                          style={{ backgroundColor: pal.accentColor }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">{m.sliders.inkWeight}</span>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {portrait.parameters.inkWeight.toFixed(1)} pt
                  </span>
                </div>
                <input
                  type="range"
                  min={1.6}
                  max={3.4}
                  step={0.1}
                  value={portrait.parameters.inkWeight}
                  onChange={(e) =>
                    onUpdateParameters({ inkWeight: Number.parseFloat(e.target.value) })
                  }
                  className="w-full accent-[var(--accent-vermilion)]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">{m.sliders.headTilt}</span>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {portrait.parameters.headTilt > 0 ? '+' : ''}
                    {portrait.parameters.headTilt}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={portrait.parameters.headTilt}
                  onChange={(e) =>
                    onUpdateParameters({ headTilt: Number.parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[var(--accent-vermilion)]"
                />
              </label>
            </div>
          </>
        )}

        {activeStep === 'wardrobe' && (
          <>
            <StudioTraitSection
              title={m.groups.garment}
              hint={m.groups.garmentHint}
              activeLabel={activeName(ALL_GARMENT_COMPONENTS, portrait.selections.garmentId)}
              pinned={atelierPins.pinWardrobe}
              onTogglePin={() => onTogglePin('pinWardrobe')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={toOptions(visibleGarments)}
                selectedId={portrait.selections.garmentId}
                onSelect={(garmentId) => onUpdateSelections({ garmentId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.footwear}
              activeLabel={activeName(FOOTWEAR_COMPONENTS, portrait.selections.footwearId)}
              noDivider
            >
              {portrait.parameters.framing !== 'full-body' && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">{m.groups.footwearFullBodyHint}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateParameters({ framing: 'full-body' })}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--ink-primary)] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>{m.groups.switchToFullBody}</span>
                  </button>
                </div>
              )}
              <StudioChipList
                options={toOptions(visibleFootwear)}
                selectedId={portrait.selections.footwearId}
                onSelect={(footwearId) => onUpdateSelections({ footwearId })}
              />
            </StudioTraitSection>
          </>
        )}

        {activeStep === 'props' && (
          <>
            <StudioTraitSection
              title={m.groups.handProp}
              hint={m.groups.handPropHint}
              activeLabel={activeName(ALL_HAND_PROP_COMPONENTS, portrait.selections.handPropId)}
              pinned={atelierPins.pinPose}
              onTogglePin={() => onTogglePin('pinPose')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={toOptions(visibleProps)}
                selectedId={portrait.selections.handPropId}
                onSelect={(handPropId) => {
                  if (
                    handPropId !== 'prop-none' &&
                    portrait.selections.poseId !== 'pose-holding-prop'
                  ) {
                    onUpdateSelections({ handPropId, poseId: 'pose-holding-prop' });
                  } else {
                    onUpdateSelections({ handPropId });
                  }
                }}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.headwear}
              activeLabel={activeName(HEADWEAR_COMPONENTS, portrait.selections.headwearId)}
              pinned={atelierPins.pinAccessories}
              onTogglePin={() => onTogglePin('pinAccessories')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={toOptions(visibleHeadwear)}
                selectedId={portrait.selections.headwearId}
                onSelect={(headwearId) => onUpdateSelections({ headwearId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={m.groups.eyewear}
              activeLabel={activeName(ALL_EYEWEAR_COMPONENTS, portrait.selections.eyewearId)}
            >
              <StudioChipList
                options={toOptions(visibleEyewear)}
                selectedId={portrait.selections.eyewearId}
                onSelect={(eyewearId) => onUpdateSelections({ eyewearId })}
              />
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <StudioTraitSection
                title={m.groups.earJewelry}
                activeLabel={activeName(EAR_JEWELRY_COMPONENTS, portrait.selections.earJewelryId)}
                noDivider
              >
                <StudioChipList
                  options={toOptions(visibleEarJewelry)}
                  selectedId={portrait.selections.earJewelryId}
                  onSelect={(earJewelryId) => onUpdateSelections({ earJewelryId })}
                />
              </StudioTraitSection>

              <StudioTraitSection
                title={m.groups.neckwear}
                activeLabel={activeName(NECKWEAR_COMPONENTS, portrait.selections.neckwearId)}
                noDivider
              >
                <StudioChipList
                  options={toOptions(visibleNeckwear)}
                  selectedId={portrait.selections.neckwearId}
                  onSelect={(neckwearId) => onUpdateSelections({ neckwearId })}
                />
              </StudioTraitSection>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
