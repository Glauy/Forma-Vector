import React, { useState } from 'react';
import { BookOpen, GitBranch, Layers, Compass } from 'lucide-react';
import type { Locale } from '../../types/i18n';
import { AtlasPipelineStepper } from './AtlasPipelineStepper';
import { AtlasConceptAndCompat } from './AtlasConceptAndCompat';
import { AtlasParadigmRoadmap } from './AtlasParadigmRoadmap';

interface VectorArchitectureAtlasProps {
  locale: Locale;
}

type AtlasViewFilter = 'all' | 'pipeline' | 'concepts' | 'paradigms';

export const VectorArchitectureAtlas: React.FC<VectorArchitectureAtlasProps> = ({ locale }) => {
  const isZh = locale === 'zh';
  const [viewFilter, setViewFilter] = useState<AtlasViewFilter>('all');

  const navItems: Array<{
    id: AtlasViewFilter;
    icon: React.ReactNode;
    zh: string;
    en: string;
  }> = [
    { id: 'all', icon: <BookOpen className="w-3.5 h-3.5" />, zh: '全景图谱（全部 4 站）', en: 'Full Atlas (All 4)' },
    { id: 'pipeline', icon: <Layers className="w-3.5 h-3.5" />, zh: '5 步编译与图层剥离', en: '5-Stage & Z-Peeler' },
    { id: 'concepts', icon: <GitBranch className="w-3.5 h-3.5" />, zh: '概念关系 & 服装兼容沙盘', en: 'Graph & Compat' },
    { id: 'paradigms', icon: <Compass className="w-3.5 h-3.5" />, zh: '三大路线与双入口边界', en: '3 Paradigms & Roadmap' },
  ];

  return (
    <div className="space-y-6">
      {/* Compact Editorial Framing Header + Interactive Focus Switcher */}
      <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[var(--accent-vermilion)]">
              {isZh
                ? '矢量角色引擎 · 底层原理与工程共识沉淀'
                : 'Vector Character Engine · Architecture & Principles Atlas'}
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              {isZh
                ? '素材库、JSON 约束、姿势骨架、图层 Z-Plane 与独立风格引擎全景拆解'
                : 'Inside Asset Libraries, JSON Constraints, Pose Rigs, Z-Planes & Style Packs'}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-2 leading-relaxed">
              {isZh
                ? '不必啃代码文档——通过下方的 5 步交互沙盘、2.5D 图层剥离器、7 节点概念关系图与服装×姿势兼容测试器，亲手验证现代矢量角色系统（如 DiceBear / Open Peeps）的真实底层运作方式。'
                : 'Explore how modern vector character systems actually work through an interactive 5-stage compiler tour, live 2.5D Z-plane layer peeler, 7-node concept graph, and garment-pose compatibility sandbox.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  viewFilter === item.id
                    ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                    : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                }`}
              >
                {item.icon}
                <span>{isZh ? item.zh : item.en}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {(viewFilter === 'all' || viewFilter === 'pipeline') && (
        <AtlasPipelineStepper locale={locale} />
      )}

      {(viewFilter === 'all' || viewFilter === 'concepts') && (
        <AtlasConceptAndCompat locale={locale} />
      )}

      {(viewFilter === 'all' || viewFilter === 'paradigms') && (
        <AtlasParadigmRoadmap locale={locale} />
      )}
    </div>
  );
};
