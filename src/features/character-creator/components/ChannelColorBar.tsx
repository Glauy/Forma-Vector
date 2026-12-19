import React from 'react';
import { useI18n } from '../../../hooks/useI18n';
import type { LocalizedText } from '../../../types/i18n';
import { COLOR_SWATCH_LIBRARY } from '../../../packages/character-data';
import { normalizeHex } from '../../../packages/character-engine';
import type { CharacterColorMap, ColorSlotId } from '../types';

interface ChannelColorBarProps {
  slots: Array<{ slot: ColorSlotId; label: LocalizedText }>;
  colors: CharacterColorMap;
  compact?: boolean;
  onChangeColor: (slot: ColorSlotId, hex: string) => void;
}

/**
 * Contextual Primary / Secondary Color Bar inspired by colorize.js:
 * Only renders the semantic color channels relevant to the currently focused anatomical category,
 * pairing curated editorial swatches with a native custom hex color picker.
 */
export const ChannelColorBar: React.FC<ChannelColorBarProps> = ({
  slots,
  colors,
  compact = false,
  onChangeColor,
}) => {
  const { locale } = useI18n();
  if (slots.length === 0) return null;

  return (
    <div
      className={`border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/55 shrink-0 ${
        compact ? 'space-y-2 px-3.5 py-2' : 'space-y-2.5 px-3.5 py-2.5'
      }`}
    >
      {slots.map(({ slot, label }) => {
        const currentHex = normalizeHex(colors[slot]);
        const swatches = COLOR_SWATCH_LIBRARY[slot];
        return (
          <div key={slot} className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[var(--ink-primary)]">
                {label[locale]}
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                {currentHex}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {swatches.map((hex) => {
                const normalized = normalizeHex(hex);
                const active = currentHex === normalized;
                return (
                  <button
                    key={normalized}
                    type="button"
                    onClick={() => onChangeColor(slot, normalized)}
                    title={normalized}
                    aria-label={`${label[locale]} ${normalized}`}
                    aria-pressed={active}
                    className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} rounded-full border transition-transform ${
                      active
                        ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)] ring-offset-1 scale-105'
                        : 'border-[var(--paper-rule-strong)] hover:scale-105'
                    }`}
                    style={{ backgroundColor: normalized }}
                  />
                );
              })}

              {/* Custom color picker */}
              <label
                title={locale === 'zh' ? '自定义颜色' : 'Custom color'}
                className={`relative inline-flex ${compact ? 'h-5 w-5' : 'h-6 w-6'} cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] hover:border-[var(--ink-primary)]`}
              >
                <input
                  type="color"
                  value={currentHex}
                  onChange={(e) => onChangeColor(slot, normalizeHex(e.target.value))}
                  aria-label={`${label[locale]} custom`}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="text-[11px] font-semibold text-[var(--ink-muted)]">+</span>
              </label>
            </div>
          </div>
        );
      })}
    </div>
  );
};
