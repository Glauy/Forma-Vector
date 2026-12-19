import React from 'react';
import { TopNavBar } from '../../components/TopNavBar';
import { useI18n } from '../../hooks/useI18n';
import type { AppPageId } from '../../types/portrait';

interface SiteShellLayoutProps {
  activePage: AppPageId;
  onNavigate: (page: AppPageId) => void;
  onOpenCharacterCreator: () => void;
  hasDismissedTips: boolean;
  onRestoreTips: () => void;
  children: React.ReactNode;
}

/**
 * Standard Editorial Site Layout:
 * Provides global TopNavBar + scrolling content container + editorial Footer
 * for browsing and archive pages (Lookbook, Atelier, Dossier, Core Lab).
 */
export const SiteShellLayout: React.FC<SiteShellLayoutProps> = ({
  activePage,
  onNavigate,
  onOpenCharacterCreator,
  hasDismissedTips,
  onRestoreTips,
  children,
}) => {
  const { messages } = useI18n();
  const { common } = messages;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
      <TopNavBar
        activePage={activePage}
        onNavigate={onNavigate}
        onOpenNewDraft={onOpenCharacterCreator}
      />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--paper-rule)] bg-[var(--paper-canvas)]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <span className="font-display font-medium text-[var(--ink-primary)]">
              {common.brandName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{common.footer.tagline}</span>
          </div>
          <div className="flex items-center gap-4">
            {hasDismissedTips && (
              <button
                type="button"
                onClick={onRestoreTips}
                className="text-xs text-[var(--ink-secondary)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                {common.actions.restoreTips}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('core-lab')}
              className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              {common.footer.coreLabLink}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
