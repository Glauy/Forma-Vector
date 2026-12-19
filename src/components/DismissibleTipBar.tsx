import React from 'react';
import { Lightbulb, X } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

interface DismissibleTipBarProps {
  visible: boolean;
  title: string;
  description: string;
  onDismiss: () => void;
  containerClassName?: string;
}

export const DismissibleTipBar: React.FC<DismissibleTipBarProps> = ({
  visible,
  title,
  description,
  onDismiss,
  containerClassName = 'max-w-[1360px] px-6',
}) => {
  const { messages } = useI18n();
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label={title}
      className="border-b border-[var(--paper-rule)] bg-[var(--paper-surface)]"
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 py-2.5 text-[13px] text-[var(--ink-secondary)] ${containerClassName}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[var(--accent-vermilion)]" aria-hidden="true" />
          <p className="min-w-0 leading-snug">
            <span className="font-semibold text-[var(--ink-primary)]">{title}</span>
            <span className="mx-2 text-[var(--paper-rule-strong)]" aria-hidden="true">·</span>
            <span>{description}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={messages.common.actions.dismissTip}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--paper-inset)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
