import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  Dices,
  Eye,
  Grid,
  PanelLeftOpen,
  PanelRightOpen,
  Pencil,
  RotateCcw,
  Ruler,
  UserPlus,
} from 'lucide-react';
import { useAnimatedViewBox } from '../../../hooks/useAnimatedViewBox';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import { COLOR_SWATCH_LIBRARY } from '../../../packages/character-data';
import {
  CATEGORY_MANIFEST,
  ZOOM_RAIL_ORDER,
  composeFigure,
  findPart,
  formatViewBox,
  getArtEngineDescriptor,
  normalizeHex,
  resolveArtEngineId,
  resolveCameraViewBox,
} from '../../../packages/character-engine';
import type {
  CameraPresetId,
  CategoryId,
  EyeGazeOffset,
  FigureCharacter,
} from '../types';

export type AnyLayerCategoryId = CategoryId;

interface CharacterStageProps {
  character: FigureCharacter;
  camera: CameraPresetId;
  onChangeCamera: (camera: CameraPresetId) => void;
  activeCategory: CategoryId;
  hoveredCategory: CategoryId | null;
  onHoverCategory: (cat: CategoryId | null) => void;
  onClickLayer: (cat: CategoryId) => void;
  doneMode: boolean;
  onNewCharacter: () => void;
  onRandomize: () => void;
  onToggleDoneMode: () => void;
  lockedCount: number;
  showGuides: boolean;
  onToggleGuides: () => void;
  transparentBg: boolean;
  onToggleTransparent: () => void;
  onChangeSkinColor: (hex: string) => void;
  onChangeHeadScale: (scale: number) => void;
  onChangeHeadTilt: (tilt: number) => void;
  leftDrawerOpen?: boolean;
  onToggleLeftDrawer?: () => void;
  rightDrawerOpen?: boolean;
  onToggleRightDrawer?: () => void;
}

const ZOOM_LABELS: Record<CameraPresetId, { en: string; zh: string }> = {
  full: { en: 'Full', zh: '全身' },
  body: { en: 'Body', zh: '半身' },
  upper: { en: 'Upper', zh: '上装' },
  head: { en: 'Head', zh: '头面' },
  lower: { en: 'Lower', zh: '下装' },
  feet: { en: 'Feet', zh: '鞋履' },
};

/**
 * Center Interactive Character Stage:
 * - Clean 3-zone internal structure (Slim Docked Top Bar · Unobstructed SVG Stage · Unified Bottom Control Bar)
 * - Eliminates floating card islands over the character's head or hem
 * - Direct SVG layer hover & click picking with quiet inspection readout in the top utility strip
 */
export const CharacterStage: React.FC<CharacterStageProps> = ({
  character,
  camera,
  onChangeCamera,
  activeCategory,
  hoveredCategory,
  onHoverCategory,
  onClickLayer,
  doneMode,
  onNewCharacter,
  onRandomize,
  onToggleDoneMode,
  lockedCount,
  showGuides,
  onToggleGuides,
  transparentBg,
  onToggleTransparent,
  onChangeSkinColor,
  onChangeHeadScale,
  onChangeHeadTilt,
  leftDrawerOpen = true,
  onToggleLeftDrawer,
  rightDrawerOpen = true,
  onToggleRightDrawer,
}) => {
  const { locale } = useI18n();
  const stageUid = useId().replace(/:/g, '');
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const tonePopoverRef = useRef<HTMLDivElement | null>(null);

  const [eyeTrackEnabled, setEyeTrackEnabled] = useState(true);
  const [gaze, setGaze] = useState<EyeGazeOffset>({ dx: 0, dy: 0 });
  const [toneOpen, setToneOpen] = useState(false);

  useEffect(() => {
    if (!toneOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (tonePopoverRef.current && !tonePopoverRef.current.contains(e.target as Node)) {
        setToneOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToneOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [toneOpen]);

  const engineId = resolveArtEngineId(character.artEngine);
  const isInkComic = engineId === 'ink-comic';

  const effectiveCamera: CameraPresetId = doneMode ? 'full' : camera;
  const targetViewBox = useMemo(() => resolveCameraViewBox(effectiveCamera), [effectiveCamera]);
  const animatedViewBox = useAnimatedViewBox(targetViewBox, 'character-creator-stage', true);

  const engineMeta = getArtEngineDescriptor(engineId);
  const stageBackdrop = engineMeta.defaultBackdrop;

  const composed = useMemo(
    () =>
      composeFigure(character, {
        backdropColor: null,
        showGuides: doneMode ? false : showGuides,
        gaze: eyeTrackEnabled ? gaze : { dx: 0, dy: 0 },
        clipPrefix: `stage-${stageUid}`,
        interactive: !doneMode,
        highlightedCategory: !doneMode ? hoveredCategory : null,
      }),
    [
      character,
      doneMode,
      showGuides,
      eyeTrackEnabled,
      gaze,
      stageUid,
      hoveredCategory,
    ]
  );

  const scopedMarkup = useMemo(
    () => scopeSvgIds(composed.innerSvg, `stage-${stageUid}`),
    [composed.innerSvg, stageUid]
  );

  const extractLayerCategory = (target: EventTarget | null): CategoryId | null => {
    if (!(target instanceof Element)) return null;
    const hit = target.closest('[data-layer-cat]');
    const cat = hit?.getAttribute('data-layer-cat');
    if (cat && cat in CATEGORY_MANIFEST) {
      return cat as CategoryId;
    }
    return null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (eyeTrackEnabled && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((e.clientY - rect.top) / rect.height - 0.25) * 2;
      setGaze({
        dx: Math.max(-2.1, Math.min(2.1, normX * 2.0)),
        dy: Math.max(-1.3, Math.min(1.3, normY * 1.1)),
      });
    }

    if (!doneMode) {
      const nextCat = extractLayerCategory(e.target);
      if (nextCat !== hoveredCategory) {
        onHoverCategory(nextCat);
      }
    }
  };

  const handlePointerLeave = () => {
    setGaze({ dx: 0, dy: 0 });
    if (hoveredCategory !== null) {
      onHoverCategory(null);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!doneMode) {
      const hitCat = extractLayerCategory(e.target);
      if (hitCat) {
        onClickLayer(hitCat);
        return;
      }
      if (camera !== 'full') {
        onChangeCamera('full');
      }
    }
  };

  const hoveredMeta = hoveredCategory ? CATEGORY_MANIFEST[hoveredCategory] : null;
  const hoveredPartLabel = useMemo(() => {
    if (!hoveredCategory) return null;
    return findPart(hoveredCategory, character.parts[hoveredCategory])?.label[locale] ?? null;
  }, [hoveredCategory, character.parts, locale]);

  const skinSwatches = useMemo(() => {
    if (isInkComic) {
      return ['#FAF9F5', ...COLOR_SWATCH_LIBRARY.skin];
    }
    return COLOR_SWATCH_LIBRARY.skin;
  }, [isInkComic]);

  const currentSkin = normalizeHex(character.colors.skin);

  const containerSizeClass = doneMode
    ? 'w-full aspect-[3/4] max-h-[640px]'
    : 'w-full h-[560px] sm:h-[620px] lg:h-full lg:min-h-0';

  return (
    <div
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleCanvasClick}
      className={`relative flex flex-col select-none overflow-hidden rounded-xl border border-[var(--paper-rule)] ${containerSizeClass} ${
        transparentBg ? 'studio-checkerboard' : ''
      } ${!doneMode && !hoveredCategory && camera !== 'full' ? 'cursor-zoom-out' : ''}`}
      style={!transparentBg ? { backgroundColor: stageBackdrop } : undefined}
    >
      {/* Zone 1: Slim Docked Stage Utility Bar (zero floating overlap over figure) */}
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (hoveredCategory !== null) onHoverCategory(null);
        }}
        className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)]/70 bg-[var(--paper-surface)]/90 px-3 py-1.5 shrink-0"
      >
        <div className="flex flex-wrap items-center gap-1 min-w-0">
          {!doneMode && !leftDrawerOpen && onToggleLeftDrawer && (
            <button
              type="button"
              onClick={onToggleLeftDrawer}
              className="hidden lg:inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap"
            >
              <PanelLeftOpen className="h-3 w-3" />
              <span>{locale === 'zh' ? '展开图层' : 'Layers'}</span>
            </button>
          )}

          {!doneMode && (
            <button
              type="button"
              onClick={onToggleGuides}
              aria-pressed={showGuides}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                showGuides
                  ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Ruler className="h-3 w-3" />
              <span>{engineMeta.proportionsBadge[locale]}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setEyeTrackEnabled((v) => !v)}
            aria-pressed={eyeTrackEnabled}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
              eyeTrackEnabled
                ? 'bg-[var(--ink-primary)] text-white font-semibold'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{locale === 'zh' ? '眼神' : 'Gaze'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTransparent}
            aria-pressed={transparentBg}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
              transparentBg
                ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Grid className="h-3 w-3" />
            <span>{locale === 'zh' ? '透明底' : 'Alpha'}</span>
          </button>

          {!doneMode && (
            <div className="relative" ref={tonePopoverRef}>
              <button
                type="button"
                onClick={() => setToneOpen((v) => !v)}
                aria-expanded={toneOpen}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  toneOpen
                    ? 'bg-[var(--accent-vermilion)] text-white font-semibold'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: currentSkin }}
                />
                <span>{locale === 'zh' ? '肤色与头身' : 'Tone & Scale'}</span>
              </button>

              {toneOpen && (
                <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-3.5 shadow-xl space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {isInkComic
                          ? locale === 'zh'
                            ? '纸面 / 肤色'
                            : 'Paper / Skin'
                          : locale === 'zh'
                            ? '快捷肤色'
                            : 'Skin Tone'}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                        {currentSkin}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {skinSwatches.map((hex) => {
                        const norm = normalizeHex(hex);
                        const active = currentSkin === norm;
                        return (
                          <button
                            key={norm}
                            type="button"
                            onClick={() => onChangeSkinColor(norm)}
                            aria-label={`Skin ${norm}`}
                            aria-pressed={active}
                            className={`h-5 w-5 rounded-full border transition-transform ${
                              active
                                ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)] ring-offset-1 scale-110'
                                : 'border-[var(--paper-rule-strong)] hover:scale-105'
                            }`}
                            style={{ backgroundColor: norm }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1 border-t border-[var(--paper-rule)] pt-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {locale === 'zh' ? '头身比例缩放' : 'Head Scale'}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                        {Math.round(character.headScale * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0.88}
                        max={1.28}
                        step={0.02}
                        value={character.headScale}
                        onChange={(e) => onChangeHeadScale(Number.parseFloat(e.target.value))}
                        aria-label={locale === 'zh' ? '头身比例缩放' : 'Head scale'}
                        className="w-full accent-[var(--accent-vermilion)]"
                      />
                      {Math.abs(character.headScale - 1) > 0.01 && (
                        <button
                          type="button"
                          onClick={() => onChangeHeadScale(1)}
                          className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 border-t border-[var(--paper-rule)] pt-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {locale === 'zh' ? '头部微倾' : 'Head Tilt'}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                        {character.headTilt > 0 ? '+' : ''}
                        {character.headTilt}°
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={-9}
                        max={9}
                        step={1}
                        value={character.headTilt}
                        onChange={(e) => onChangeHeadTilt(Number.parseInt(e.target.value, 10))}
                        aria-label={locale === 'zh' ? '头部微倾' : 'Head tilt'}
                        className="w-full accent-[var(--accent-vermilion)]"
                      />
                      {character.headTilt !== 0 && (
                        <button
                          type="button"
                          onClick={() => onChangeHeadTilt(0)}
                          className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dedicated Hover Inspection Slot + Right Panel Restore Trigger */}
        <div className="flex items-center gap-2 min-w-0">
          {!doneMode && hoveredMeta ? (
            <div className="flex items-center gap-1.5 text-[11px] min-w-0">
              <span className="font-semibold text-[var(--accent-vermilion)] whitespace-nowrap">
                {hoveredMeta.label[locale]}
              </span>
              {hoveredPartLabel && (
                <span className="truncate text-[var(--ink-secondary)]">· {hoveredPartLabel}</span>
              )}
            </div>
          ) : (
            !doneMode && (
              <span className="hidden sm:inline text-[11px] text-[var(--ink-muted)] truncate">
                {locale === 'zh'
                  ? '点击人物部位可直接联动换装'
                  : 'Click any body part to edit'}
              </span>
            )
          )}

          {!doneMode && !rightDrawerOpen && onToggleRightDrawer && (
            <button
              type="button"
              onClick={onToggleRightDrawer}
              className="hidden lg:inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
            >
              <PanelRightOpen className="h-3 w-3" />
              <span>{locale === 'zh' ? '展开定制' : 'Inspector'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Zone 2: Unobstructed Full-Body SVG Canvas */}
      <div className="relative z-10 flex-1 min-h-0 w-full px-4 py-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={formatViewBox(animatedViewBox)}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full block"
          role="img"
          aria-label={`${character.name} standing figure`}
          dangerouslySetInnerHTML={{ __html: scopedMarkup }}
        />
      </div>

      {/* Zone 3: Unified Bottom Camera Framing & Action Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (hoveredCategory !== null) onHoverCategory(null);
        }}
        className="relative z-10 shrink-0 border-t border-[var(--paper-rule)]/70 bg-[var(--paper-surface)]/90 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
      >
        {!doneMode ? (
          <>
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5">
              {ZOOM_RAIL_ORDER.map((preset) => {
                const active = camera === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeCamera(preset)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--ink-primary)] text-white font-semibold'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-surface)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {ZOOM_LABELS[preset][locale]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={onNewCharacter}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{locale === 'zh' ? '重置素体' : 'Reset'}</span>
              </button>

              <button
                type="button"
                onClick={onRandomize}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-vermilion-hover)] whitespace-nowrap"
              >
                <Dices className="h-3.5 w-3.5" />
                <span>
                  {lockedCount > 0
                    ? locale === 'zh'
                      ? `随机 · 锁${lockedCount}`
                      : `Random (${lockedCount})`
                    : locale === 'zh'
                      ? '随机造型'
                      : 'Randomize'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleDoneMode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--ink-secondary)] whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{locale === 'zh' ? '完成展示' : 'Showcase'}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-center gap-2">
            <button
              type="button"
              onClick={onToggleDoneMode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '返回继续编辑' : 'Continue Editing'}</span>
            </button>

            <button
              type="button"
              onClick={onRandomize}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap"
            >
              <Dices className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '再随机一版' : 'Randomize'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
