import React from 'react';
import { Layers2, Sparkles } from 'lucide-react';
import { useI18n } from '../../../hooks/useI18n';
import { ART_ENGINE_LIST, getArtEngineDescriptor } from '../../../packages/character-engine';
import type { ArtEngineId } from '../types';

interface ArtEngineBarProps {
  activeEngineId: ArtEngineId;
  onSelectEngine: (engineId: ArtEngineId) => void;
}

/**
 * 基础素体画风切换栏（Single Source of Truth）：
 * 直接读取引擎注册表 `BASE_MODEL_SPECS` 的 `proportionsBadge` 与 `tagline`，
 * 消除 UI 硬编码旧头身比导致的元数据不一致问题。
 */
export const ArtEngineBar: React.FC<ArtEngineBarProps> = ({
  activeEngineId,
  onSelectEngine,
}) => {
  const { locale } = useI18n();
  const activeMeta = getArtEngineDescriptor(activeEngineId);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
          <Layers2 className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" />
          <span>{locale === 'zh' ? '基础素体' : 'Base Model'}</span>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-0.5">
          {ART_ENGINE_LIST.map((engine) => {
            const active = engine.id === activeEngineId;
            return (
              <button
                key={engine.id}
                type="button"
                onClick={() => onSelectEngine(engine.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--ink-primary)] text-white shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-surface)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: engine.accentSwatch }}
                />
                <span>{engine.label[locale]}</span>
                <span
                  className={`font-mono text-[10px] font-medium ${
                    active ? 'text-white/70' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {engine.proportionsBadge[locale]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] min-w-0">
        <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent-vermilion)]/80" />
        <span className="truncate">{activeMeta.tagline[locale]}</span>
      </div>
    </div>
  );
};
