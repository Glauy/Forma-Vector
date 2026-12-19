import React, { useId, useMemo, useState } from 'react';
import { Copy, Plus, Trash2, Users, X } from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { scopeSvgIds } from '../../../lib/vector-core/svgIdScope';
import {
  REGION_GROUPS,
  REGION_GROUP_MAP,
  REGION_MAP,
  STYLE_LIST,
  getStyleOptionMeta,
  getSubRegionsForGroup,
} from '../../../packages/character-data';
import {
  ART_ENGINE_LIST,
  composeFigure,
  getArtEngineDescriptor,
  resolveArtEngineId,
} from '../../../packages/character-engine';
import type {
  ArtEngineId,
  ConcreteStyleId,
  FigureCharacter,
  RegionGroupId,
  RegionId,
  StyleId,
} from '../types';

interface CastDrawerProps {
  open: boolean;
  cast: FigureCharacter[];
  activeId: string;
  activeEngineId: ArtEngineId;
  activeGroupId: RegionGroupId;
  activeStyleId: StyleId;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreateNew: (
    groupId?: RegionGroupId,
    subRegionId?: RegionId | 'all',
    styleId?: StyleId,
    engineId?: ArtEngineId
  ) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

/**
 * Independent Character Cast Manager with orthogonal Region × Style filtering
 */
export const CastDrawer: React.FC<CastDrawerProps> = ({
  open,
  cast,
  activeId,
  activeEngineId,
  activeGroupId,
  activeStyleId,
  onClose,
  onSelect,
  onCreateNew,
  onDuplicate,
  onDelete,
}) => {
  const { locale } = useI18n();
  const uid = useId().replace(/:/g, '');
  const [filterEngine, setFilterEngine] = useState<'all' | ArtEngineId>('all');
  const [filterGroup, setFilterGroup] = useState<'all' | RegionGroupId>('all');
  const [filterSub, setFilterSub] = useState<'all' | RegionId>('all');
  const [filterStyle, setFilterStyle] = useState<'all' | ConcreteStyleId>('all');

  const engineCounts = useMemo(() => {
    const counts: Partial<Record<ArtEngineId, number>> = {};
    for (const c of cast) {
      const id = resolveArtEngineId(c.artEngine);
      counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }, [cast]);

  const groupCounts = useMemo(() => {
    const counts: Partial<Record<RegionGroupId, number>> = {};
    for (const c of cast) {
      counts[c.regionGroup] = (counts[c.regionGroup] ?? 0) + 1;
    }
    return counts;
  }, [cast]);

  const styleCounts = useMemo(() => {
    const counts: Partial<Record<ConcreteStyleId, number>> = {};
    for (const c of cast) {
      if (c.styleId !== 'all') {
        counts[c.styleId] = (counts[c.styleId] ?? 0) + 1;
      }
    }
    return counts;
  }, [cast]);

  const activeSubs = useMemo(
    () => (filterGroup === 'all' ? [] : getSubRegionsForGroup(filterGroup)),
    [filterGroup]
  );

  const subCounts = useMemo(() => {
    const counts: Partial<Record<RegionId, number>> = {};
    for (const c of cast) {
      counts[c.regionId] = (counts[c.regionId] ?? 0) + 1;
    }
    return counts;
  }, [cast]);

  const filteredCast = useMemo(() => {
    return cast.filter((c) => {
      if (filterEngine !== 'all' && resolveArtEngineId(c.artEngine) !== filterEngine) return false;
      if (filterGroup !== 'all' && c.regionGroup !== filterGroup) return false;
      if (filterSub !== 'all' && c.regionId !== filterSub) return false;
      if (filterStyle !== 'all' && c.styleId !== filterStyle) return false;
      return true;
    });
  }, [cast, filterEngine, filterGroup, filterSub, filterStyle]);

  const castPreviews = useMemo(() => {
    if (!open) return [];
    return filteredCast.map((char) => {
      const engineId = resolveArtEngineId(char.artEngine);
      const engineMeta = getArtEngineDescriptor(engineId);
      const composed = composeFigure(char, {
        backdropColor: engineMeta.defaultBackdrop,
        showGuides: false,
        clipPrefix: `cast-${uid}-${char.id}`,
      });
      return {
        char,
        engineMeta,
        viewBox: '0 0 320 680',
        innerSvg: scopeSvgIds(composed.innerSvg, `cast-${uid}-${char.id}`),
      };
    });
  }, [open, filteredCast, uid]);

  if (!open) return null;

  const targetCreateEngine: ArtEngineId = filterEngine === 'all' ? activeEngineId : filterEngine;
  const targetCreateEngineMeta = getArtEngineDescriptor(targetCreateEngine);
  const targetCreateGroup = filterGroup === 'all' ? activeGroupId : filterGroup;
  const targetCreateGroupMeta = REGION_GROUP_MAP[targetCreateGroup];
  const targetCreateStyle: StyleId = filterStyle !== 'all' ? filterStyle : activeStyleId;
  const targetCreateStyleMeta = getStyleOptionMeta(targetCreateStyle);

  const createLabel = targetCreateEngineMeta.supportsRegionSelector
    ? targetCreateStyle !== 'all'
      ? locale === 'zh'
        ? `新建「${targetCreateGroupMeta.shortLabel.zh} × ${targetCreateStyleMeta.shortLabel.zh}」`
        : `New ${targetCreateGroupMeta.shortLabel.en} × ${targetCreateStyleMeta.shortLabel.en}`
      : locale === 'zh'
        ? `新建${targetCreateGroupMeta.shortLabel.zh}角色`
        : `New ${targetCreateGroupMeta.shortLabel.en}`
    : locale === 'zh'
      ? `新建「${targetCreateEngineMeta.shortLabel.zh}」角色`
      : `New ${targetCreateEngineMeta.shortLabel.en}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-rule)] bg-[var(--paper-surface)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent-vermilion)]" />
            <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              {locale === 'zh'
                ? `我的角色阵容（${cast.length} 位）`
                : `Character Cast (${cast.length})`}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onCreateNew(targetCreateGroup, filterSub, targetCreateStyle, targetCreateEngine)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{createLabel}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={locale === 'zh' ? '关闭' : 'Close'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Art Engine + Region + Style Filter Strip */}
        <div className="space-y-2 border-b border-[var(--paper-rule)] bg-[var(--paper-surface)]/65 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)] mr-0.5 whitespace-nowrap">
              {locale === 'zh' ? '素体：' : 'Model:'}
            </span>
            <button
              type="button"
              onClick={() => setFilterEngine('all')}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                filterEngine === 'all'
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                  : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {locale === 'zh' ? `全部素体 (${cast.length})` : `All Models (${cast.length})`}
            </button>
            {ART_ENGINE_LIST.map((engine) => {
              const active = filterEngine === engine.id;
              return (
                <button
                  key={engine.id}
                  type="button"
                  onClick={() => setFilterEngine(engine.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: engine.accentSwatch }}
                  />
                  <span>
                    {engine.shortLabel[locale]} ({engineCounts[engine.id] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--paper-rule)]/70 pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-[var(--ink-muted)] mr-0.5 whitespace-nowrap">
                {locale === 'zh' ? '地域：' : 'Region:'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFilterGroup('all');
                  setFilterSub('all');
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filterGroup === 'all'
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                    : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {locale === 'zh' ? `全部 (${cast.length})` : `All (${cast.length})`}
              </button>

              {REGION_GROUPS.map((group) => {
                const count = groupCounts[group.id] ?? 0;
                const active = filterGroup === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => {
                      setFilterGroup(group.id);
                      setFilterSub('all');
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {group.label[locale]} ({count})
                  </button>
                );
              })}
            </div>

            {activeSubs.length > 1 && (
              <div className="flex flex-wrap items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setFilterSub('all')}
                  className={`rounded-md px-2 py-0.5 font-medium whitespace-nowrap shrink-0 ${
                    filterSub === 'all'
                      ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {locale === 'zh' ? '全部细分' : 'All'}
                </button>
                {activeSubs.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setFilterSub(sub.id)}
                    className={`rounded-md px-2 py-0.5 font-medium whitespace-nowrap shrink-0 ${
                      filterSub === sub.id
                        ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {sub.shortLabel[locale]} ({subCounts[sub.id] ?? 0})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--paper-rule)]/70 pt-2">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)] mr-0.5 whitespace-nowrap">
              {locale === 'zh' ? '风格：' : 'Style:'}
            </span>
            <button
              type="button"
              onClick={() => setFilterStyle('all')}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                filterStyle === 'all'
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                  : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {locale === 'zh' ? '全部风格' : 'All Styles'}
            </button>
            {STYLE_LIST.map((style) => {
              const count = styleCounts[style.id] ?? 0;
              const active = filterStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setFilterStyle(style.id)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {style.label[locale]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-5">
          {castPreviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--paper-rule)] bg-[var(--paper-surface)]/50 py-12 text-center">
              <p className="text-xs text-[var(--ink-muted)]">
                {locale === 'zh'
                  ? '该地域与风格组合下暂无已保存角色，可直接一键生成。'
                  : 'No characters in this Region × Style combination yet.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  onCreateNew(targetCreateGroup, filterSub, targetCreateStyle, targetCreateEngine)
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{createLabel}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {castPreviews.map(({ char, engineMeta, viewBox, innerSvg }) => {
                const active = char.id === activeId;
                const grp = REGION_GROUP_MAP[char.regionGroup];
                const reg = REGION_MAP[char.regionId];
                const regionText = engineMeta.supportsRegionSelector
                  ? grp && getSubRegionsForGroup(char.regionGroup).length > 1 && reg
                    ? reg.shortLabel[locale]
                    : grp?.shortLabel[locale] ?? reg?.shortLabel[locale]
                  : null;
                const styleText =
                  char.styleId !== 'all'
                    ? getStyleOptionMeta(char.styleId).shortLabel[locale]
                    : null;
                const badgeText = regionText
                  ? styleText
                    ? `${regionText} · ${styleText}`
                    : regionText
                  : styleText;
                return (
                  <div
                    key={char.id}
                    className={`flex flex-col overflow-hidden rounded-xl border bg-[var(--paper-surface)] transition-colors ${
                      active
                        ? 'border-[var(--accent-vermilion)] ring-1 ring-[var(--accent-vermilion)]'
                        : 'border-[var(--paper-rule)] hover:border-[var(--paper-rule-strong)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(char.id);
                        onClose();
                      }}
                      className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--paper-rule)]"
                      style={{ backgroundColor: engineMeta.defaultBackdrop }}
                    >
                      {badgeText && (
                        <span className="pointer-events-none absolute top-2 left-2 rounded border border-[var(--paper-rule)] bg-[var(--paper-surface)]/92 px-1.5 py-0.5 text-[9px] font-semibold text-[var(--ink-secondary)]">
                          {badgeText}
                        </span>
                      )}
                      <span className="pointer-events-none absolute top-2 right-2 rounded border border-[var(--paper-rule)] bg-[var(--paper-surface)]/92 px-1.5 py-0.5 text-[9px] font-semibold text-[var(--ink-primary)]">
                        {engineMeta.shortLabel[locale]}
                      </span>
                      <svg
                        viewBox={viewBox}
                        preserveAspectRatio="xMidYMid meet"
                        className="h-full w-full block"
                        dangerouslySetInnerHTML={{ __html: innerSvg }}
                      />
                    </button>
                    <div className="p-2.5">
                      <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                        {char.name}
                      </div>
                      <div className="truncate text-[10px] text-[var(--ink-muted)]">{char.role}</div>
                      <div className="mt-2 flex items-center justify-between border-t border-[var(--paper-rule)] pt-2">
                        <button
                          type="button"
                          onClick={() => onDuplicate(char.id)}
                          title={locale === 'zh' ? '复制一份' : 'Duplicate'}
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          <Copy className="h-3 w-3" />
                          <span>{locale === 'zh' ? '复制' : 'Copy'}</span>
                        </button>
                        {cast.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDelete(char.id)}
                            title={locale === 'zh' ? '删除角色' : 'Delete'}
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--ink-muted)] hover:text-[var(--accent-vermilion)]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
