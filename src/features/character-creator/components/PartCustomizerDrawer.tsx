import React from 'react';
import {
  AlertTriangle,
  Dices,
  Info,
  Lock,
  PanelRightClose,
  Unlock,
  X,
} from 'lucide-react';
import {
  CATEGORY_MANIFEST,
  findPart,
  getEngineCapabilityContract,
  getPoseArchetypeForEngine,
  getSilhouetteArchetypeForEngine,
} from '../../../packages/character-engine';
import { ChannelColorBar } from './ChannelColorBar';
import { PartThumbnailGrid } from './PartThumbnailGrid';
import { PoseStudioPanel } from './PoseStudioPanel';
import type {
  ArtEngineId,
  BodyPoseId,
  CategoryId,
  ColorSlotId,
  CompatibilityIssue,
  FigureCharacter,
  PoseDescriptor,
  PupilShapeId,
  RegionId,
} from '../types';

const PUPIL_OPTIONS: Array<{ id: PupilShapeId; label: { en: string; zh: string } }> = [
  { id: 'round', label: { en: 'Round Pupil', zh: '自然圆瞳' } },
  { id: 'almond', label: { en: 'Vertical Almond', zh: '修长竖瞳' } },
  { id: 'sparkle', label: { en: 'Dual Highlight', zh: '双高光瞳' } },
];

interface PartCustomizerDrawerProps {
  locale: 'en' | 'zh';
  activeCharacter: FigureCharacter;
  activeEngineId: ArtEngineId;
  activeCategory: CategoryId;
  isLocked: boolean;
  subRegionScope: 'all' | RegionId;
  activeCategoryIssues: CompatibilityIssue[];
  onCloseDrawer?: () => void;
  onClearLayer: (cat: CategoryId) => void;
  onToggleLock: (cat: CategoryId) => void;
  onRandomizeActiveCategory: () => void;
  onChangeColor: (slot: ColorSlotId, hex: string) => void;
  onChangePupilShape: (pupil: PupilShapeId) => void;
  onApplyCompatibilityFix: (patch: Partial<FigureCharacter['parts']>) => void;
  onSelectPart: (partId: string) => void;
  onSelectPresetPose: (poseId: BodyPoseId) => void;
  onApplyCustomPose: (descriptor: PoseDescriptor) => void;
  onClearCustomPose: () => void;
}

/**
 * 右侧部件与双通道调色检查器（Docked Inspector）
 * - 上层严格拆分「图层标识 + 收起按钮」与「卸下 / 锁定 / 随机本层」动作条，确保在 344px–404px 栏宽下零挤压截断；
 * - 中层展示双通道调色条、瞳孔形态条与引擎级兼容性修复提示；
 * - 下层提供自适应 2/3 列 SVG 部件缩略图与姿态工作台。
 */
export const PartCustomizerDrawer: React.FC<PartCustomizerDrawerProps> = ({
  locale,
  activeCharacter,
  activeEngineId,
  activeCategory,
  isLocked,
  subRegionScope,
  activeCategoryIssues,
  onCloseDrawer,
  onClearLayer,
  onToggleLock,
  onRandomizeActiveCategory,
  onChangeColor,
  onChangePupilShape,
  onApplyCompatibilityFix,
  onSelectPart,
  onSelectPresetPose,
  onApplyCustomPose,
  onClearCustomPose,
}) => {
  const currentCategoryMeta = CATEGORY_MANIFEST[activeCategory];
  const activePartId = activeCharacter.parts[activeCategory];
  const activePart = findPart(activeCategory, activePartId);

  const activePartDisplay = activePart
    ? activeCategory === 'silhouette'
      ? getSilhouetteArchetypeForEngine(activeEngineId, activePartId).label[locale]
      : activeCategory === 'pose'
        ? getEngineCapabilityContract(activeEngineId).supportsCustomPoseRig &&
          activeCharacter.customPose
          ? activeCharacter.customPose.label[locale]
          : (getPoseArchetypeForEngine(activeEngineId, activePartId)?.label[locale] ??
            activePart.label[locale])
        : activePart.label[locale]
    : null;

  return (
    <aside className="flex flex-col rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] overflow-hidden min-w-0 h-[580px] lg:h-full lg:min-h-0">
      {/* Row 1: Category Header & Collapse */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] px-3.5 py-2 shrink-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <h2 className="font-display text-sm font-semibold text-[var(--ink-primary)] whitespace-nowrap shrink-0">
            {currentCategoryMeta.label[locale]}
          </h2>
          {activePartDisplay && (
            <span className="truncate text-xs text-[var(--ink-muted)]">
              · {activePartDisplay}
            </span>
          )}
        </div>

        {onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            title={locale === 'zh' ? '收起定制栏' : 'Collapse inspector'}
            aria-label={locale === 'zh' ? '收起定制栏' : 'Collapse inspector'}
            className="hidden lg:inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--paper-inset)] hover:text-[var(--ink-primary)] shrink-0"
          >
            <PanelRightClose className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Row 2: Dedicated Layer Action Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/45 px-3.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLock(activeCategory)}
            aria-pressed={isLocked}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
              isLocked
                ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)] font-semibold'
                : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
            <span>
              {isLocked
                ? locale === 'zh'
                  ? '已锁定'
                  : 'Locked'
                : locale === 'zh'
                  ? '锁定本层'
                  : 'Lock'}
            </span>
          </button>

          {currentCategoryMeta.allowNone && activePartId !== 'none' && (
            <button
              type="button"
              onClick={() => onClearLayer(activeCategory)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap"
            >
              <X className="h-3 w-3" />
              <span>{locale === 'zh' ? '卸下' : 'Remove'}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onRandomizeActiveCategory}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0"
        >
          <Dices className="h-3 w-3" />
          <span>{locale === 'zh' ? '随机本层' : 'Roll Layer'}</span>
        </button>
      </div>

      {/* 双通道语义化色彩槽位 */}
      <ChannelColorBar
        slots={currentCategoryMeta.colorSlots}
        colors={activeCharacter.colors}
        onChangeColor={onChangeColor}
      />

      {/* 眼睛图层专属瞳孔高光切换条 */}
      {activeCategory === 'eyes' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/35 px-3.5 py-2 shrink-0">
          <span className="text-[11px] font-medium text-[var(--ink-muted)]">
            {locale === 'zh' ? '瞳孔高光' : 'Pupil'}
          </span>
          <div className="flex items-center gap-1">
            {PUPIL_OPTIONS.map((opt) => {
              const active = activeCharacter.parts.pupilShape === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangePupilShape(opt.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label[locale]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 引擎级穿搭与姿态兼容性提示 */}
      {activeCategoryIssues.map((issue) => (
        <div
          key={issue.id}
          className={`flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] px-3.5 py-2 text-[11px] shrink-0 ${
            issue.severity === 'warning'
              ? 'bg-[var(--accent-vermilion-soft)]/55 text-[var(--accent-vermilion)]'
              : 'bg-[var(--paper-canvas)]/70 text-[var(--ink-secondary)]'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            {issue.severity === 'warning' ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Info className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
            )}
            <span>{issue.message[locale]}</span>
          </span>
          {issue.quickFixPatch && issue.quickFixLabel && (
            <button
              type="button"
              onClick={() => onApplyCompatibilityFix(issue.quickFixPatch!)}
              className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              {issue.quickFixLabel[locale]}
            </button>
          )}
        </div>
      ))}

      {/* 实时 SVG 缩略图部件列表 / 姿态工作台 */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        {activeCategory === 'pose' ? (
          <PoseStudioPanel
            character={activeCharacter}
            onSelectPresetPose={onSelectPresetPose}
            onApplyCustomPose={onApplyCustomPose}
            onClearCustomPose={onClearCustomPose}
          />
        ) : (
          <PartThumbnailGrid
            character={activeCharacter}
            category={activeCategory}
            selectedPartId={activePartId}
            subRegionScope={subRegionScope}
            styleId={activeCharacter.styleId}
            onSelectPart={onSelectPart}
          />
        )}
      </div>
    </aside>
  );
};
