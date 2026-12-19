import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { DismissibleTipBar } from '../components/DismissibleTipBar';
import { PortraitStagePreview } from '../components/PortraitStagePreview';
import { CREATION_MODES } from '../data/creationModes';
import { CURATED_PORTRAIT_PRESETS } from '../data/portrait/presets';
import { getStylePack, PORTRAIT_STYLE_PACKS } from '../data/portrait/styles';
import { composeFigure, STARTER_CAST } from '../features/character-creator';
import { resolvePortraitRender } from '../features/portrait/engines/resolvePortraitRender';
import { generateCharacterInStyle } from '../features/portrait/portraitGenerator';
import { useI18n } from '../hooks/useI18n';
import { scopeSvgIds } from '../lib/vector-core/svgIdScope';
import {
  COUTURE_GARMENTS,
  EDITORIAL_MODELS,
  RUNWAY_POSES,
  getCoutureGarment,
  getRunwayPose,
  renderTryOnLookSvg,
  solveTryOnAnchorRig,
} from '../packages/skeletal-tryon-engine';
import type { PortraitStyleId } from '../types/portrait';

interface HomePageProps {
  savedCount: number;
  tipVisible: boolean;
  onDismissTip: () => void;
  onOpenCharacterCreator: () => void;
  onOpenFittingRoom: () => void;
  onOpenPhotoToVector: () => void;
  onOpenStyleDirectory: () => void;
  onStartWithStyle: (styleId: PortraitStyleId, seed?: string) => void;
  onOpenDossier: () => void;
  onOpenCoreLab: () => void;
}

const BASE_TEMPLATE = CURATED_PORTRAIT_PRESETS[0];

export const HomePage: React.FC<HomePageProps> = ({
  savedCount,
  tipVisible,
  onDismissTip,
  onOpenCharacterCreator,
  onOpenFittingRoom,
  onOpenPhotoToVector,
  onOpenStyleDirectory,
  onStartWithStyle,
  onOpenDossier,
  onOpenCoreLab,
}) => {
  const { locale, messages } = useI18n();
  const isZh = locale === 'zh';
  const m = messages.lookbook;

  // 首屏三联展示标本 1：角色创作台全身直选图层形象
  const heroFigureSvg = useMemo(() => {
    const out = composeFigure(STARTER_CAST[0], {
      backdropColor: '#F3F0E8',
      showGuides: false,
      clipPrefix: 'home-hero-figure',
    });
    return scopeSvgIds(out.innerSvg, 'home-hero-character');
  }, []);

  // 首屏三联展示标本 2：高定试衣引擎实时裁片缝合效果
  const heroTryOnSvg = useMemo(() => {
    const model = EDITORIAL_MODELS[0];
    const garment = getCoutureGarment('burberry-cape-trench');
    const pose = getRunwayPose('atelierHip');
    const rig = solveTryOnAnchorRig(pose, model, {
      extraTiltDeg: 0,
      extraWindSway: pose.naturalHemSway,
    });
    return renderTryOnLookSvg({
      model,
      garment,
      colorway: garment.colorways[0],
      rig,
      options: {
        stageMode: 'editorial',
        clipPrefix: 'home-hero-tryon',
      },
    });
  }, []);

  // 首屏三联展示标本 3：多风格库代表画风（东方新中式）
  const heroStyleSpecimen = useMemo(() => {
    const pack = getStylePack('studio-oriental');
    const seed = pack.sampleSeeds[0];
    const matchedLook = pack.quickLooks.find((l) => l.seed === seed);
    const generated = generateCharacterInStyle(BASE_TEMPLATE, pack.id, seed);
    const record = {
      ...generated,
      characterSvgOverrides: matchedLook?.characterSvgOverrides
        ? { ...matchedLook.characterSvgOverrides }
        : generated.characterSvgOverrides,
      externalTraits: matchedLook?.externalTraits
        ? { ...matchedLook.externalTraits }
        : generated.externalTraits,
      parameters: {
        ...generated.parameters,
        framing: 'bust' as const,
        renderMode: 'archival-color' as const,
      },
    };
    return {
      pack,
      seed,
      renderResult: resolvePortraitRender(record),
    };
  }, []);

  return (
    <div>
      <DismissibleTipBar
        visible={tipVisible}
        title={m.tipTitle}
        description={m.tipDescription}
        onDismiss={onDismissTip}
      />

      {/* Section 1: Dual-Track Editorial Split Hero */}
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5 min-w-0">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[var(--ink-muted)]">
                {m.heroEyebrow}
              </p>
              <h1
                className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl"
                style={{ textWrap: 'balance', lineHeight: 1.08 }}
              >
                {m.heroTitle}
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {m.heroSubtitle}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCharacterCreator}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-vermilion)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-vermilion-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <span>{isZh ? '进入角色创作台' : 'Open Character Creator'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenFittingRoom}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] hover:bg-[var(--paper-inset)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{isZh ? '体验时装试衣' : 'Launch Fitting Room'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenStyleDirectory}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[var(--ink-secondary)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 transition-colors hover:text-[var(--ink-primary)] hover:decoration-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isZh ? '浏览风格目录' : 'Style Directory'}
              </button>
            </div>
          </div>

          {/* 3-Panel Paradigm Triptych */}
          <div className="grid grid-cols-3 gap-4 lg:col-span-7 min-w-0">
            <button
              type="button"
              onClick={onOpenCharacterCreator}
              className="group flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] text-left transition-transform duration-200 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] min-w-0"
            >
              <div className="aspect-[4/5] w-full overflow-hidden border-b border-[var(--paper-rule)] bg-[#EDEAE2]">
                <svg
                  viewBox="0 0 320 680"
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-full block"
                  aria-label="Full-body standing figure preview"
                  dangerouslySetInnerHTML={{ __html: heroFigureSvg }}
                />
              </div>
              <div className="px-3.5 py-3">
                <div className="truncate text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)] transition-colors">
                  {isZh ? '角色创作台 · 全身图层' : 'Character Creator · Full-Body'}
                </div>
                <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                  {isZh ? '画布直选图层高亮 · 独立造物流' : 'Direct layer click · Focused flow'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenFittingRoom}
              className="group flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule-strong)] bg-[var(--paper-surface)] text-left transition-transform duration-200 hover:-translate-y-1 lg:translate-y-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] min-w-0"
            >
              <div className="aspect-[4/5] w-full overflow-hidden border-b border-[var(--paper-rule)] bg-[#F3EFE7] flex items-center justify-center">
                <div
                  className="h-full w-full [&>svg]:h-full [&>svg]:w-full [&>svg]:block"
                  dangerouslySetInnerHTML={{ __html: heroTryOnSvg }}
                />
              </div>
              <div className="px-3.5 py-3">
                <div className="truncate text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)] transition-colors">
                  {isZh ? '时装试衣 · 高定裁片试穿' : 'Fitting Room · Couture Blocks'}
                </div>
                <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                  {isZh ? '4 类纸样积木 × 10 组超模姿势' : '4 Pattern Blocks × 10 Poses'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenStyleDirectory}
              className="group flex flex-col overflow-hidden rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-left transition-transform duration-200 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] min-w-0"
            >
              <div className="aspect-[4/5] w-full overflow-hidden border-b border-[var(--paper-rule)]">
                <PortraitStagePreview
                  renderResult={heroStyleSpecimen.renderResult}
                  className="h-full w-full"
                />
              </div>
              <div className="px-3.5 py-3">
                <div className="truncate text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-vermilion)] transition-colors">
                  {isZh ? `风格库 · ${PORTRAIT_STYLE_PACKS.length} 套画风` : `Style Library · ${PORTRAIT_STYLE_PACKS.length} Packs`}
                </div>
                <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                  {heroStyleSpecimen.pack.name[locale]}
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: 4-Mode Product Launchpad */}
      <section className="border-t border-[var(--paper-rule)] bg-[var(--paper-surface)]/55">
        <div className="mx-auto max-w-[1360px] px-6 py-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-medium tracking-widest uppercase text-[var(--ink-muted)]">
                {isZh ? '双引擎矢量能力入口' : 'Dual-Track SVG Modes'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {isZh ? '按产品形态选择创作与试衣入口' : 'Choose Your Creation or Try-On Mode'}
              </h2>
            </div>
            <p className="max-w-lg text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? '平台由「静态多画风造型」与「参数化时装试衣」两条清晰技术路线协同：每条产品线职责独立，共享底层 SVG 规范化与导出能力。'
                : 'Coordinating Static Multi-Style Character Systems and Parametric Pattern-Block Try-On under one shared SVG architecture.'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {CREATION_MODES.map((mode) => {
              const isPrimary =
                mode.id === 'character-creator' ||
                mode.id === 'skeletal-tryon' ||
                mode.id === 'photo-to-vector';
              const handleOpen = () => {
                if (mode.pageId === 'character-creator') onOpenCharacterCreator();
                else if (mode.pageId === 'fitting-room') onOpenFittingRoom();
                else if (mode.pageId === 'photo-to-vector') onOpenPhotoToVector();
                else if (mode.pageId === 'atelier') onStartWithStyle('studio-oriental', 'Suzhou-Rain');
                else onOpenCoreLab();
              };
              return (
                <div
                  key={mode.id}
                  className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                    isPrimary
                      ? 'border-[var(--accent-vermilion)]/45 bg-[var(--paper-surface)]'
                      : 'border-[var(--paper-rule)] bg-[var(--paper-surface)]/80 hover:border-[var(--paper-rule-strong)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--ink-muted)]">
                      <span>{mode.code}</span>
                      <span>
                        {mode.status === 'active'
                          ? isZh
                            ? '可用模块'
                            : 'Active Mode'
                          : isZh
                            ? '架构扩展点'
                            : 'Extension Point'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-[var(--ink-primary)]">
                      {mode.title[locale]}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[var(--accent-vermilion)]">
                      {mode.paradigm[locale]}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {mode.mentalModel[locale]}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                      {mode.interactionSummary[locale]}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--paper-rule)] pt-3.5">
                    <span className="truncate pr-2 text-[11px] text-[var(--ink-muted)]">
                      {mode.outputSpec[locale]}
                    </span>
                    <button
                      type="button"
                      onClick={handleOpen}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{mode.ctaLabel?.[locale] ?? (isZh ? '进入' : 'Open')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Platform Architecture Summary (Clear Boundary Without Duplicating Style Directory) */}
      <section className="border-t border-[var(--paper-rule)] bg-[var(--paper-canvas)]">
        <div className="mx-auto max-w-[1360px] px-6 py-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Track A Summary */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>{isZh ? '路线一 · 静态造型矩阵' : 'Track 01 · Static Vector Character Matrix'}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isZh
                      ? `${PORTRAIT_STYLE_PACKS.length} 套风格包`
                      : `${PORTRAIT_STYLE_PACKS.length} Style Packs`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isZh ? `${savedCount} 份已存角色` : `${savedCount} Saved Editions`}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-[var(--ink-primary)]">
                  {isZh
                    ? '多风格矢量目录、定制台与身份约束档案'
                    : 'Multi-Style Catalog, Customizer & AI Constraint Dossier'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {isZh
                    ? '在「风格库 → 风格目录」统一对比全部自研与开源 SVG 风格，或进入「多风格定制」锁定五官与配色生成稳定变体，并一键输出 AI 角色一致性约束文档。'
                    : 'Compare all in-house and external SVG styles inside the dedicated Style Directory, refine parameters in Style Customizer, and export visual consistency Dossiers.'}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--paper-rule)] pt-4">
                <button
                  type="button"
                  onClick={onOpenStyleDirectory}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion-hover)] whitespace-nowrap cursor-pointer"
                >
                  <span>{isZh ? '打开风格目录' : 'Browse Style Directory'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartWithStyle('studio-oriental', 'Suzhou-Rain')}
                  className="text-xs font-medium text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)] whitespace-nowrap cursor-pointer"
                >
                  {m.openAtelier}
                </button>
                <button
                  type="button"
                  onClick={onOpenDossier}
                  className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap cursor-pointer"
                >
                  {isZh ? '查看约束档案' : 'Open Constraints'}
                </button>
              </div>
            </div>

            {/* Track B Summary */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>{isZh ? '路线二 · 虚拟试衣引擎' : 'Track 02 · Couture Pattern-Block Try-On'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isZh ? `${COUTURE_GARMENTS.length} 套高定成衣` : `${COUTURE_GARMENTS.length} Couture Looks`}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isZh ? `${RUNWAY_POSES.length} 组秀场姿势` : `${RUNWAY_POSES.length} Runway Poses`}</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-[var(--ink-primary)]">
                  {isZh
                    ? '4 类参数化裁片积木与 16 层防穿模渲染栈'
                    : '4 Parametric Pattern Blocks & 16-Layer Occlusion Stack'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {isZh
                    ? '不强行拉伸静态成品图，而是按服装制版拆为躯干片、2-Bone IK 袖管、自适应下摆（含微风 FFD）与刚性五金，在 7.8H 超模骨架上实时无损缝合。'
                    : 'Splits garments into rigid bodices, 2-bone IK sleeves, wind-responsive hems, and metallic hardware stitched cleanly across 7.8H editorial models.'}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--paper-rule)] pt-4">
                <button
                  type="button"
                  onClick={onOpenFittingRoom}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion-hover)] whitespace-nowrap cursor-pointer"
                >
                  <span>{isZh ? '前往时装试衣' : 'Open Fitting Room'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenCoreLab}
                  className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap cursor-pointer"
                >
                  {isZh ? '查看矢量核心与试衣原理' : 'Explore Vector Core & Specs'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
