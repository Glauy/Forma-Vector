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
  getCharacterSvgProfile,
  type CharacterSvgOverrides,
  type CharacterSvgResolvedTraits,
  type CharacterSvgStyleId,
} from '../lib/character-svg/adapter';
import {
  ACCESSORY_LABELS,
  BODY_BUILD_LABELS,
  BROW_LABELS,
  CHEEK_LABELS,
  CLOTHING_LABELS,
  EYE_LABELS,
  FACE_LABELS,
  HAIR_LABELS,
  HAND_GESTURE_LABELS,
  MOUTH_LABELS,
  NOSE_LABELS,
  POSE_LABELS,
  SHOE_LABELS,
  labelOf,
} from '../lib/character-svg/labels';
import {
  ALL_BODY_BUILDS,
  ALL_CHARACTER_ACCESSORIES,
  ALL_CHARACTER_CLOTHINGS,
  ALL_CHARACTER_HAIRS,
  ALL_CHARACTER_POSES,
  ALL_CHARACTER_SHOES,
  ALL_HAND_GESTURES,
} from '../lib/character-svg/profiles';
import type {
  AccessoryStyleId,
  BodyBuildId,
  BrowStyleId,
  CheekStyleId,
  ClothingStyleId,
  EyeStyleId,
  FaceShapeId,
  HairStyleId,
  HandGestureId,
  MouthStyleId,
  NoseStyleId,
  PoseId,
  ShoeStyleId,
} from '../lib/character-svg/types';
import { useI18n } from '../hooks/useI18n';
import type { CameraFocusRegion } from '../types/capabilities';
import type { AtelierPinConfig, PortraitFraming } from '../types/portrait';
import {
  StudioChipList,
  StudioColorSwatches,
  StudioTraitSection,
} from './StudioTraitSection';

interface CharacterSvgInspectorProps {
  styleId: CharacterSvgStyleId;
  framing: PortraitFraming;
  headTilt: number;
  overrides: CharacterSvgOverrides;
  resolved: CharacterSvgResolvedTraits;
  atelierPins: AtelierPinConfig;
  onUpdateOverrides: (patch: Partial<CharacterSvgOverrides>) => void;
  onUpdateHeadTilt: (angle: number) => void;
  onSwitchFraming: (framing: PortraitFraming) => void;
  onTogglePin: (key: keyof AtelierPinConfig) => void;
  onClearPins: () => void;
  onFocusRegionChange?: (region: CameraFocusRegion) => void;
}

type StudioTabKey = 'face' | 'hair' | 'pose' | 'wardrobe' | 'accessories';

const TAB_TO_FOCUS_REGION: Record<StudioTabKey, CameraFocusRegion> = {
  face: 'face',
  hair: 'face',
  pose: 'overview',
  wardrobe: 'upper',
  accessories: 'overview',
};

const HANDHELD_PROPS: AccessoryStyleId[] = [
  'leatherTote',
  'coffeeCup',
  'foldingFan',
  'teaCup',
  'bambooTote',
  'scrollProp',
];

export const CharacterSvgInspector: React.FC<CharacterSvgInspectorProps> = ({
  styleId,
  framing,
  headTilt,
  overrides,
  resolved,
  atelierPins,
  onUpdateOverrides,
  onUpdateHeadTilt,
  onSwitchFraming,
  onTogglePin,
  onClearPins,
  onFocusRegionChange,
}) => {
  const { locale, messages } = useI18n();
  const m = messages.atelier;
  const [activeTab, setActiveTab] = useState<StudioTabKey>('face');
  const [styleOnlyFilter, setStyleOnlyFilter] = useState(true);

  const profile = useMemo(() => getCharacterSvgProfile(styleId), [styleId]);
  const isFullBody = framing === 'full-body' || framing === 'three-quarter';
  const resetLabel = locale === 'zh' ? '随种子' : 'Follow seed';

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

  const tabs: Array<{ key: StudioTabKey; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'face', label: locale === 'zh' ? '面部五官' : 'Face', Icon: UserRound },
    { key: 'hair', label: locale === 'zh' ? '发型发色' : 'Hair', Icon: Scissors },
    { key: 'pose', label: locale === 'zh' ? '姿态画幅' : 'Pose', Icon: Move },
    { key: 'wardrobe', label: locale === 'zh' ? '服饰鞋履' : 'Wardrobe', Icon: Shirt },
    { key: 'accessories', label: locale === 'zh' ? '配饰道具' : 'Props', Icon: Sliders },
  ];

  const hairPool = useMemo(() => {
    const base = styleOnlyFilter ? profile.hairs : ALL_CHARACTER_HAIRS;
    const list = base.includes(resolved.hair) ? base : [resolved.hair, ...base];
    return list.map((id) => ({ id, label: labelOf(HAIR_LABELS, id, locale) }));
  }, [styleOnlyFilter, profile.hairs, resolved.hair, locale]);

  const clothingPool = useMemo(() => {
    const base = styleOnlyFilter ? profile.clothings : ALL_CHARACTER_CLOTHINGS;
    const list = base.includes(resolved.clothing) ? base : [resolved.clothing, ...base];
    return list.map((id) => ({ id, label: labelOf(CLOTHING_LABELS, id, locale) }));
  }, [styleOnlyFilter, profile.clothings, resolved.clothing, locale]);

  const shoePool = useMemo(() => {
    const base = styleOnlyFilter ? profile.shoes : ALL_CHARACTER_SHOES;
    const list = base.includes(resolved.shoes) ? base : [resolved.shoes, ...base];
    return list.map((id) => ({ id, label: labelOf(SHOE_LABELS, id, locale) }));
  }, [styleOnlyFilter, profile.shoes, resolved.shoes, locale]);

  const accessoryPool = useMemo(() => {
    const scoped = isFullBody ? profile.figureAccessories : profile.portraitAccessories;
    const base: AccessoryStyleId[] = styleOnlyFilter
      ? ['none', ...scoped]
      : ['none', ...ALL_CHARACTER_ACCESSORIES];
    const list = base.includes(resolved.accessories) ? base : [resolved.accessories, ...base];
    return list.map((id) => ({ id, label: labelOf(ACCESSORY_LABELS, id, locale) }));
  }, [styleOnlyFilter, isFullBody, profile, resolved.accessories, locale]);

  const showScopeToggle = activeTab === 'hair' || activeTab === 'wardrobe' || activeTab === 'accessories';

  return (
    <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)]">
      {/* Editorial Underline Tab Header */}
      <div
        role="tablist"
        aria-label={locale === 'zh' ? '角色参数分类' : 'Character parameter tabs'}
        className="flex items-center gap-1 overflow-x-auto border-b border-[var(--paper-rule)] px-4 pt-2"
      >
        {tabs.map(({ key, label, Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(key);
                onFocusRegionChange?.(TAB_TO_FOCUS_REGION[key]);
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

      {/* Quiet Utility Strip: Style Asset Scope + Opt-In Pins */}
      {(showScopeToggle || pinnedCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/60 px-5 py-2 text-xs">
          {showScopeToggle ? (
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

      {/* Active Tab Content */}
      <div className="p-5 space-y-5">
        {activeTab === 'face' && (
          <>
            {/* Face Contour + Skin Tone Swatches side-by-side */}
            <div className="grid grid-cols-1 gap-5 border-b border-[var(--paper-rule)] pb-5 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <StudioTraitSection
                  title={locale === 'zh' ? '面部轮廓' : 'Face Contour'}
                  activeLabel={labelOf(FACE_LABELS, resolved.face, locale)}
                  isOverridden={overrides.face !== undefined}
                  onResetToSeed={() => onUpdateOverrides({ face: undefined })}
                  resetLabel={resetLabel}
                  noDivider
                >
                  <StudioChipList
                    options={profile.faces.map((id) => ({
                      id,
                      label: labelOf(FACE_LABELS, id, locale),
                    }))}
                    selectedId={resolved.face}
                    onSelect={(id) => onUpdateOverrides({ face: id as FaceShapeId })}
                  />
                </StudioTraitSection>
              </div>
              <div className="sm:col-span-5">
                <StudioTraitSection
                  title={locale === 'zh' ? '肤色基调' : 'Skin Tone'}
                  activeLabel={`#${resolved.skinColor.toUpperCase()}`}
                  isOverridden={overrides.skinColor !== undefined}
                  onResetToSeed={() => onUpdateOverrides({ skinColor: undefined })}
                  resetLabel={resetLabel}
                  noDivider
                >
                  <StudioColorSwatches
                    colors={profile.skinColors}
                    selectedHex={resolved.skinColor}
                    label={locale === 'zh' ? '肤色' : 'Skin'}
                    onSelect={(skinColor) => onUpdateOverrides({ skinColor })}
                  />
                </StudioTraitSection>
              </div>
            </div>

            <StudioTraitSection
              title={locale === 'zh' ? '眼部神态' : 'Eyes & Gaze'}
              activeLabel={labelOf(EYE_LABELS, resolved.eyes, locale)}
              isOverridden={overrides.eyes !== undefined}
              onResetToSeed={() => onUpdateOverrides({ eyes: undefined })}
              resetLabel={resetLabel}
            >
              <StudioChipList
                options={profile.eyes.map((id) => ({
                  id,
                  label: labelOf(EYE_LABELS, id, locale),
                }))}
                selectedId={resolved.eyes}
                onSelect={(id) => onUpdateOverrides({ eyes: id as EyeStyleId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '眉形弧度' : 'Eyebrows'}
              activeLabel={labelOf(BROW_LABELS, resolved.brows, locale)}
              isOverridden={overrides.brows !== undefined}
              onResetToSeed={() => onUpdateOverrides({ brows: undefined })}
              resetLabel={resetLabel}
            >
              <StudioChipList
                options={profile.brows.map((id) => ({
                  id,
                  label: labelOf(BROW_LABELS, id, locale),
                }))}
                selectedId={resolved.brows}
                onSelect={(id) => onUpdateOverrides({ brows: id as BrowStyleId })}
              />
            </StudioTraitSection>

            {/* Nose + Cheek side-by-side */}
            <div className="grid grid-cols-1 gap-5 border-b border-[var(--paper-rule)] pb-5 sm:grid-cols-2">
              <StudioTraitSection
                title={locale === 'zh' ? '鼻部线条' : 'Nose'}
                activeLabel={labelOf(NOSE_LABELS, resolved.nose, locale)}
                isOverridden={overrides.nose !== undefined}
                onResetToSeed={() => onUpdateOverrides({ nose: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioChipList
                  options={profile.noses.map((id) => ({
                    id,
                    label: labelOf(NOSE_LABELS, id, locale),
                  }))}
                  selectedId={resolved.nose}
                  onSelect={(id) => onUpdateOverrides({ nose: id as NoseStyleId })}
                />
              </StudioTraitSection>

              <StudioTraitSection
                title={locale === 'zh' ? '颊彩与雀斑' : 'Cheek & Blush'}
                activeLabel={labelOf(CHEEK_LABELS, resolved.cheek, locale)}
                isOverridden={overrides.cheek !== undefined}
                onResetToSeed={() => onUpdateOverrides({ cheek: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioChipList
                  options={profile.cheeks.map((id) => ({
                    id,
                    label: labelOf(CHEEK_LABELS, id, locale),
                  }))}
                  selectedId={resolved.cheek}
                  onSelect={(id) => onUpdateOverrides({ cheek: id as CheekStyleId })}
                />
              </StudioTraitSection>
            </div>

            <StudioTraitSection
              title={locale === 'zh' ? '唇部情绪' : 'Mouth & Expression'}
              activeLabel={labelOf(MOUTH_LABELS, resolved.mouth, locale)}
              isOverridden={overrides.mouth !== undefined}
              onResetToSeed={() => onUpdateOverrides({ mouth: undefined })}
              resetLabel={resetLabel}
              noDivider
            >
              <StudioChipList
                options={profile.mouths.map((id) => ({
                  id,
                  label: labelOf(MOUTH_LABELS, id, locale),
                }))}
                selectedId={resolved.mouth}
                onSelect={(id) => onUpdateOverrides({ mouth: id as MouthStyleId })}
              />
            </StudioTraitSection>
          </>
        )}

        {activeTab === 'hair' && (
          <>
            <StudioTraitSection
              title={locale === 'zh' ? '发型轮廓' : 'Hairstyle Silhouette'}
              activeLabel={labelOf(HAIR_LABELS, resolved.hair, locale)}
              isOverridden={overrides.hair !== undefined}
              onResetToSeed={() => onUpdateOverrides({ hair: undefined })}
              resetLabel={resetLabel}
              pinned={atelierPins.pinHair}
              onTogglePin={() => onTogglePin('pinHair')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={hairPool}
                selectedId={resolved.hair}
                onSelect={(id) => onUpdateOverrides({ hair: id as HairStyleId })}
              />
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <StudioTraitSection
                title={locale === 'zh' ? '发色基调' : 'Hair Pigment'}
                activeLabel={`#${resolved.hairColor.toUpperCase()}`}
                isOverridden={overrides.hairColor !== undefined}
                onResetToSeed={() => onUpdateOverrides({ hairColor: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioColorSwatches
                  colors={profile.hairColors}
                  selectedHex={resolved.hairColor}
                  label={locale === 'zh' ? '发色' : 'Hair color'}
                  onSelect={(hairColor) => onUpdateOverrides({ hairColor })}
                />
              </StudioTraitSection>

              <StudioTraitSection
                title={locale === 'zh' ? '轮廓墨色' : 'Ink Line Color'}
                activeLabel={`#${resolved.inkColor.toUpperCase()}`}
                isOverridden={overrides.inkColor !== undefined}
                onResetToSeed={() => onUpdateOverrides({ inkColor: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioColorSwatches
                  colors={profile.inkColors}
                  selectedHex={resolved.inkColor}
                  label={locale === 'zh' ? '墨色' : 'Ink color'}
                  onSelect={(inkColor) => onUpdateOverrides({ inkColor })}
                />
              </StudioTraitSection>
            </div>
          </>
        )}

        {activeTab === 'pose' && (
          <>
            <StudioTraitSection
              title={locale === 'zh' ? '体态与肩腰比例' : 'Body Build & Proportions'}
              activeLabel={labelOf(BODY_BUILD_LABELS, resolved.bodyType, locale)}
              isOverridden={overrides.bodyType !== undefined}
              onResetToSeed={() => onUpdateOverrides({ bodyType: undefined })}
              resetLabel={resetLabel}
            >
              <StudioChipList
                options={ALL_BODY_BUILDS.map((id) => ({
                  id,
                  label: labelOf(BODY_BUILD_LABELS, id, locale),
                }))}
                selectedId={resolved.bodyType}
                onSelect={(id) => onUpdateOverrides({ bodyType: id as BodyBuildId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '全身姿态动作' : 'Full-Body Posture'}
              activeLabel={labelOf(POSE_LABELS, resolved.pose, locale)}
              isOverridden={overrides.pose !== undefined}
              onResetToSeed={() => onUpdateOverrides({ pose: undefined })}
              resetLabel={resetLabel}
              pinned={atelierPins.pinPose}
              onTogglePin={() => onTogglePin('pinPose')}
              pinLabels={pinLabels}
            >
              {!isFullBody && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">
                    {locale === 'zh'
                      ? '选择动态姿态将自动切换至全身立绘查看肢体效果。'
                      : 'Choosing a posture switches framing to Full Body so you can inspect the full figure.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchFraming('full-body')}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--ink-primary)] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>{m.groups.switchToFullBody}</span>
                  </button>
                </div>
              )}
              <StudioChipList
                options={ALL_CHARACTER_POSES.map((id) => ({
                  id,
                  label: labelOf(POSE_LABELS, id, locale),
                }))}
                selectedId={resolved.pose}
                onSelect={(id) => {
                  if (!isFullBody) onSwitchFraming('full-body');
                  onUpdateOverrides({ pose: id as PoseId });
                }}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '手部手势' : 'Hand Gesture'}
              activeLabel={labelOf(HAND_GESTURE_LABELS, resolved.handGesture, locale)}
              isOverridden={overrides.handGesture !== undefined}
              onResetToSeed={() => onUpdateOverrides({ handGesture: undefined })}
              resetLabel={resetLabel}
            >
              <StudioChipList
                options={ALL_HAND_GESTURES.map((id) => ({
                  id,
                  label: labelOf(HAND_GESTURE_LABELS, id, locale),
                }))}
                selectedId={resolved.handGesture}
                onSelect={(id) => {
                  if (!isFullBody) onSwitchFraming('full-body');
                  onUpdateOverrides({ handGesture: id as HandGestureId });
                }}
              />
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">{m.sliders.headTilt}</span>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {headTilt > 0 ? '+' : ''}
                    {headTilt}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-14}
                  max={14}
                  step={1}
                  value={headTilt}
                  onChange={(e) => onUpdateHeadTilt(Number.parseInt(e.target.value, 10))}
                  className="w-full accent-[var(--accent-vermilion)]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">
                    {locale === 'zh' ? '肩背倾角' : 'Spine Lean'}
                  </span>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {resolved.spineLean > 0 ? '+' : ''}
                    {resolved.spineLean}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={resolved.spineLean}
                  onChange={(e) =>
                    onUpdateOverrides({ spineLean: Number.parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[var(--accent-vermilion)]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">
                    {locale === 'zh' ? '体型围度微调' : 'Build Scale'}
                  </span>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {resolved.bodyScale > 0 ? '+' : ''}
                    {resolved.bodyScale}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={16}
                  step={2}
                  value={resolved.bodyScale}
                  onChange={(e) =>
                    onUpdateOverrides({ bodyScale: Number.parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[var(--accent-vermilion)]"
                />
              </label>

              {isFullBody && (
                <label className="block">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {locale === 'zh' ? '手臂舒展度' : 'Arm Spread'}
                    </span>
                    <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                      {resolved.armSpread > 0 ? '+' : ''}
                      {resolved.armSpread}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-10}
                    max={14}
                    step={2}
                    value={resolved.armSpread}
                    onChange={(e) =>
                      onUpdateOverrides({ armSpread: Number.parseInt(e.target.value, 10) })
                    }
                    className="w-full accent-[var(--accent-vermilion)]"
                  />
                </label>
              )}
            </div>
          </>
        )}

        {activeTab === 'wardrobe' && (
          <>
            <StudioTraitSection
              title={locale === 'zh' ? '服饰形制与剪裁' : 'Garment Silhouette'}
              activeLabel={labelOf(CLOTHING_LABELS, resolved.clothing, locale)}
              isOverridden={overrides.clothing !== undefined}
              onResetToSeed={() => onUpdateOverrides({ clothing: undefined })}
              resetLabel={resetLabel}
              pinned={atelierPins.pinWardrobe}
              onTogglePin={() => onTogglePin('pinWardrobe')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={clothingPool}
                selectedId={resolved.clothing}
                onSelect={(id) => onUpdateOverrides({ clothing: id as ClothingStyleId })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '服饰主色' : 'Garment Colorway'}
              activeLabel={`#${resolved.clothingColor.toUpperCase()}`}
              isOverridden={overrides.clothingColor !== undefined}
              onResetToSeed={() => onUpdateOverrides({ clothingColor: undefined })}
              resetLabel={resetLabel}
              pinned={atelierPins.pinColorway}
              onTogglePin={() => onTogglePin('pinColorway')}
              pinLabels={pinLabels}
            >
              <StudioColorSwatches
                colors={profile.clothingColors}
                selectedHex={resolved.clothingColor}
                label={locale === 'zh' ? '服饰主色' : 'Garment color'}
                onSelect={(clothingColor) => onUpdateOverrides({ clothingColor })}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '鞋履搭配' : 'Footwear'}
              activeLabel={labelOf(SHOE_LABELS, resolved.shoes, locale)}
              isOverridden={overrides.shoes !== undefined}
              onResetToSeed={() => onUpdateOverrides({ shoes: undefined })}
              resetLabel={resetLabel}
            >
              {!isFullBody && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3 py-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">{m.groups.footwearFullBodyHint}</span>
                  <button
                    type="button"
                    onClick={() => onSwitchFraming('full-body')}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--ink-primary)] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>{m.groups.switchToFullBody}</span>
                  </button>
                </div>
              )}
              <StudioChipList
                options={shoePool}
                selectedId={resolved.shoes}
                onSelect={(id) => {
                  if (!isFullBody) onSwitchFraming('full-body');
                  onUpdateOverrides({ shoes: id as ShoeStyleId });
                }}
              />
            </StudioTraitSection>

            <StudioTraitSection
              title={locale === 'zh' ? '鞋履配色' : 'Footwear Color'}
              activeLabel={`#${resolved.shoeColor.toUpperCase()}`}
              isOverridden={overrides.shoeColor !== undefined}
              onResetToSeed={() => onUpdateOverrides({ shoeColor: undefined })}
              resetLabel={resetLabel}
              noDivider
            >
              <StudioColorSwatches
                colors={profile.shoeColors}
                selectedHex={resolved.shoeColor}
                label={locale === 'zh' ? '鞋履颜色' : 'Shoe color'}
                onSelect={(shoeColor) => onUpdateOverrides({ shoeColor })}
              />
            </StudioTraitSection>
          </>
        )}

        {activeTab === 'accessories' && (
          <>
            <StudioTraitSection
              title={locale === 'zh' ? '头饰、眼镜与手持器物' : 'Headwear, Eyewear & Hand Props'}
              activeLabel={labelOf(ACCESSORY_LABELS, resolved.accessories, locale)}
              isOverridden={overrides.accessories !== undefined}
              onResetToSeed={() => onUpdateOverrides({ accessories: undefined })}
              resetLabel={resetLabel}
              pinned={atelierPins.pinAccessories}
              onTogglePin={() => onTogglePin('pinAccessories')}
              pinLabels={pinLabels}
            >
              <StudioChipList
                options={accessoryPool}
                selectedId={resolved.accessories}
                onSelect={(id) => {
                  const nextAcc = id as AccessoryStyleId;
                  if (HANDHELD_PROPS.includes(nextAcc) && !isFullBody) {
                    onSwitchFraming('full-body');
                  }
                  onUpdateOverrides({ accessories: nextAcc });
                }}
              />
            </StudioTraitSection>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <StudioTraitSection
                title={locale === 'zh' ? '配饰主色' : 'Accessory Accent'}
                activeLabel={`#${resolved.accessoryColor.toUpperCase()}`}
                isOverridden={overrides.accessoryColor !== undefined}
                onResetToSeed={() => onUpdateOverrides({ accessoryColor: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioColorSwatches
                  colors={profile.accessoryColors}
                  selectedHex={resolved.accessoryColor}
                  label={locale === 'zh' ? '配饰颜色' : 'Accessory color'}
                  onSelect={(accessoryColor) => onUpdateOverrides({ accessoryColor })}
                />
              </StudioTraitSection>

              <StudioTraitSection
                title={locale === 'zh' ? '镜框配色' : 'Eyewear Frame'}
                activeLabel={`#${resolved.glassesColor.toUpperCase()}`}
                isOverridden={overrides.glassesColor !== undefined}
                onResetToSeed={() => onUpdateOverrides({ glassesColor: undefined })}
                resetLabel={resetLabel}
                noDivider
              >
                <StudioColorSwatches
                  colors={profile.glassesColors}
                  selectedHex={resolved.glassesColor}
                  label={locale === 'zh' ? '镜框颜色' : 'Glasses color'}
                  onSelect={(glassesColor) => onUpdateOverrides({ glassesColor })}
                />
              </StudioTraitSection>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
