import React from 'react';
import {
  Check,
  Code2,
  CopyPlus,
  Download,
  FileJson,
  Image as ImageIcon,
  Pencil,
} from 'lucide-react';
import type { ArtEngineDescriptor, FigureCharacter } from '../types';

interface ShowcaseSummaryPanelProps {
  locale: 'en' | 'zh';
  activeCharacter: FigureCharacter;
  activeEngineMeta: ArtEngineDescriptor;
  contextBadgeText: string;
  equippedLayerSummary: Array<{ category: string; catLabel: string; partLabel: string }>;
  exportingPng: boolean;
  copiedMode: 'none' | 'svg' | 'json';
  savedNotice: boolean;
  onChangeRole: (role: string) => void;
  onExportSvg: () => void;
  onExportPng: () => void;
  onCopyText: (mode: 'svg' | 'json') => void;
  onSaveSnapshotToCast: () => void;
  onBackToEditor: () => void;
}

/**
 * 成品展示与多格式导出面板（Done Mode）
 * - 展示角色设定备注、Seed 与各装配图层摘要；
 * - 提供 Clean SVG、3x PNG、剪贴板复制与阵容快照保存操作。
 */
export const ShowcaseSummaryPanel: React.FC<ShowcaseSummaryPanelProps> = ({
  locale,
  activeCharacter,
  activeEngineMeta,
  contextBadgeText,
  equippedLayerSummary,
  exportingPng,
  copiedMode,
  savedNotice,
  onChangeRole,
  onExportSvg,
  onExportPng,
  onCopyText,
  onSaveSnapshotToCast,
  onBackToEditor,
}) => {
  return (
    <aside className="md:col-span-5 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 space-y-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-vermilion)]">
            {locale === 'zh' ? '成品展示与导出' : 'Finished Showcase'}
          </p>
          <span className="text-[11px] font-medium text-[var(--ink-secondary)] whitespace-nowrap">
            {activeEngineMeta.shortLabel[locale]}
            {contextBadgeText ? ` · ${contextBadgeText}` : ''}
          </span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-primary)]">
          {activeCharacter.name}
        </h2>
        <input
          type="text"
          value={activeCharacter.role}
          onChange={(e) => onChangeRole(e.target.value)}
          placeholder={locale === 'zh' ? '添加角色定位备注...' : 'Character role note...'}
          className="mt-1.5 w-full rounded-md border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] focus:border-[var(--accent-vermilion)] focus:outline-none"
        />
      </div>

      {/* 已装配图层清单 */}
      <div className="border-t border-[var(--paper-rule)] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--ink-primary)]">
            {locale === 'zh' ? '已装配图层清单' : 'Equipped Layers'}
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            {equippedLayerSummary.length} {locale === 'zh' ? '项' : 'active'}
          </span>
        </div>
        <div className="mt-2.5 divide-y divide-[var(--paper-rule)] rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)]/55">
          {equippedLayerSummary.map((item) => (
            <div
              key={item.category}
              className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
            >
              <span className="text-[var(--ink-muted)]">{item.catLabel}</span>
              <span className="font-medium text-[var(--ink-primary)] truncate">
                {item.partLabel}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 导出与快照操作 */}
      <div className="space-y-2 border-t border-[var(--paper-rule)] pt-4">
        <button
          type="button"
          onClick={onExportSvg}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-vermilion)]"
        >
          <Download className="h-4 w-4" />
          <span>{locale === 'zh' ? '下载纯净全身 SVG (320×680)' : 'Download Clean SVG'}</span>
        </button>

        <button
          type="button"
          onClick={onExportPng}
          disabled={exportingPng}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-canvas)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] disabled:opacity-50"
        >
          <ImageIcon className="h-4 w-4" />
          <span>
            {exportingPng
              ? locale === 'zh'
                ? '正在渲染高清 PNG...'
                : 'Rendering 3x PNG...'
              : locale === 'zh'
                ? '下载高清 3x PNG (960×2040)'
                : 'Download 3x PNG (960×2040)'}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onCopyText('svg')}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]"
          >
            {copiedMode === 'svg' ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
            ) : (
              <Code2 className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedMode === 'svg'
                ? locale === 'zh'
                  ? '已复制 SVG'
                  : 'Copied SVG'
                : locale === 'zh'
                  ? '复制 SVG'
                  : 'Copy SVG'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onCopyText('json')}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]"
          >
            {copiedMode === 'json' ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
            ) : (
              <FileJson className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedMode === 'json'
                ? locale === 'zh'
                  ? '已复制 JSON'
                  : 'Copied JSON'
                : locale === 'zh'
                  ? '复制配置 JSON'
                  : 'Copy JSON'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onSaveSnapshotToCast}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--accent-vermilion)]/40 bg-[var(--accent-vermilion-soft)]/50 px-3 py-2 text-xs font-semibold text-[var(--accent-vermilion)] transition-colors hover:bg-[var(--accent-vermilion-soft)]"
        >
          {savedNotice ? <Check className="h-3.5 w-3.5" /> : <CopyPlus className="h-3.5 w-3.5" />}
          <span>
            {savedNotice
              ? locale === 'zh'
                ? '已另存为新角色至阵容'
                : 'Saved Snapshot to Cast'
              : locale === 'zh'
                ? '另存为新角色快照至阵容'
                : 'Save Copy to Cast'}
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToEditor}
          className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <Pencil className="h-3 w-3" />
          <span>{locale === 'zh' ? '返回图层编辑模式' : 'Back to Layer Editor'}</span>
        </button>
      </div>
    </aside>
  );
};
