import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Split, Sparkles } from 'lucide-react';
import { ATLAS_PARADIGMS, type ParadigmId } from '../../data/vectorCoreAtlas';
import type { Locale } from '../../types/i18n';

interface AtlasParadigmRoadmapProps {
  locale: Locale;
}

export const AtlasParadigmRoadmap: React.FC<AtlasParadigmRoadmapProps> = ({ locale }) => {
  const isZh = locale === 'zh';
  const [selectedId, setSelectedId] = useState<ParadigmId>('static-master');
  const active = ATLAS_PARADIGMS.find((p) => p.id === selectedId) ?? ATLAS_PARADIGMS[0];

  const renderParadigmSchematic = (id: ParadigmId) => {
    if (id === 'static-master') {
      return (
        <svg viewBox="0 0 360 190" className="w-full h-44 select-none">
          <rect width="360" height="190" rx="10" fill="#FAF7F2" />
          {/* Single continuous artist-drawn bent shoulder + torso master */}
          <path
            d="M148,46 Q180,38 212,46 C234,52 246,72 256,100 C260,112 248,124 226,134 L212,124 L232,102 L212,72 L212,158 L148,158 L148,74 L132,126 L116,122 C122,82 132,54 148,46 Z"
            fill="#EDE3D5"
            stroke="#231F20"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Natural hand-drawn fold lines */}
          <path d="M210,74 Q224,84 232,96" fill="none" stroke="#231F20" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M168,128 Q186,133 200,127" fill="none" stroke="#231F20" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="180" cy="40" r="4" fill="#1E7D5C" />
          <text x="180" y="24" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E7D5C">
            {isZh ? '一整条手绘母版闭合路径 · 零拼接接缝' : 'Single Artist-Drawn Master Silhouette · Zero Seams'}
          </text>
          <text x="180" y="177" textAnchor="middle" fontSize="10" fill="#5A5248">
            {isZh ? '仅替换五官 / 发型 / 眼镜 / 配色 / 纹饰' : 'Swap faces, hair, eyewear, palettes & garment motifs'}
          </text>
        </svg>
      );
    }

    if (id === 'parametric-25d') {
      return (
        <svg viewBox="0 0 360 190" className="w-full h-44 select-none">
          <rect width="360" height="190" rx="10" fill="#FAF7F2" />
          {/* Separate torso + sleeve + vest layers with Z markers */}
          <path d="M150,56 L210,56 L206,154 L154,154 Z" fill="#2E4C3E" stroke="#231F20" strokeWidth="1.7" />
          <path d="M150,56 L138,66 L140,154 L172,154 L172,62 Z" fill="#8B6343" stroke="#231F20" strokeWidth="1.6" />
          <path d="M210,56 L222,66 L220,154 L188,154 L188,62 Z" fill="#8B6343" stroke="#231F20" strokeWidth="1.6" />
          {/* Procedural tube sleeve */}
          <path
            d="M216,66 L252,102 L222,128"
            fill="none"
            stroke="#C84B31"
            strokeWidth="16"
            strokeOpacity="0.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M216,66 L252,102 L222,128"
            fill="none"
            stroke="#C84B31"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="216" cy="66" r="4" fill="#C84B31" />
          <circle cx="252" cy="102" r="4" fill="#C84B31" />
          <circle cx="222" cy="128" r="4" fill="#C84B31" />
          <text x="180" y="26" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#231F20">
            {isZh ? '多片 Z-Plane 叠层 + 算法袖管实时解算' : 'Layered Z-Slices + Procedural Sleeve Solver'}
          </text>
          <text x="180" y="177" textAnchor="middle" fontSize="10" fill="#5A5248">
            {isZh ? '依赖肩袖融合与叠穿不变量防止纸娃娃断层' : 'Relies on fusion & Z-plane invariants to avoid seams'}
          </text>
        </svg>
      );
    }

    // Skeletal mesh & IK engine
    return (
      <svg viewBox="0 0 360 190" className="w-full h-44 select-none">
        <rect width="360" height="190" rx="10" fill="#FAF7F2" />
        {/* Deforming triangulated mesh sleeve */}
        <path
          d="M150,52 L212,52 L256,88 L234,136 L210,126 L224,94 L206,74 L206,154 L150,154 Z"
          fill="#DDE7E3"
          stroke="#1E7D5C"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Triangulation wireframe lines */}
        <g stroke="#1E7D5C" strokeWidth="0.9" strokeOpacity="0.65">
          <line x1="150" y1="52" x2="206" y2="104" />
          <line x1="212" y1="52" x2="150" y2="104" />
          <line x1="212" y1="52" x2="224" y2="94" />
          <line x1="212" y1="52" x2="256" y2="88" />
          <line x1="206" y1="74" x2="256" y2="88" />
          <line x1="224" y1="94" x2="256" y2="88" />
          <line x1="224" y1="94" x2="234" y2="136" />
          <line x1="210" y1="126" x2="256" y2="88" />
        </g>
        {/* IK Bone chain */}
        <line x1="180" y1="146" x2="180" y2="62" stroke="#C84B31" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="180" y1="62" x2="212" y2="62" stroke="#C84B31" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="212" y1="62" x2="242" y2="90" stroke="#C84B31" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="242" y1="90" x2="222" y2="128" stroke="#C84B31" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="180" cy="62" r="4" fill="#C84B31" />
        <circle cx="212" cy="62" r="4" fill="#C84B31" />
        <circle cx="242" cy="90" r="4" fill="#C84B31" />
        <circle cx="222" cy="128" r="4" fill="#C84B31" />
        <text x="180" y="26" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E7D5C">
          {isZh ? '三角形网格蒙皮 + 骨骼权重 + IK 实时驱动' : 'Triangulated Skin Mesh + Bone Weights + IK'}
        </text>
        <text x="180" y="177" textAnchor="middle" fontSize="10" fill="#5A5248">
          {isZh ? '面向舞蹈动画与虚拟模特试衣（独立运行时引擎）' : 'Built for dance animation & virtual try-on runtimes'}
        </text>
      </svg>
    );
  };

  return (
    <section className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6 space-y-5">
      <div className="pb-4 border-b border-[var(--paper-rule)]">
        <p className="text-xs font-medium text-[var(--accent-vermilion)]">
          {isZh ? '第四步 · 行业三大路线与产品入口边界' : 'Part 4 · 3 Industry Architectures & Product Boundary'}
        </p>
        <h3 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
          {isZh
            ? '静态矢量角色 vs 灵活骨骼舞蹈 / 模特换衣：为什么必须分入口？'
            : 'Static Vector Characters vs Skeletal Dance & Try-On: Why Separate Entries'}
        </h3>
      </div>

      {/* 3-Paradigm Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {ATLAS_PARADIGMS.map((p) => {
          const isSelected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                  : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
              }`}
            >
              <div
                className={`text-[11px] font-medium ${
                  isSelected ? 'text-[#F3B7A8]' : 'text-[var(--accent-vermilion)]'
                }`}
              >
                {isZh ? p.badge.zh : p.badge.en}
              </div>
              <div className="text-sm font-semibold mt-1">{isZh ? p.title.zh : p.title.en}</div>
              <div
                className={`text-[11px] mt-1 truncate ${
                  isSelected ? 'text-white/75' : 'text-[var(--ink-muted)]'
                }`}
              >
                {p.representatives}
              </div>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Detail Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Schematic + Quantified Tradeoff Metrics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3">
            {renderParadigmSchematic(active.id)}
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 space-y-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {isZh ? '工程权衡指标' : 'Engineering Trade-Offs'}
            </div>
            {(
              [
                { key: 'visualCraft', zh: '美术插画完成度', en: 'Illustration Craft' },
                { key: 'poseFreedom', zh: '任意动作自由度', en: 'Pose Freedom' },
                { key: 'maintenanceEase', zh: '多画风扩展与维护性', en: 'Scale & Maintenance' },
              ] as const
            ).map((metric) => {
              const val = active.metrics[metric.key];
              return (
                <div key={metric.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-secondary)]">
                      {isZh ? metric.zh : metric.en}
                    </span>
                    <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                      {val} / 100
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--paper-rule)]/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-vermilion)] transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Structured Explanation + Product Boundary */}
        <div className="lg:col-span-7 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 sm:p-5 space-y-4">
          <div>
            <div className="text-xs font-medium text-[var(--ink-muted)]">
              {isZh ? '代表方案' : 'Industry Examples'} · {active.representatives}
            </div>
            <h4 className="text-base font-semibold text-[var(--ink-primary)] mt-1">
              {isZh ? active.title.zh : active.title.en}
            </h4>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mt-2">
              {isZh ? active.coreMechanism.zh : active.coreMechanism.en}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E7D5C]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isZh ? '核心优势' : 'Strengths'}
              </div>
              <ul className="space-y-1.5">
                {active.strengths.map((s, i) => (
                  <li key={i} className="text-xs text-[var(--ink-primary)] leading-relaxed">
                    · {isZh ? s.zh : s.en}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-vermilion)]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {isZh ? '能力边界' : 'Boundaries'}
              </div>
              <ul className="space-y-1.5">
                {active.limits.map((l, i) => (
                  <li key={i} className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    · {isZh ? l.zh : l.en}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--ink-primary)]/20 bg-[var(--paper-surface)] p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--accent-vermilion)] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold text-[var(--ink-primary)]">
                {isZh ? '对应产品归属：' : 'Product Placement: '}
              </span>
              <span className="text-[var(--ink-primary)]">
                {isZh ? active.productEntry.zh : active.productEntry.en}
              </span>
              <span className="text-[var(--ink-secondary)]"> — {isZh ? active.verdict.zh : active.verdict.en}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Dual-Entry Architecture Map */}
      <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)] mb-3">
          <Split className="w-4 h-4 text-[var(--accent-vermilion)]" />
          {isZh ? '共识沉淀：双入口解耦产品路线图（均已落地）' : 'Architectural Consensus: Decoupled Dual-Entry Architecture'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--ink-primary)]/30 bg-[var(--paper-surface)] p-4">
            <div className="text-xs font-mono text-[var(--accent-vermilion)]">ENTRY 01 · STATIC STUDIO</div>
            <div className="text-sm font-semibold text-[var(--ink-primary)] mt-1">
              {isZh ? '静态矢量角色系统（招牌母版 + 风格包）' : 'Static Vector Character System'}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mt-1.5">
              {isZh
                ? '1 个核心编译器 + N 个独立风格包。每个画风由设计师钦定 3–4 个最具代表性的姿势与成品组件素材库，追求零纸娃娃瑕疵与极致插画审美。'
                : '1 core compiler + N independent style packs. Each style owns 3–4 designer-curated signature poses and finished components with zero paper-doll artifacts.'}
            </p>
          </div>
          <div className="rounded-xl border border-[#1E7D5C]/40 bg-[var(--paper-surface)] p-4">
            <div className="text-xs font-mono text-[#1E7D5C]">ENTRY 02 · ACTIVE TRY-ON ENGINE</div>
            <div className="text-sm font-semibold text-[var(--ink-primary)] mt-1">
              {isZh ? '独立菜单「时装试衣」：锚点裁片积木 + 局部柔体 FFD' : 'Dedicated Entry “Fitting Room”: Pattern Blocks + Soft FFD'}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mt-1.5">
              {isZh
                ? '不复用静态成品服装图，而是拆为「躯干硬挺片 / IK 动态袖管 / 自适应下摆 / 刚性五金」4 类参数化纸样，仅只读借用原版时装插画模特脸手鞋，实现 1 配方驱动 10 姿势与袖型混搭。'
                : 'Decoupled from static garment sheets: splits couture into 4 parametric pattern blocks stitched live on Editorial models across 10 poses and mix-and-match sleeves.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
