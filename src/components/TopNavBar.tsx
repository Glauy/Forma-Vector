import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import type { AppPageId } from '../types/portrait';

interface TopNavBarProps {
  activePage: AppPageId;
  onNavigate: (page: AppPageId) => void;
  onOpenNewDraft: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activePage,
  onNavigate,
  onOpenNewDraft,
}) => {
  const { locale, toggleLocale, messages } = useI18n();
  const { common } = messages;
  const isZh = locale === 'zh';

  const [openMenu, setOpenMenu] = useState<'style' | 'specs' | null>(null);
  const styleMenuRef = useRef<HTMLDivElement | null>(null);
  const specsMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const inStyle = styleMenuRef.current?.contains(target) ?? false;
      const inSpecs = specsMenuRef.current?.contains(target) ?? false;
      if (!inStyle && !inSpecs) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const isStyleDimensionActive = activePage === 'lookbook' || activePage === 'atelier';
  const isSpecsDimensionActive = activePage === 'dossier' || activePage === 'core-lab';

  const styleSubItems: Array<{ id: AppPageId; title: string; subtitle: string }> = [
    {
      id: 'lookbook',
      title: isZh ? '风格目录' : 'Style Directory',
      subtitle: isZh
        ? '筛选 9 套自研与开源风格、试看画幅与管理已存角色'
        : 'Filter 9 vector style packs, preview framings & saved cast',
    },
    {
      id: 'atelier',
      title: common.nav.atelier,
      subtitle: isZh
        ? '选定某一风格后按种子抽卡并精细调节五官与配色'
        : 'Customize traits, palettes & pose inside a chosen style',
    },
  ];

  const specsSubItems: Array<{ id: AppPageId; title: string; subtitle: string }> = [
    {
      id: 'dossier',
      title: common.nav.dossier,
      subtitle: isZh
        ? '设定角色身份锁定维度与色彩规范，导出提示词与 JSON'
        : 'Configure identity locks, color tokens & export JSON briefs',
    },
    {
      id: 'core-lab',
      title: common.nav.coreLab,
      subtitle: isZh
        ? '检视风格包架构、试衣骨架裁片、多槽位管线与 SVG 审计'
        : 'Inspect style schemas, try-on rig blocks, slots & SVG audit',
    },
  ];

  const studioNavItems: Array<{ id: AppPageId; label: string }> = [
    { id: 'character-creator', label: common.nav.characterCreator },
    { id: 'fitting-room', label: common.nav.fittingRoom },
    { id: 'photo-to-vector', label: common.nav.photoToVector },
  ];

  const mobileNavItems: Array<{ id: AppPageId; label: string }> = [
    { id: 'home', label: common.nav.home },
    { id: 'lookbook', label: isZh ? '风格目录' : 'Directory' },
    { id: 'atelier', label: common.nav.atelier },
    ...studioNavItems,
    { id: 'dossier', label: common.nav.dossier },
    { id: 'core-lab', label: common.nav.coreLab },
  ];

  const handleSelectDropdownItem = (page: AppPageId) => {
    setOpenMenu(null);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-30 w-full overflow-x-clip border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:gap-6">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setOpenMenu(null);
            onNavigate('home');
          }}
          className="font-display text-base lg:text-lg font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
        >
          {common.brandName}
        </a>

        <nav
          aria-label={isZh ? '主导航' : 'Primary'}
          className="hidden md:flex items-center gap-3.5 lg:gap-5 xl:gap-6 min-w-0"
        >
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onNavigate('home');
            }}
            className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
              activePage === 'home'
                ? 'text-[var(--ink-primary)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {common.nav.home}
            {activePage === 'home' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[var(--accent-vermilion)]"
              />
            )}
          </button>

          {/* Same-dimension Style Library dropdown merging Style Directory (lookbook) & Style Customizer (atelier) */}
          <div ref={styleMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'style'}
              onClick={() => setOpenMenu((prev) => (prev === 'style' ? null : 'style'))}
              className={`relative inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                isStyleDimensionActive
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>{common.nav.lookbook}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'style' ? 'rotate-180 text-[var(--accent-vermilion)]' : ''
                }`}
                aria-hidden="true"
              />
              {isStyleDimensionActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[var(--accent-vermilion)]"
                />
              )}
            </button>

            {openMenu === 'style' && (
              <div
                role="menu"
                aria-label={common.nav.lookbook}
                className="absolute left-0 top-full mt-3 w-72 rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-1.5 shadow-lg z-40"
              >
                {styleSubItems.map((sub) => {
                  const subActive = activePage === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectDropdownItem(sub.id)}
                      className={`flex w-full flex-col items-start rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        subActive
                          ? 'bg-[var(--accent-vermilion-soft)] text-[var(--ink-primary)]'
                          : 'hover:bg-[var(--paper-canvas)] text-[var(--ink-primary)]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{sub.title}</span>
                        {subActive && (
                          <span className="text-[10px] font-medium text-[var(--accent-vermilion)]">
                            {isZh ? '当前' : 'Active'}
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                        {sub.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {studioNavItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate(item.id);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                  active
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[var(--accent-vermilion)]"
                  />
                )}
              </button>
            );
          })}

          {/* Same-dimension Specs & Core dropdown merging Constraints (dossier) & Vector Core (core-lab) */}
          <div ref={specsMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'specs'}
              onClick={() => setOpenMenu((prev) => (prev === 'specs' ? null : 'specs'))}
              className={`relative inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                isSpecsDimensionActive
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>{common.nav.specsCore}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'specs' ? 'rotate-180 text-[var(--accent-vermilion)]' : ''
                }`}
                aria-hidden="true"
              />
              {isSpecsDimensionActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[var(--accent-vermilion)]"
                />
              )}
            </button>

            {openMenu === 'specs' && (
              <div
                role="menu"
                aria-label={common.nav.specsCore}
                className="absolute right-0 top-full mt-3 w-76 rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] p-1.5 shadow-lg z-40"
              >
                {specsSubItems.map((sub) => {
                  const subActive = activePage === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectDropdownItem(sub.id)}
                      className={`flex w-full flex-col items-start rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        subActive
                          ? 'bg-[var(--accent-vermilion-soft)] text-[var(--ink-primary)]'
                          : 'hover:bg-[var(--paper-canvas)] text-[var(--ink-primary)]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{sub.title}</span>
                        {subActive && (
                          <span className="text-[10px] font-medium text-[var(--accent-vermilion)]">
                            {isZh ? '当前' : 'Active'}
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                        {sub.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={common.actions.toggleLanguage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--accent-vermilion)]" aria-hidden="true" />
            <span>{isZh ? '中 / EN' : 'EN / 中'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenNewDraft();
            }}
            className="rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-vermilion)]"
          >
            {common.actions.openCharacterCreator}
          </button>
        </div>
      </div>

      {/* Mobile secondary nav strip keeping top bar clean on desktop */}
      <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[var(--paper-rule)] px-6 py-2">
        {mobileNavItems.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 ${
                active
                  ? 'text-[var(--accent-vermilion)] underline underline-offset-4'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
