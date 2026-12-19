import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  ATLAS_CONCEPT_EDGES,
  ATLAS_CONCEPT_NODES,
  COMPAT_GARMENTS,
  COMPAT_MATRIX,
  COMPAT_POSES,
  type CompatGarmentId,
  type CompatPoseId,
  type ConceptNodeId,
} from '../../data/vectorCoreAtlas';
import type { Locale } from '../../types/i18n';

interface AtlasConceptAndCompatProps {
  locale: Locale;
}

export const AtlasConceptAndCompat: React.FC<AtlasConceptAndCompatProps> = ({ locale }) => {
  const isZh = locale === 'zh';
  const [selectedNodeId, setSelectedNodeId] = useState<ConceptNodeId>('styles');
  const [selectedGarment, setSelectedGarment] = useState<CompatGarmentId>('short-sleeve-vest');
  const [selectedPose, setSelectedPose] = useState<CompatPoseId>('handOnHip');

  const activeNode =
    ATLAS_CONCEPT_NODES.find((n) => n.id === selectedNodeId) ?? ATLAS_CONCEPT_NODES[0];
  const nodeMap = new Map(ATLAS_CONCEPT_NODES.map((n) => [n.id, n]));
  const compatResult = COMPAT_MATRIX[selectedGarment][selectedPose];

  const renderCompatSchematic = () => {
    const isHandHip = selectedPose === 'handOnHip';
    const isHairTouch = selectedPose === 'hairTouch';
    const isStride = selectedPose === 'stride';

    const rArmPath = isHandHip
      ? 'M186,92 L222,126 L190,148'
      : isHairTouch
        ? 'M186,92 L220,76 L188,46'
        : isStride
          ? 'M186,92 L202,130 L212,162'
          : 'M186,92 L198,132 L202,172';

    const leftLegX = isStride ? (selectedGarment === 'long-skirt' ? 142 : 126) : 148;
    const rightLegX = isStride ? (selectedGarment === 'long-skirt' ? 178 : 196) : 172;

    return (
      <svg viewBox="0 0 320 245" className="w-full h-56 select-none">
        {/* Subtle studio baseline */}
        <line x1="60" y1="226" x2="260" y2="226" stroke="#DDD5C8" strokeWidth="1.2" />

        {/* Legs */}
        <path
          d={`M150,154 L${leftLegX},222 M170,154 L${rightLegX},222`}
          fill="none"
          stroke="#B9AEA0"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Long Skirt overlay when selected */}
        {selectedGarment === 'long-skirt' && (
          <g>
            <path
              d="M142,148 L178,148 L192,216 L128,216 Z"
              fill="#2B3A4A"
              fillOpacity="0.88"
              stroke="#231F20"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {isStride && (
              <>
                <line x1="126" y1="220" x2="142" y2="220" stroke="#C84B31" strokeWidth="2" strokeDasharray="3 2" />
                <line x1="178" y1="220" x2="196" y2="220" stroke="#C84B31" strokeWidth="2" strokeDasharray="3 2" />
                <text x="160" y="239" textAnchor="middle" fontSize="10" fontWeight="600" fill="#C84B31">
                  {isZh ? '步幅已由规则约束至裙摆安全宽度内' : 'Stride clamped safely inside skirt hem'}
                </text>
              </>
            )}
          </g>
        )}

        {/* Base Torso */}
        <path
          d="M138,88 L182,88 L178,154 L142,154 Z"
          fill={selectedGarment === 'short-sleeve-vest' ? '#2E4C3E' : '#E8DFD1'}
          stroke="#231F20"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Left relaxed arm */}
        <path d="M136,92 L124,132 L122,172" fill="none" stroke="#D7C8B6" strokeWidth="9" strokeLinecap="round" />

        {/* Short sleeve + Vest */}
        {selectedGarment === 'short-sleeve-vest' && (
          <g>
            {/* Short sleeves in Layer 41 (under vest) */}
            <path d="M136,92 L127,120" fill="none" stroke="#2E4C3E" strokeWidth="14" strokeLinecap="round" />
            <path
              d={
                isHairTouch
                  ? 'M184,92 L204,82'
                  : isHandHip
                    ? 'M184,92 L203,110'
                    : 'M184,92 L193,120'
              }
              fill="none"
              stroke="#2E4C3E"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Vest panels in Layer 42 (cleanly over short sleeves) */}
            <path d="M144,88 L134,96 L136,162 L156,162 L156,94 Z" fill="#8B6343" stroke="#231F20" strokeWidth="1.5" />
            <path d="M176,88 L186,96 L184,162 L164,162 L164,94 Z" fill="#8B6343" stroke="#231F20" strokeWidth="1.5" />
          </g>
        )}

        {/* Right arm (bare or sleeved coat) */}
        <path
          d={rArmPath}
          fill="none"
          stroke={selectedGarment === 'long-sleeve-coat' ? '#495867' : '#F2D6BE'}
          strokeWidth={selectedGarment === 'long-sleeve-coat' ? '15' : '9'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {selectedGarment === 'long-sleeve-coat' && (
          <path
            d="M136,88 L184,88 L188,170 L166,170 L166,98 L154,98 L154,170 L132,170 Z"
            fill="#495867"
            fillOpacity="0.92"
            stroke="#231F20"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}

        {/* Joint indicators for soft garments */}
        {(selectedGarment === 'long-sleeve-coat' || selectedGarment === 'short-sleeve-vest') && (
          <g>
            <circle cx="186" cy="92" r="4" fill="#C84B31" />
            <circle
              cx={isHandHip ? 222 : isHairTouch ? 220 : isStride ? 202 : 198}
              cy={isHandHip ? 126 : isHairTouch ? 76 : isStride ? 130 : 132}
              r="4"
              fill="#C84B31"
            />
            {selectedGarment === 'long-sleeve-coat' && (
              <circle
                cx={isHandHip ? 190 : isHairTouch ? 188 : isStride ? 212 : 202}
                cy={isHandHip ? 148 : isHairTouch ? 46 : isStride ? 162 : 172}
                r="4"
                fill="#C84B31"
              />
            )}
          </g>
        )}

        {/* Head */}
        <ellipse cx="160" cy="52" rx="22" ry="25" fill="#F5DFC9" stroke="#231F20" strokeWidth="1.5" />

        {/* Rigid Eyewear anchor */}
        {selectedGarment === 'rigid-eyewear' && (
          <g>
            <rect x="142" y="45" width="15" height="11" rx="3" fill="#FFF" fillOpacity="0.65" stroke="#1E7D5C" strokeWidth="2.1" />
            <rect x="163" y="45" width="15" height="11" rx="3" fill="#FFF" fillOpacity="0.65" stroke="#1E7D5C" strokeWidth="2.1" />
            <line x1="157" y1="50" x2="163" y2="50" stroke="#1E7D5C" strokeWidth="2.1" />
            <circle cx="160" cy="50" r="3.6" fill="#1E7D5C" />
            <circle cx="160" cy="50" r="10" fill="none" stroke="#1E7D5C" strokeDasharray="3 2" strokeWidth="1.2" />
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      {/* SECTION 2: Interactive 7-Node Concept Map */}
      <section className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6">
        <div className="pb-4 border-b border-[var(--paper-rule)]">
          <p className="text-xs font-medium text-[var(--accent-vermilion)]">
            {isZh ? '第二步 · 概念关系图谱（点击任意节点）' : 'Part 2 · Interactive Concept Graph'}
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
            {isZh
              ? '理清 7 个核心概念：常见直觉误区 vs 真实工程原理'
              : '7 Core Concepts: Common Misconceptions vs Engineering Reality'}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-start">
          {/* Interactive Node-Link SVG Graph */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3 sm:p-4 overflow-x-auto">
            <svg viewBox="0 0 845 330" className="w-full min-w-[540px] h-auto select-none">
              <defs>
                <marker id="atlas-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#8C8277" />
                </marker>
                <marker id="atlas-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#C84B31" />
                </marker>
              </defs>

              {/* Edges */}
              {ATLAS_CONCEPT_EDGES.map((edge) => {
                const fromNode = nodeMap.get(edge.from);
                const toNode = nodeMap.get(edge.to);
                if (!fromNode || !toNode) return null;
                const isConnected = edge.from === selectedNodeId || edge.to === selectedNodeId;
                const mx = (fromNode.x + toNode.x) / 2;
                const my = (fromNode.y + toNode.y) / 2;
                return (
                  <g key={`${edge.from}-${edge.to}`}>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={isConnected ? '#C84B31' : '#CFC6B8'}
                      strokeWidth={isConnected ? 2.2 : 1.3}
                      strokeDasharray={isConnected ? 'none' : '4 3'}
                      markerEnd={isConnected ? 'url(#atlas-arrow-active)' : 'url(#atlas-arrow)'}
                    />
                    <rect
                      x={mx - 34}
                      y={my - 9}
                      width="68"
                      height="17"
                      rx="4"
                      fill="#FAF7F2"
                      stroke={isConnected ? '#C84B31' : '#E5DDD0'}
                      strokeWidth="0.9"
                    />
                    <text
                      x={mx}
                      y={my + 3}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={isConnected ? '600' : '500'}
                      fill={isConnected ? '#C84B31' : '#7C7267'}
                    >
                      {isZh ? edge.label.zh : edge.label.en}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {ATLAS_CONCEPT_NODES.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isNeighbor = activeNode.relatedIds.includes(node.id);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="-74"
                      y="-28"
                      width="148"
                      height="56"
                      rx="11"
                      fill={isSelected ? '#231F20' : '#FFFFFF'}
                      stroke={isSelected ? '#231F20' : isNeighbor ? '#C84B31' : '#D9D0C2'}
                      strokeWidth={isSelected || isNeighbor ? 2 : 1.3}
                    />
                    <text
                      x="0"
                      y="-4"
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="700"
                      fill={isSelected ? '#FFFFFF' : '#231F20'}
                    >
                      {isZh ? node.label.zh : node.label.en}
                    </text>
                    <text
                      x="0"
                      y="15"
                      textAnchor="middle"
                      fontSize="10"
                      fill={isSelected ? '#E5DDD0' : isNeighbor ? '#C84B31' : '#7C7267'}
                    >
                      {isZh ? node.roleTag.zh : node.roleTag.en}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Node Detail Card */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--paper-rule)]">
              <div>
                <div className="text-xs font-medium text-[var(--accent-vermilion)]">
                  {isZh ? activeNode.roleTag.zh : activeNode.roleTag.en}
                </div>
                <h4 className="text-base font-semibold text-[var(--ink-primary)] mt-0.5">
                  {isZh ? activeNode.label.zh : activeNode.label.en}
                </h4>
              </div>
              <GitBranch className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
            </div>

            <div className="space-y-3">
              <div className="rounded-lg bg-[var(--paper-surface)] border border-[var(--paper-rule)] p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-vermilion)] shrink-0" />
                  <span>{isZh ? '常见直觉偏差' : 'Common Misconception'}</span>
                </div>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mt-1.5">
                  {isZh ? activeNode.commonMisconception.zh : activeNode.commonMisconception.en}
                </p>
              </div>

              <div className="rounded-lg bg-[var(--paper-surface)] border border-[var(--ink-primary)]/25 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1E7D5C] shrink-0" />
                  <span>{isZh ? '真实工程原理' : 'Engineering Reality'}</span>
                </div>
                <p className="text-xs text-[var(--ink-primary)] leading-relaxed mt-1.5">
                  {isZh ? activeNode.engineeringReality.zh : activeNode.engineeringReality.en}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-[var(--ink-muted)]">{isZh ? '对应项目目录' : 'Project Path'}</span>
                <code className="font-mono text-[var(--ink-primary)]">{activeNode.codeMapping}</code>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--paper-rule)]">
              <div className="text-[11px] text-[var(--ink-muted)] mb-2">
                {isZh ? '跳转到关联概念：' : 'Jump to connected nodes:'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeNode.relatedIds.map((rid) => {
                  const target = nodeMap.get(rid);
                  if (!target) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => setSelectedNodeId(rid)}
                      className="px-2.5 py-1 text-xs rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] transition-colors cursor-pointer"
                    >
                      {isZh ? target.label.zh : target.label.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Garment x Pose Compatibility Explorer */}
      <section className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6">
        <div className="pb-4 border-b border-[var(--paper-rule)]">
          <p className="text-xs font-medium text-[var(--accent-vermilion)]">
            {isZh ? '第三步 · 服装 × 姿势兼容性沙盘' : 'Part 3 · Garment × Pose Compatibility Sandbox'}
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
            {isZh
              ? '一件画好的衣服素材，到底能不能直接套进任意姿势里？'
              : 'Can One Static Garment Asset Fit Every Pose? Test It Live'}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-start">
          {/* Left: Selectors + Live Schematic */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mb-2">
                  {isZh ? '1. 选择素材类型' : '1. Pick Asset Type'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COMPAT_GARMENTS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGarment(g.id)}
                      className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                        selectedGarment === g.id
                          ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                          : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{isZh ? g.label.zh : g.label.en}</div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          selectedGarment === g.id ? 'text-white/75' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {isZh ? g.sublabel.zh : g.sublabel.en}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mb-2">
                  {isZh ? '2. 选择目标姿势' : '2. Pick Target Pose'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COMPAT_POSES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPose(p.id)}
                      className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                        selectedPose === p.id
                          ? 'bg-[var(--accent-vermilion)] text-white border-[var(--accent-vermilion)]'
                          : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--accent-vermilion)]'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{isZh ? p.label.zh : p.label.en}</div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          selectedPose === p.id ? 'text-white/80' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {isZh ? p.sublabel.zh : p.sublabel.en}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3">
              {renderCompatSchematic()}
            </div>
          </div>

          {/* Right: Verdict Panel */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 sm:p-5 space-y-4">
            <div className="flex items-start gap-2.5 pb-3 border-b border-[var(--paper-rule)]">
              {compatResult.canReuseSingleStaticSvg ? (
                <CheckCircle2 className="w-5 h-5 text-[#1E7D5C] shrink-0 mt-0.5" />
              ) : (
                <Layers className="w-5 h-5 text-[var(--accent-vermilion)] shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  {isZh ? '兼容性判定结论' : 'Compatibility Verdict'}
                </div>
                <h4 className="text-base font-semibold text-[var(--ink-primary)] mt-0.5">
                  {isZh ? compatResult.verdictLabel.zh : compatResult.verdictLabel.en}
                </h4>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3">
                <div className="text-[10px] text-[var(--ink-muted)]">
                  {isZh ? '单张静态图直接复用' : 'Reuse 1 Static SVG'}
                </div>
                <div
                  className={`text-sm font-semibold mt-1 ${
                    compatResult.canReuseSingleStaticSvg ? 'text-[#1E7D5C]' : 'text-[var(--accent-vermilion)]'
                  }`}
                >
                  {compatResult.canReuseSingleStaticSvg
                    ? isZh
                      ? '可以（零形变）'
                      : 'Yes (Rigid)'
                    : isZh
                      ? '不可直接硬套'
                      : 'No (Must Adapt)'}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-3">
                <div className="text-[10px] text-[var(--ink-muted)]">
                  {isZh ? '处理机制' : 'Mechanism'}
                </div>
                <div className="text-sm font-semibold text-[var(--ink-primary)] mt-1">
                  {compatResult.verdictKind === 'direct-anchor'
                    ? isZh
                      ? '单锚点矩阵联动'
                      : 'Anchor Transform'
                    : compatResult.verdictKind === 'z-plane-rule'
                      ? isZh
                        ? 'Z-Plane 层级锁定'
                        : 'Z-Plane Invariant'
                      : compatResult.verdictKind === 'stride-clamp'
                        ? isZh
                          ? 'JSON 步幅约束'
                          : 'Stride Constraint'
                        : isZh
                          ? '姿势母版 / 关节解算'
                          : 'Master / Solver'}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[var(--accent-vermilion)]" />
                  {isZh ? '锚点与几何行为' : 'Anchor & Geometry Behavior'}
                </div>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                  {isZh ? compatResult.anchorSummary.zh : compatResult.anchorSummary.en}
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  {isZh ? '底层原因解析' : 'Why It Works This Way'}
                </div>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                  {isZh ? compatResult.ruleExplanation.zh : compatResult.ruleExplanation.en}
                </p>
              </div>

              <div className="rounded-lg bg-[var(--paper-surface)] border border-[var(--paper-rule)] p-3">
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                  {isZh ? '对设计师与架构的启示' : 'Design & Engineering Takeaway'}
                </div>
                <p className="text-xs text-[var(--ink-primary)] mt-1 leading-relaxed">
                  {isZh ? compatResult.designerAction.zh : compatResult.designerAction.en}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
