import React from 'react';
import { Pin, PinOff, RotateCcw } from 'lucide-react';
import { StudioTooltip } from './StudioTooltip';

export interface StudioTraitOption {
  id: string;
  label: string;
}

interface StudioTraitSectionProps {
  title: string;
  activeLabel?: string;
  hint?: string;
  isOverridden?: boolean;
  onResetToSeed?: () => void;
  resetLabel?: string;
  pinned?: boolean;
  onTogglePin?: () => void;
  pinLabels?: {
    aria: string;
    pinned: string;
    unpinned: string;
  };
  children: React.ReactNode;
  noDivider?: boolean;
}

/**
 * Shared high-density editorial trait section used uniformly across all 3 engines.
 * Replaces bulky 2-column bars with scannable hairline-divided studio rows.
 */
export const StudioTraitSection: React.FC<StudioTraitSectionProps> = ({
  title,
  activeLabel,
  hint,
  isOverridden = false,
  onResetToSeed,
  resetLabel = 'Follow seed',
  pinned,
  onTogglePin,
  pinLabels,
  children,
  noDivider = false,
}) => (
  <div className={noDivider ? '' : 'border-b border-[var(--paper-rule)] pb-5 last:border-b-0 last:pb-0'}>
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs font-semibold text-[var(--ink-primary)] whitespace-nowrap shrink-0">
          {title}
        </span>
        {activeLabel && (
          <span className="truncate text-xs text-[var(--ink-muted)]">{activeLabel}</span>
        )}
        {hint && <StudioTooltip content={hint} label={title} />}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isOverridden && onResetToSeed && (
          <button
            type="button"
            onClick={onResetToSeed}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 transition-colors hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>{resetLabel}</span>
          </button>
        )}

        {onTogglePin && pinLabels && (
          <button
            type="button"
            onClick={onTogglePin}
            aria-label={pinLabels.aria}
            aria-pressed={Boolean(pinned)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              pinned
                ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]'
                : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-muted)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {pinned ? <Pin className="h-2.5 w-2.5" /> : <PinOff className="h-2.5 w-2.5" />}
            <span>{pinned ? pinLabels.pinned : pinLabels.unpinned}</span>
          </button>
        )}
      </div>
    </div>

    {children}
  </div>
);

interface StudioChipListProps {
  options: StudioTraitOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  maxHeightClass?: string;
}

export const StudioChipList: React.FC<StudioChipListProps> = ({
  options,
  selectedId,
  onSelect,
  maxHeightClass,
}) => (
  <div
    className={`flex flex-wrap gap-1.5 ${maxHeightClass ? `${maxHeightClass} overflow-y-auto pr-1` : ''}`}
  >
    {options.map((opt) => {
      const active = opt.id === selectedId;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onSelect(opt.id)}
          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
            active
              ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
              : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)] hover:text-[var(--ink-primary)]'
          }`}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);

interface StudioColorSwatchesProps {
  colors: string[];
  selectedHex: string;
  label: string;
  onSelect: (hex: string) => void;
}

export const StudioColorSwatches: React.FC<StudioColorSwatchesProps> = ({
  colors,
  selectedHex,
  label,
  onSelect,
}) => {
  const normalizedSelected = selectedHex.replace(/^#/, '').toLowerCase();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((hex) => {
        const clean = hex.replace(/^#/, '').toLowerCase();
        const active = normalizedSelected === clean;
        return (
          <button
            key={clean}
            type="button"
            onClick={() => onSelect(clean)}
            title={`#${clean.toUpperCase()}`}
            aria-label={`${label} #${clean.toUpperCase()}`}
            aria-pressed={active}
            className={`h-6 w-6 rounded-full border transition-transform ${
              active
                ? 'border-[var(--accent-vermilion)] ring-2 ring-[var(--accent-vermilion)] ring-offset-1 scale-105'
                : 'border-[var(--paper-rule-strong)] hover:scale-105'
            }`}
            style={{ backgroundColor: `#${clean}` }}
          />
        );
      })}
    </div>
  );
};
