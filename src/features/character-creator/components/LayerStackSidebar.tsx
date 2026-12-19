import React from 'react';
import {
  Camera,
  Dices,
  Hash,
  Layers,
  Lock,
  PanelLeftClose,
  Unlock,
  X,
} from 'lucide-react';
import {
  ANATOMY_GROUPS,
  CATEGORY_MANIFEST,
  findPart,
  getEngineCapabilityContract,
  getPoseArchetypeForEngine,
  getSilhouetteArchetypeForEngine,
} from '../../../packages/character-engine';
import type { ArtEngineId, CategoryId, FigureCharacter } from '../types';

interface LayerStackSidebarProps {
  locale: 'en' | 'zh';
  activeCharacter: FigureCharacter;
  activeEngineId: ArtEngineId;
  activeCategory: CategoryId;
  hoveredCategory: CategoryId | null;
  lockedCategories: Set<CategoryId>;
  autoFocus: boolean;
  seedInput: string;
  layerRowRefs: React.MutableRefObject<Partial<Record<CategoryId, HTMLDivElement | null>>>;
  onChangeSeedInput: (value: string) => void;
  onApplySeed: (seedValue: string) => void;
  onSmartRandomize: () => void;
  onToggleAutoFocus: () => void;
  onCloseDrawer?: () => void;
  onSelectCategory: (cat: CategoryId, scrollLeftIntoView: boolean) => void;
  onHoverCategory: React.Dispatch<React.SetStateAction<CategoryId | null>>;
  onClearLayer: (cat: CategoryId) => void;
  onToggleLock: (cat: CategoryId) => void;
}

/**
 * 左侧联动结构图层栈（Docked Rail）
 * - 展示确定性 Seed 输入条与按人体结构分组的 19 层级清单；
 * - 与中央画布双向联动悬停高亮、推镜聚焦与随机锁定保护；
 * - 锁定图层常驻标识，选中/悬停行展示卸下与锁定快捷操作。
 */
export const LayerStackSidebar: React.FC<LayerStackSidebarProps> = ({
  locale,
  activeCharacter,
  activeEngineId,
  activeCategory,
  hoveredCategory,
  lockedCategories,
  autoFocus,
  seedInput,
  layerRowRefs,
  onChangeSeedInput,
  onApplySeed,
  onSmartRandomize,
  onToggleAutoFocus,
  onCloseDrawer,
  onSelectCategory,
  onHoverCategory,
  onClearLayer,
  onToggleLock,
}) => {
  return (
    <aside className="flex flex-col rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] overflow-hidden h-[480px] lg:h-full lg:min-h-0">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] px-3 py-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Layers className="h-3.5 w-3.5 text-[var(--accent-vermilion)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
            {locale === 'zh' ? '结构图层' : 'Layers'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoFocus}
            aria-pressed={autoFocus}
            title={
              locale === 'zh'
                ? '选中图层时自动推镜聚焦到对应部位'
                : 'Auto-zoom camera when selecting a layer'
            }
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap transition-colors ${
              autoFocus
                ? 'bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Camera className="h-3 w-3" />
            <span>{autoFocus ? (locale === 'zh' ? '推镜' : 'Auto') : locale === 'zh' ? '手动' : 'Manual'}</span>
          </button>

          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              title={locale === 'zh' ? '收起图层栏' : 'Collapse layers panel'}
              aria-label={locale === 'zh' ? '收起图层栏' : 'Collapse layers panel'}
              className="hidden lg:inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--paper-inset)] hover:text-[var(--ink-primary)]"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 确定性种子生成栏 */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApplySeed(seedInput);
        }}
        className="flex items-center gap-1.5 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/55 px-2.5 py-2 shrink-0"
      >
        <div className="flex flex-1 items-center gap-1 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2 py-1 focus-within:border-[var(--accent-vermilion)] min-w-0">
          <Hash className="h-3 w-3 shrink-0 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={seedInput}
            onChange={(e) => onChangeSeedInput(e.target.value)}
            placeholder={locale === 'zh' ? 'Seed 种子回车生成' : 'Seed + Enter'}
            aria-label={locale === 'zh' ? '确定性生成种子 Seed' : 'Deterministic character seed'}
            className="w-full min-w-0 bg-transparent font-mono text-[11px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!seedInput.trim()}
          title={locale === 'zh' ? '按该 Seed 复现角色（保留已锁定图层）' : 'Apply seed'}
          className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2 py-1 text-[10px] font-semibold text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)] disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          {locale === 'zh' ? '生成' : 'Go'}
        </button>
        <button
          type="button"
          onClick={onSmartRandomize}
          title={locale === 'zh' ? '换一个新 Seed 随机生成' : 'Roll fresh seed'}
          aria-label={locale === 'zh' ? '换新种子' : 'Roll fresh seed'}
          className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] shrink-0"
        >
          <Dices className="h-3 w-3" />
        </button>
      </form>

      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--paper-rule)]">
        {ANATOMY_GROUPS.map((group) => (
          <div key={group.id} className="py-1.5">
            <div className="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[var(--ink-muted)]">
              {group.label[locale]}
            </div>
            <div className="mt-0.5 space-y-0.5 px-1.5">
              {group.categories.map((catId) => {
                const meta = CATEGORY_MANIFEST[catId];
                const active = activeCategory === catId;
                const hovered = hoveredCategory === catId;
                const locked = lockedCategories.has(catId);
                const partId = activeCharacter.parts[catId];
                const equippedPart = findPart(catId, partId);
                const isEquipped = partId !== 'none';
                const primaryColorSlot = meta.colorSlots[0]?.slot;
                const swatchHex =
                  primaryColorSlot && isEquipped
                    ? activeCharacter.colors[primaryColorSlot]
                    : null;

                return (
                  <div
                    key={catId}
                    ref={(el) => {
                      layerRowRefs.current[catId] = el;
                    }}
                    onMouseEnter={() => onHoverCategory(catId)}
                    onMouseLeave={() =>
                      onHoverCategory((prev) => (prev === catId ? null : prev))
                    }
                    className={`group flex items-center justify-between gap-1 rounded-lg border transition-colors ${
                      active
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                        : hovered
                          ? 'border-[var(--accent-vermilion)]/55 bg-[var(--accent-vermilion-soft)]/50 text-[var(--ink-primary)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--paper-canvas)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCategory(catId, false)}
                      className="flex flex-1 items-center gap-2 min-w-0 px-2 py-1.5 text-left"
                    >
                      {swatchHex ? (
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-xs border ${
                            active ? 'border-white/50' : 'border-black/15'
                          }`}
                          style={{ backgroundColor: swatchHex }}
                        />
                      ) : (
                        <span
                          className={`h-1.5 w-1.5 mx-0.5 shrink-0 rounded-full ${
                            active
                              ? 'bg-white/60'
                              : isEquipped
                                ? 'bg-[var(--ink-muted)]/45'
                                : 'bg-[var(--paper-rule-strong)]/60'
                          }`}
                        />
                      )}

                      <span className="flex flex-col min-w-0 flex-1 leading-tight">
                        <span className="truncate text-xs font-semibold">{meta.label[locale]}</span>
                        <span
                          className={`mt-0.5 truncate text-[10px] ${
                            active
                              ? 'text-white/75'
                              : isEquipped
                                ? 'text-[var(--ink-muted)]'
                                : 'text-[var(--ink-muted)]/60'
                          }`}
                        >
                          {catId === 'silhouette'
                            ? getSilhouetteArchetypeForEngine(activeEngineId, partId).label[locale]
                            : catId === 'pose'
                              ? getEngineCapabilityContract(activeEngineId).supportsCustomPoseRig &&
                                activeCharacter.customPose
                                ? activeCharacter.customPose.label[locale]
                                : (getPoseArchetypeForEngine(activeEngineId, partId)?.label[locale] ??
                                  equippedPart?.label[locale] ??
                                  '')
                              : equippedPart
                                ? equippedPart.label[locale]
                                : '—'}
                        </span>
                      </span>
                    </button>

                    <div className="flex items-center gap-0.5 pr-1 shrink-0">
                      {meta.allowNone && isEquipped && (
                        <button
                          type="button"
                          onClick={() => onClearLayer(catId)}
                          title={locale === 'zh' ? '卸下该图层' : 'Remove item'}
                          aria-label={`Remove ${meta.label[locale]}`}
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md transition-opacity ${
                            active
                              ? 'text-white/70 opacity-85 hover:bg-white/15 hover:text-white hover:opacity-100'
                              : 'text-[var(--ink-muted)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[var(--paper-inset)] hover:text-[var(--accent-vermilion)]'
                          }`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleLock(catId)}
                        title={
                          locked
                            ? locale === 'zh'
                              ? '取消锁定（随机时允许变化）'
                              : 'Unlock layer'
                            : locale === 'zh'
                              ? '锁定图层（随机时保留）'
                              : 'Lock layer during RANDOM'
                        }
                        aria-label={`${locked ? 'Unlock' : 'Lock'} ${meta.label[locale]}`}
                        aria-pressed={locked}
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md transition-opacity ${
                          locked
                            ? active
                              ? 'text-white opacity-100'
                              : 'text-[var(--accent-vermilion)] opacity-100'
                            : active
                              ? 'text-white/65 opacity-80 hover:opacity-100'
                              : 'text-[var(--ink-muted)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                        }`}
                      >
                        {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
