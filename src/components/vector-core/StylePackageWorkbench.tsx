import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FolderTree,
  Package,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  renderStylePackage,
  validateStylePackage,
  type StylePackage,
} from '../../packages/vector-style-core';
import { BUILTIN_STYLE_PACKAGES } from '../../packages/style-packages';
import type { Locale } from '../../types/i18n';
import { triggerFileDownload } from '../../utils/svgExport';

interface StylePackageWorkbenchProps {
  locale: Locale;
}

type InspectorSubTab = 'assembler' | 'files' | 'validator';
type VirtualFileId = 'manifest.json' | 'style.json' | 'metadata.json' | 'rules.json' | 'assets/';

export const StylePackageWorkbench: React.FC<StylePackageWorkbenchProps> = ({ locale }) => {
  const isZh = locale === 'zh';
  const [selectedPkgId, setSelectedPkgId] = useState(BUILTIN_STYLE_PACKAGES[0].manifest.id);
  const [seed, setSeed] = useState('studio-v1-01');
  const [paletteId, setPaletteId] = useState<string | undefined>(
    BUILTIN_STYLE_PACKAGES[0].style.palettes[0]?.id
  );
  const [slotOverrides, setSlotOverrides] = useState<Record<string, string>>({});
  const [strokeWidth, setStrokeWidth] = useState<number>(BUILTIN_STYLE_PACKAGES[0].style.strokeWidth);
  const [disabledLayerIds, setDisabledLayerIds] = useState<string[]>([]);
  const [subTab, setSubTab] = useState<InspectorSubTab>('assembler');
  const [activeFile, setActiveFile] = useState<VirtualFileId>('manifest.json');
  const [injectFaults, setInjectFaults] = useState(false);

  const basePkg = useMemo(
    () => BUILTIN_STYLE_PACKAGES.find((p) => p.manifest.id === selectedPkgId) ?? BUILTIN_STYLE_PACKAGES[0],
    [selectedPkgId]
  );

  // Optional faulty clone to let user verify Schema v1 validator live
  const inspectedPkg: StylePackage = useMemo(() => {
    if (!injectFaults) return basePkg;
    const firstAssetKey = Object.keys(basePkg.assets)[0];
    return {
      ...basePkg,
      manifest: {
        ...basePkg.manifest,
        id: 'Invalid_ID_Space',
      },
      style: {
        ...basePkg.style,
        canvas: {
          ...basePkg.style.canvas,
          viewBox: 'bad-viewbox',
        },
      },
      assets: {
        ...basePkg.assets,
        [firstAssetKey]: `<script>alert('unsafe')</script>${basePkg.assets[firstAssetKey]}`,
      },
      metadata: [
        ...basePkg.metadata,
        {
          id: 'broken-ref-test',
          slot: basePkg.style.slots[0].id,
          label: { zh: '缺失素材引用测试项', en: 'Missing Asset Ref Test' },
          anchor: { x: 0, y: 0 },
          slices: [{ layerId: basePkg.style.layers[0].id, assetKey: 'non-existent-svg-key' }],
        },
      ],
    };
  }, [basePkg, injectFaults]);

  const validationReport = useMemo(() => validateStylePackage(inspectedPkg), [inspectedPkg]);

  const compiled = useMemo(
    () =>
      renderStylePackage(basePkg, {
        seed,
        paletteId,
        slotOverrides,
        strokeWidthOverride: strokeWidth,
        disabledLayerIds,
        idScope: `wb-${basePkg.manifest.id}`,
      }),
    [basePkg, seed, paletteId, slotOverrides, strokeWidth, disabledLayerIds]
  );

  const handleSelectPackage = (pkgId: string) => {
    const next = BUILTIN_STYLE_PACKAGES.find((p) => p.manifest.id === pkgId);
    if (!next) return;
    setSelectedPkgId(pkgId);
    setPaletteId(next.style.palettes[0]?.id);
    setSlotOverrides({});
    setStrokeWidth(next.style.strokeWidth);
    setDisabledLayerIds([]);
    setInjectFaults(false);
  };

  const handleRandomizeSeed = () => {
    const nextSeed = `${basePkg.manifest.id.slice(0, 6)}-${Math.random().toString(36).slice(2, 7)}`;
    setSeed(nextSeed);
    setSlotOverrides({});
    setPaletteId(undefined);
  };

  const toggleLayerVisibility = (layerId: string) => {
    setDisabledLayerIds((prev) =>
      prev.includes(layerId) ? prev.filter((id) => id !== layerId) : [...prev, layerId]
    );
  };

  const handleExportSvg = () => {
    triggerFileDownload(compiled.svg, `${basePkg.manifest.id}-${seed}.svg`, 'image/svg+xml');
  };

  const handleExportPackageJson = () => {
    triggerFileDownload(
      JSON.stringify(basePkg, null, 2),
      `${basePkg.manifest.id}-style-package-v1.json`,
      'application/json'
    );
  };

  const renderVirtualFileContent = () => {
    switch (activeFile) {
      case 'manifest.json':
        return JSON.stringify(basePkg.manifest, null, 2);
      case 'style.json':
        return JSON.stringify(basePkg.style, null, 2);
      case 'metadata.json':
        return JSON.stringify(basePkg.metadata, null, 2);
      case 'rules.json':
        return JSON.stringify(basePkg.rules, null, 2);
      case 'assets/':
        return Object.entries(basePkg.assets)
          .slice(0, 4)
          .map(([k, v]) => `<!-- assets/${k}.svg -->\n${v.trim()}`)
          .join('\n\n') +
          `\n\n<!-- ... ${Object.keys(basePkg.assets).length} SVG fragments total -->`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + 3-Party Responsibility Strip */}
      <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-4 border-b border-[var(--paper-rule)]">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[var(--accent-vermilion)]">
              {isZh
                ? 'Style Package Schema v1.0 · 通用数据驱动矢量核心引擎'
                : 'Style Package Schema v1.0 · Universal Data-Driven Vector Core'}
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              {isZh
                ? '同一套核心引擎，零代码编译不同领域风格包'
                : 'One Universal Core Engine, Zero-Code Style Packages Across Domains'}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
              {isZh
                ? '下方两套跨领域风格包（新中式肖像 vs 包豪斯徽章）完全由纯 JSON 规范 + 原始 SVG 片段构成，由同一个无 React 核心引擎统一校验、求解 rules.json 约束并按 Z-Plane 装配输出。规范文档已同步沉淀至 docs/01-architecture/VECTOR_STYLE_PACKAGE_SPEC_V1.md。'
                : 'Both packages below (Neo-Chinese Portrait vs Bauhaus Emblem) are 100% serializable Schema v1.0 data compiled by the exact same React-free core engine with zero style-specific engine code.'}
            </p>
          </div>

          {/* Package Switcher */}
          <div className="flex flex-wrap gap-2 shrink-0">
            {BUILTIN_STYLE_PACKAGES.map((pkg) => {
              const active = pkg.manifest.id === selectedPkgId;
              return (
                <button
                  key={pkg.manifest.id}
                  type="button"
                  onClick={() => handleSelectPackage(pkg.manifest.id)}
                  className={`text-left px-3.5 py-2 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                      : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Package className="w-3.5 h-3.5" />
                    <span>{isZh ? pkg.manifest.name.zh : pkg.manifest.name.en}</span>
                  </div>
                  <div
                    className={`text-[10px] font-mono mt-0.5 ${
                      active ? 'text-white/75' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {pkg.manifest.id} · {pkg.manifest.domain} · v{pkg.manifest.version}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Party Separation of Concerns Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5">
            <div className="text-[11px] font-mono text-[var(--accent-vermilion)]">01 · CORE ENGINE</div>
            <div className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              {isZh ? '引擎开发者（vector-style-core）' : 'Engine Developer'}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {isZh
                ? '只管 Schema 校验、Seed 随机、规则求解、锚点计算、Z-Plane 装配与安全清洗，零画风硬编码。'
                : 'Owns Schema validation, seeded PRNG, rules solver, anchors, Z-plane sorting & sanitization.'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5">
            <div className="text-[11px] font-mono text-[var(--accent-vermilion)]">02 · STYLE PACKAGE</div>
            <div className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              {isZh ? '风格设计师（style.json + rules.json）' : 'Style Designer'}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {isZh
                ? '定义画布 viewBox、图层前后顺序、色板令牌、组件变体切片与组合互斥约束，不写一行代码。'
                : 'Defines canvas, Z-plane stack, color tokens, multi-slice variants & compatibility rules.'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5">
            <div className="text-[11px] font-mono text-[var(--accent-vermilion)]">03 · SVG ASSETS</div>
            <div className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              {isZh ? '素材提供方（assets/ + metadata.json）' : 'Asset Provider'}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {isZh
                ? '提供带唯一 ID、分类、锚点与授权协议的纯净 SVG 片段，按标准目录打包即插即用。'
                : 'Supplies raw SVG fragments with unique IDs, bounds, anchor points & licensing metadata.'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE (5 cols): Live Compiled Output + Seed + Z-Plane Layer Controls + Rules Log */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-4 sm:p-5 space-y-4">
            {/* Live SVG Canvas */}
            <div className="studio-dot-canvas rounded-xl border border-[var(--paper-rule)] p-4 flex items-center justify-center">
              <div
                className="w-full max-w-[290px] aspect-[320/360] rounded-lg overflow-hidden shadow-xs"
                dangerouslySetInnerHTML={{ __html: compiled.svg }}
              />
            </div>

            {/* Deterministic Seed Controls */}
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-2.5 py-1.5">
                <span className="text-[11px] font-mono text-[var(--ink-muted)] mr-2">SEED</span>
                <input
                  type="text"
                  value={seed}
                  onChange={(e) => {
                    setSeed(e.target.value);
                    setSlotOverrides({});
                  }}
                  className="w-full bg-transparent text-xs font-mono text-[var(--ink-primary)] focus:outline-none"
                  aria-label="Deterministic Seed"
                />
              </div>
              <button
                type="button"
                onClick={handleRandomizeSeed}
                className="px-3 py-1.5 rounded-lg bg-[var(--ink-primary)] text-white text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {isZh ? '随机生成' : 'Random'}
              </button>
            </div>

            {/* Export Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportSvg}
                className="px-3 py-2 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                {isZh ? '导出标准 SVG' : 'Export SVG'}
              </button>
              <button
                type="button"
                onClick={handleExportPackageJson}
                className="px-3 py-2 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                {isZh ? '导出风格包 JSON' : 'Export Package JSON'}
              </button>
            </div>

            {/* Triggered rules.json Feedback */}
            <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-primary)]">
                <span>{isZh ? 'rules.json 实时约束日志' : 'Live rules.json Evaluation'}</span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                  {compiled.triggeredRules.length} / {basePkg.rules.length}
                </span>
              </div>
              {compiled.triggeredRules.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  {isZh
                    ? '当前组合无冲突规则触发（可尝试选择「贝雷帽」或「唐装外套」观察规则自动拦截）。'
                    : 'No constraints triggered (try selecting Beret or Tang Coat to watch rules resolve conflicts).'}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {compiled.triggeredRules.map((tr) => (
                    <li
                      key={tr.ruleId}
                      className="rounded-lg bg-[var(--paper-surface)] border border-[var(--accent-vermilion)]/40 px-2.5 py-2 text-xs"
                    >
                      <div className="font-mono text-[10px] text-[var(--accent-vermilion)]">
                        RULE · {tr.ruleId}
                      </div>
                      <div className="text-[var(--ink-primary)] mt-0.5">
                        {isZh ? tr.description.zh : tr.description.en}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                        {isZh ? tr.summary.zh : tr.summary.en}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Interactive Z-Plane Stack Toggles */}
            <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-primary)]">
                <span>{isZh ? 'Z-Plane 图层装配栈（点击显隐）' : 'Z-Plane Layer Stack (Toggle)'}</span>
                {disabledLayerIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDisabledLayerIds([])}
                    className="text-[11px] text-[var(--accent-vermilion)] hover:underline cursor-pointer"
                  >
                    {isZh ? '全部显示' : 'Show All'}
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {compiled.assembledLayers.map((layer) => (
                  <button
                    key={layer.layerId}
                    type="button"
                    onClick={() => toggleLayerVisibility(layer.layerId)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                      layer.disabled
                        ? 'border-dashed border-[var(--paper-rule)] text-[var(--ink-muted)] opacity-55'
                        : layer.sliceCount > 0
                          ? 'bg-[var(--paper-surface)] border-[var(--paper-rule)] text-[var(--ink-primary)]'
                          : 'bg-transparent border-transparent text-[var(--ink-muted)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {layer.disabled ? (
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 shrink-0 text-[var(--accent-vermilion)]" />
                      )}
                      <span className="truncate">{isZh ? layer.label.zh : layer.label.en}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums shrink-0">
                      Z:{layer.zIndex} · {layer.sliceCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT ZONE (7 cols): Dynamic Slot Controls / Virtual Package Files / Schema Validator */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 space-y-5">
          {/* Sub-Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--paper-rule)]">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'assembler', icon: <Sliders className="w-3.5 h-3.5" />, zh: '动态插槽与色板装配', en: 'Dynamic Assembler' },
                  { id: 'files', icon: <FolderTree className="w-3.5 h-3.5" />, zh: 'Style Package 标准文件树', en: 'Package Structure' },
                  { id: 'validator', icon: <ShieldCheck className="w-3.5 h-3.5" />, zh: 'Schema v1 合规校验器', en: 'Schema Validator' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    subTab === t.id
                      ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                      : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {t.icon}
                  <span>{isZh ? t.zh : t.en}</span>
                </button>
              ))}
            </div>

            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
              Schema v{basePkg.manifest.schemaVersion} · {basePkg.manifest.license}
            </span>
          </div>

          {/* SUB-TAB A: Dynamic Slot & Palette Assembler (100% Driven by style.json!) */}
          {subTab === 'assembler' && (
            <div className="space-y-5">
              {/* Curated Palettes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    {isZh ? '设计师预设色板（style.json → palettes）' : 'Designer Palettes (style.json)'}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <span>{isZh ? '描边宽度' : 'Stroke'}</span>
                    <input
                      type="range"
                      min={1}
                      max={3.5}
                      step={0.2}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="w-24 accent-[var(--accent-vermilion)] cursor-pointer"
                    />
                    <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                      {strokeWidth.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {basePkg.style.palettes.map((pal) => {
                    const isSelected = compiled.paletteId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setPaletteId(pal.id)}
                        className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--paper-canvas)] border-[var(--accent-vermilion)]'
                            : 'bg-[var(--paper-canvas)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-1.5">
                          {Object.values(pal.colors)
                            .slice(0, 5)
                            .map((hex, i) => (
                              <span
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                        </div>
                        <div className="text-xs font-medium text-[var(--ink-primary)] truncate">
                          {isZh ? pal.label.zh : pal.label.en}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Slots Driven Purely From Package Metadata */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  {isZh
                    ? '组件插槽（由 style.json 与 metadata.json 动态生成，零硬编码 UI）'
                    : 'Dynamic Slots (Generated Directly from style.json & metadata.json)'}
                </div>
                <div className="space-y-3">
                  {basePkg.style.slots.map((slot) => {
                    const entries = basePkg.metadata.filter((m) => m.slot === slot.id);
                    const activeAssetId = compiled.resolvedSlots[slot.id] ?? 'none';
                    const isHiddenByRule = compiled.hiddenSlots.includes(slot.id);
                    return (
                      <div
                        key={slot.id}
                        className={`rounded-xl border p-3.5 transition-colors ${
                          isHiddenByRule
                            ? 'border-dashed border-[var(--accent-vermilion)]/50 bg-[var(--paper-canvas)] opacity-75'
                            : 'border-[var(--paper-rule)] bg-[var(--paper-canvas)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                            <span>{isZh ? slot.label.zh : slot.label.en}</span>
                            <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                              slot:{slot.id} · anchor({slot.anchor.x},{slot.anchor.y})
                            </span>
                          </div>
                          {isHiddenByRule && (
                            <span className="text-[11px] font-medium text-[var(--accent-vermilion)]">
                              {isZh ? '已由 rules.json 自动隐藏' : 'Hidden by rules.json'}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {slot.allowNone && (
                            <button
                              type="button"
                              onClick={() =>
                                setSlotOverrides((prev) => ({ ...prev, [slot.id]: 'none' }))
                              }
                              className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                                activeAssetId === 'none'
                                  ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                              }`}
                            >
                              {isZh ? '不佩戴 / 无' : 'None'}
                            </button>
                          )}
                          {entries.map((entry) => {
                            const selected = activeAssetId === entry.id;
                            return (
                              <button
                                key={entry.id}
                                type="button"
                                onClick={() =>
                                  setSlotOverrides((prev) => ({ ...prev, [slot.id]: entry.id }))
                                }
                                className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                                    : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                                }`}
                              >
                                {isZh ? entry.label.zh : entry.label.en}
                                {entry.slices.length > 1 && (
                                  <span className="ml-1 font-mono text-[10px] opacity-70">
                                    ×{entry.slices.length}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB B: Canonical Style Package Directory & Raw Files */}
          {subTab === 'files' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'manifest.json',
                    'style.json',
                    'metadata.json',
                    'rules.json',
                    'assets/',
                  ] as const
                ).map((file) => (
                  <button
                    key={file}
                    type="button"
                    onClick={() => setActiveFile(file)}
                    className={`px-3 py-1.5 rounded-lg border font-mono text-xs transition-colors cursor-pointer ${
                      activeFile === file
                        ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                        : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                    }`}
                  >
                    {file}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--paper-rule)] bg-[#1D1B1A] text-[#F1ECE2] p-4 overflow-auto max-h-[460px]">
                <div className="text-[11px] font-mono text-[#A69C8E] pb-2 mb-2 border-b border-white/10">
                  {basePkg.manifest.id}/{activeFile}
                </div>
                <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
                  {renderVirtualFileContent()}
                </pre>
              </div>
            </div>
          )}

          {/* SUB-TAB C: Live Schema v1 Validator Sandbox */}
          {subTab === 'validator' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
                <div className="flex items-center gap-2.5">
                  {validationReport.valid ? (
                    <ShieldCheck className="w-5 h-5 text-[#1E7D5C]" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-[var(--accent-vermilion)]" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">
                      {validationReport.valid
                        ? isZh
                          ? 'Schema v1.0 合规校验通过（0 处阻断错误）'
                          : 'Schema v1.0 Validation Passed (0 Errors)'
                        : isZh
                          ? `检测到 ${validationReport.errorCount} 处阻断错误，已拦截非法风格包`
                          : `Blocked: ${validationReport.errorCount} Schema Errors Detected`}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5 font-mono tabular-nums">
                      {validationReport.stats.layerCount} layers · {validationReport.stats.slotCount} slots ·{' '}
                      {validationReport.stats.assetEntryCount} metadata · {validationReport.stats.svgFragmentCount} SVGs ·{' '}
                      {validationReport.stats.ruleCount} rules
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInjectFaults((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    injectFaults
                      ? 'bg-[#1E7D5C] text-white border-[#1E7D5C]'
                      : 'bg-[var(--paper-surface)] text-[var(--accent-vermilion)] border-[var(--accent-vermilion)]/50 hover:bg-[#FCEEEB]'
                  }`}
                >
                  {injectFaults
                    ? isZh
                      ? '恢复合规风格包'
                      : 'Restore Valid Package'
                    : isZh
                      ? '一键注入违规测试（验证拦截）'
                      : 'Inject Faults (Test Guard)'}
                </button>
              </div>

              {validationReport.issues.length === 0 ? (
                <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7D5C] shrink-0" />
                  <span>
                    {isZh
                      ? '所有 manifest、viewBox、Z-Plane 引用、SVG 素材映射、rules.json 目标及 XSS 安全审计均 100% 合规。'
                      : 'Manifest, viewBox, Z-plane references, SVG mappings, rule targets, and XSS security audit all passed.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {validationReport.issues.map((issue, idx) => (
                    <div
                      key={`${issue.code}-${idx}`}
                      className="rounded-xl border border-[var(--accent-vermilion)]/40 bg-[#FCEEEB]/60 p-3.5 flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 text-[var(--accent-vermilion)] shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <div className="font-mono font-semibold text-[var(--accent-vermilion)]">
                          [{issue.severity.toUpperCase()}] {issue.code} · {issue.path}
                        </div>
                        <div className="text-[var(--ink-primary)] mt-1">
                          {isZh ? issue.message.zh : issue.message.en}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
