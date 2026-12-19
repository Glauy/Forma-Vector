import React, { useId, useMemo } from 'react';
import { Ban } from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import {
  CATEGORY_MANIFEST,
  PARTS_BY_CATEGORY,
  buildThumbnailPreviewCharacter,
  composeFigure,
  formatViewBox,
  getArtEngineDescriptor,
  getPoseArchetypeForEngine,
  getRenderArchitectureMeta,
  getSilhouetteArchetypeForEngine,
  getStyleBodyGrammar,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  isPartCompatibleWithCharacter,
  isPartMatchingStyle,
  isPartNativeToSelection,
  resolveArtEngineId,
  sortPartsForStyleAndRegion,
} from '../../../packages/character-engine';
import type { CategoryId, FigureCharacter, RegionId, StyleId } from '../types';

interface PartThumbnailGridProps {
  character: FigureCharacter;
  category: CategoryId;
  selectedPartId: string;
  subRegionScope?: 'all' | RegionId;
  styleId?: StyleId;
  onSelectPart: (partId: string) => void;
}

/**
 * Live Visual SVG Part Thumbnail Gallery:
 * Automatically scopes available parts to the active Style System's supported wardrobe themes,
 * active canonical pose, and declarative asset compatibility metadata.
 */
export const PartThumbnailGrid: React.FC<PartThumbnailGridProps> = ({
  character,
  category,
  selectedPartId,
  subRegionScope = 'all',
  styleId = 'all',
  onSelectPart,
}) => {
  const { locale } = useI18n();
  const gridUid = useId().replace(/:/g, '');
  const meta = CATEGORY_MANIFEST[category];
  const engineId = resolveArtEngineId(character.artEngine);
  const engineSpec = getArtEngineDescriptor(engineId);

  const allowFacialHair = useMemo(
    () => isFacialHairAllowedForParts(character.parts),
    [character.parts]
  );

  const parts = useMemo(() => {
    const scoped = PARTS_BY_CATEGORY[category].filter((part) => {
      if (part.id === selectedPartId) return true;
      if (!isPartCompatibleWithCharacter(part, character, engineId)) return false;
      // 女性体型/女性发型/裙装角色在面饰面板中自动隐藏胡须项，避免误选违和
      if (category === 'cheek' && !allowFacialHair && isFacialHairPart(part.id)) {
        return false;
      }
      return true;
    });
    return sortPartsForStyleAndRegion(
      scoped,
      character.regionGroup,
      subRegionScope,
      styleId
    );
  }, [category, selectedPartId, character, engineId, allowFacialHair, subRegionScope, styleId]);

  const thumbnails = useMemo(() => {
    return parts.map((part) => {
      if (part.isNone) {
        return { part, innerSvg: null as string | null };
      }
      const previewChar = buildThumbnailPreviewCharacter(character, category, part.id);
      const composed = composeFigure(previewChar, {
        backdropColor: null,
        showGuides: false,
        clipPrefix: `th-${gridUid}-${category}-${part.id}`,
      });
      return {
        part,
        innerSvg: scopeSvgIds(composed.innerSvg, `th-${gridUid}-${category}-${part.id}`),
      };
    });
  }, [character, category, parts, gridUid]);

  const viewBoxStr = formatViewBox(meta.thumbViewBox);
  const archMeta = getRenderArchitectureMeta(engineSpec.renderArchitecture);
  const bodyGrammar = getStyleBodyGrammar(engineId);

  return (
    <div className="flex flex-col">
      {/* 在体型轮廓面板顶部展示当前画风专属的独立骨相体系与头身定位 */}
      {category === 'silhouette' && (
        <div className="mx-3.5 mt-3.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/75 px-3 py-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[var(--ink-primary)]">
              {bodyGrammar.proportionLabel[locale]}
            </span>
            <span className="font-mono text-[10px] text-[var(--ink-muted)]">
              {engineSpec.proportionsBadge[locale]}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
            {bodyGrammar.panelHint[locale]}
          </p>
        </div>
      )}

      {/* 在站立姿态面板顶部展示当前画风的底层驱动机制边界（分层换装 3 招牌站姿 vs 骨骼动态 6 全姿态） */}
      {category === 'pose' && (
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
      )}

      <div className="grid gap-2.5 p-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
      {thumbnails.map(({ part, innerSvg }) => {
        const active = part.id === selectedPartId;
        const styleMatched = styleId !== 'all' && isPartMatchingStyle(part, styleId);
        const native =
          engineSpec.supportsRegionSelector &&
          !styleMatched &&
          isPartNativeToSelection(part, character.regionGroup, subRegionScope);
        // 体型轮廓与招牌站姿卡片显示当前画风专属的原生名称与体态特征标签
        const silhouetteArchetype =
          category === 'silhouette'
            ? getSilhouetteArchetypeForEngine(engineId, part.id)
            : null;
        const poseArchetype =
          category === 'pose' ? getPoseArchetypeForEngine(engineId, part.id) : null;
        const activeArchetype = silhouetteArchetype ?? poseArchetype;
        const displayLabel = activeArchetype
          ? activeArchetype.label[locale]
          : part.label[locale];
        return (
          <button
            key={part.id}
            type="button"
            onClick={() => onSelectPart(part.id)}
            aria-pressed={active}
            className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
              active
                ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/40 ring-1 ring-[var(--accent-vermilion)]'
                : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:border-[var(--paper-rule-strong)]'
            }`}
          >
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[var(--paper-canvas)]/70 p-1.5">
              {innerSvg === null ? (
                <div className="flex flex-col items-center justify-center gap-1.5 text-[var(--ink-muted)]">
                  <Ban className="h-5 w-5 opacity-60" />
                  <span className="text-[10px] font-medium">
                    {locale === 'zh' ? '不佩戴' : 'None'}
                  </span>
                </div>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox={viewBoxStr}
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-full block transition-transform duration-200 group-hover:scale-[1.04]"
                  dangerouslySetInnerHTML={{ __html: innerSvg }}
                />
              )}
            </div>
            <div className="border-t border-[var(--paper-rule)] px-2.5 py-1.5 space-y-0.5">
              <div
                className={`truncate text-[11px] font-medium ${
                  active ? 'text-[var(--accent-vermilion)] font-semibold' : 'text-[var(--ink-primary)]'
                }`}
              >
                {displayLabel}
              </div>
              {activeArchetype ? (
                <div className="truncate text-[10px] text-[var(--ink-muted)]">
                  {activeArchetype.tag[locale]}
                </div>
              ) : (
                (styleMatched || native) && (
                  <div className="truncate text-[10px] text-[var(--ink-muted)]">
                    {styleMatched
                      ? locale === 'zh'
                        ? '风格适配'
                        : 'Style Fit'
                      : locale === 'zh'
                        ? '地域推荐'
                        : 'Regional'}
                  </div>
                )
              )}
            </div>
          </button>
        );
      })}
      </div>
    </div>
  );
};
