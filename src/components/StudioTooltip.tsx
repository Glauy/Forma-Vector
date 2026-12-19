import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

interface StudioTooltipProps {
  content: string;
  label?: string;
}

export const StudioTooltip: React.FC<StudioTooltipProps> = ({ content, label }) => {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const resolvedLabel = label ?? (locale === 'zh' ? '设计说明' : 'Design note');

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={resolvedLabel}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-60 -translate-x-1/2 rounded-lg border border-[var(--paper-rule)] bg-[var(--ink-primary)] px-3 py-2 text-xs leading-relaxed text-[#F8F6F1] shadow-md"
        >
          {content}
        </span>
      )}
    </span>
  );
};
