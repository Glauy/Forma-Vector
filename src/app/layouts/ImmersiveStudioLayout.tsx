import React from 'react';

interface ImmersiveStudioLayoutProps {
  header: React.ReactNode;
  subBanner?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Standalone Docked Studio Layout:
 * - Renders the workspace header and optional sub-banner strictly in document flow (`shrink-0`),
 *   completely eliminating hover-triggered floating overlays that clip or occlude sidebars.
 * - Locks desktop height to the viewport (`lg:h-screen lg:overflow-hidden`) so internal rails
 *   and center canvas manage scrolling independently without page-level vertical drift.
 */
export const ImmersiveStudioLayout: React.FC<ImmersiveStudioLayoutProps> = ({
  header,
  subBanner,
  children,
}) => {
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
      <header className="shrink-0 z-30">{header}</header>
      {subBanner && <div className="shrink-0 z-20">{subBanner}</div>}
      <main className="flex-1 min-h-0 flex flex-col">{children}</main>
    </div>
  );
};
