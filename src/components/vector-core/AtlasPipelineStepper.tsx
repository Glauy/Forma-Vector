import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import {
  ATLAS_PIPELINE_STAGES,
  Z_PLANE_DEMO_LAYERS,
  type AtlasStageId,
} from '../../data/vectorCoreAtlas';
import type { Locale } from '../../types/i18n';

interface AtlasPipelineStepperProps {
  locale: Locale;
}

type AssetDemoKind = 'hair' | 'coat' | 'eyewear';
type PoseDemoKind = 'atEase' | 'handOnHip' | 'hairTouch';

const STYLE_PACKS = [
  {
    id: 'ink-comic',
    zh: '手绘墨线',
    en: 'Hand-Inked',
    modeZh: '整身招牌母版（零接缝）',
    modeEn: 'Full-Body Curated Masters',
    ratio: '6.8H',
  },
  {
    id: 'editorial-fashion',
    zh: '时装插画',
    en: 'Editorial',
    modeZh: '7.8 头身 · 叠穿版型',
    modeEn: '7.8H · Tailored Layers',
    ratio: '7.8H',
  },
  {
    id: 'anime-cel',
    zh: '二次元',
    en: 'Anime Cel',
    modeZh: '赛璐璐硬边阴影包',
    modeEn: 'Cel-Shaded Style Pack',
    ratio: '6.6H',
  },
  {
    id: 'ligne-claire',
    zh: '经典清线',
    en: 'Ligne Claire',
    modeZh: '等宽墨线几何包',
    modeEn: 'Uniform Contour Pack',
    ratio: '7.2H',
  },
  {
    id: 'flat-modern',
    zh: '扁平几何',
    en: 'Flat Modern',
    modeZh: '无描边色块构成包',
    modeEn: 'Lineless Color-Block Pack',
    ratio: '7.0H',
  },
  {
    id: 'citypop-editorial',
    zh: '都市漫志',
    en: 'City-Pop',
    modeZh: '松弛廓形复古包',
    modeEn: 'Relaxed Retro Pack',
    ratio: '7.4H',
  },
];

export const AtlasPipelineStepper: React.FC<AtlasPipelineStepperProps> = ({ locale }) => {
  const isZh = locale === 'zh';
  const [stageIndex, setStageIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  // Stage 1 interactive state
  const [assetDemo, setAssetDemo] = useState<AssetDemoKind>('coat');
  const [explodeSlices, setExplodeSlices] = useState(true);

  // Stage 2 interactive state
  const [ruleCoat, setRuleCoat] = useState(false);
  const [ruleVestShort, setRuleVestShort] = useState(true);
  const [ruleLongSkirt, setRuleLongSkirt] = useState(true);

  // Stage 3 interactive state
  const [poseDemo, setPoseDemo] = useState<PoseDemoKind>('handOnHip');

  // Stage 4 interactive state (Z-Plane peeler + paper-doll bug toggle)
  const [showWrongOrder, setShowWrongOrder] = useState(false);
  const [visibleLayerCount, setVisibleLayerCount] = useState(Z_PLANE_DEMO_LAYERS.length);

  // Stage 5 interactive state
  const [activePackId, setActivePackId] = useState(STYLE_PACKS[0].id);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % ATLAS_PIPELINE_STAGES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const stage = ATLAS_PIPELINE_STAGES[stageIndex];
  const activePack = STYLE_PACKS.find((p) => p.id === activePackId) ?? STYLE_PACKS[0];

  const handleSelectStage = (idx: number) => {
    setAutoPlay(false);
    setStageIndex(idx);
  };

  const renderStageCanvas = (id: AtlasStageId) => {
    if (id === 'assets') {
      const offset = explodeSlices ? 1 : 0;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'coat', zh: '外套组件（3 切片）', en: 'Coat (3 Slices)' },
                  { id: 'hair', zh: '长发组件（2 切片）', en: 'Long Hair (2 Slices)' },
                  { id: 'eyewear', zh: '眼镜组件（1 刚性片）', en: 'Eyewear (1 Rigid)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAssetDemo(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    assetDemo === item.id
                      ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                      : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? item.zh : item.en}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setExplodeSlices((v) => !v)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)] cursor-pointer transition-colors"
            >
              {explodeSlices
                ? isZh
                  ? '合拢切片预览'
                  : 'Assemble Slices'
                : isZh
                  ? '炸开图层切片'
                  : 'Explode Slices'}
            </button>
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            <svg viewBox="0 0 460 230" className="w-full h-56 select-none">
              <defs>
                <pattern id="atlas-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E5DDD0" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="460" height="230" rx="8" fill="url(#atlas-grid)" />

              {assetDemo === 'coat' && (
                <>
                  {/* Slice 1: Back Panel */}
                  <g
                    transform={`translate(${offset ? -115 : 0}, 0)`}
                    style={{ transition: 'transform 320ms ease' }}
                  >
                    <rect
                      x="186"
                      y="54"
                      width="88"
                      height="112"
                      rx="10"
                      fill="#7A5A43"
                      stroke="#231F20"
                      strokeWidth="1.6"
                      opacity="0.88"
                    />
                    <text x="230" y="186" textAnchor="middle" fontSize="11" fill="#5A5248" fontWeight="600">
                      {isZh ? '切片 1 · 后摆 (Z:32)' : 'Slice 1 · Back (Z:32)'}
                    </text>
                  </g>
                  {/* Slice 2: Front Lapels */}
                  <g style={{ transition: 'transform 320ms ease' }}>
                    <path
                      d="M196,54 L222,54 L222,162 L190,162 Z M238,54 L264,54 L270,162 L238,162 Z"
                      fill="#9C6F4D"
                      stroke="#231F20"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <circle cx="230" cy="54" r="4" fill="#C84B31" />
                    <text x="230" y="38" textAnchor="middle" fontSize="10" fill="#C84B31" fontWeight="600">
                      {isZh ? '颈肩锚点 (neckBase)' : 'Anchor (neckBase)'}
                    </text>
                    <text x="230" y="186" textAnchor="middle" fontSize="11" fill="#231F20" fontWeight="600">
                      {isZh ? '切片 2 · 前片 (Z:42)' : 'Slice 2 · Front (Z:42)'}
                    </text>
                  </g>
                  {/* Slice 3: Front Sleeve */}
                  <g
                    transform={`translate(${offset ? 115 : 0}, 0)`}
                    style={{ transition: 'transform 320ms ease' }}
                  >
                    <path
                      d="M262,58 L286,108 L266,144 L250,136 L264,106 L248,68 Z"
                      fill="#B0815E"
                      stroke="#231F20"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <circle cx="258" cy="64" r="3.5" fill="#C84B31" />
                    <text x="268" y="186" textAnchor="middle" fontSize="11" fill="#5A5248" fontWeight="600">
                      {isZh ? '切片 3 · 前袖 (Z:49)' : 'Slice 3 · Sleeve (Z:49)'}
                    </text>
                  </g>
                </>
              )}

              {assetDemo === 'hair' && (
                <>
                  <g
                    transform={`translate(${offset ? -95 : 0}, 0)`}
                    style={{ transition: 'transform 320ms ease' }}
                  >
                    <path
                      d="M190,62 Q230,28 270,62 L278,162 Q230,174 182,162 Z"
                      fill="#23262E"
                      stroke="#111"
                      strokeWidth="1.5"
                    />
                    <text x="230" y="192" textAnchor="middle" fontSize="11" fill="#5A5248" fontWeight="600">
                      {isZh ? '切片 1 · 后发 (Z:10 垫在躯干后)' : 'Slice 1 · hairBack (Z:10)'}
                    </text>
                  </g>
                  <g>
                    <ellipse cx="230" cy="96" rx="28" ry="34" fill="#F5DFC9" stroke="#231F20" strokeWidth="1.5" />
                    <circle cx="220" cy="94" r="2.2" fill="#231F20" />
                    <circle cx="240" cy="94" r="2.2" fill="#231F20" />
                    <path d="M224,108 Q230,113 236,108" fill="none" stroke="#231F20" strokeWidth="1.5" strokeLinecap="round" />
                    <text x="230" y="150" textAnchor="middle" fontSize="10" fill="#7C7267">
                      {isZh ? '头面基准层 (Z:60)' : 'Head Base (Z:60)'}
                    </text>
                  </g>
                  <g
                    transform={`translate(${offset ? 95 : 0}, 0)`}
                    style={{ transition: 'transform 320ms ease' }}
                  >
                    <path
                      d="M196,86 Q204,48 230,48 Q256,48 264,86 Q246,72 230,78 Q214,72 196,86 Z"
                      fill="#2F333D"
                      stroke="#111"
                      strokeWidth="1.5"
                    />
                    <circle cx="230" cy="54" r="4" fill="#C84B31" />
                    <text x="230" y="192" textAnchor="middle" fontSize="11" fill="#231F20" fontWeight="600">
                      {isZh ? '切片 2 · 前刘海 (Z:76 压在额前)' : 'Slice 2 · hairFront (Z:76)'}
                    </text>
                  </g>
                </>
              )}

              {assetDemo === 'eyewear' && (
                <>
                  <g>
                    <ellipse cx="230" cy="108" rx="34" ry="42" fill="#F5DFC9" stroke="#231F20" strokeWidth="1.5" opacity="0.55" />
                    <line x1="230" y1="54" x2="230" y2="164" stroke="#C84B31" strokeDasharray="3 3" strokeWidth="1" opacity="0.5" />
                    <line x1="176" y1="104" x2="284" y2="104" stroke="#C84B31" strokeDasharray="3 3" strokeWidth="1" opacity="0.5" />
                  </g>
                  <g
                    transform={`translate(0, ${offset ? -24 : 0})`}
                    style={{ transition: 'transform 320ms ease' }}
                  >
                    <rect x="200" y="95" width="24" height="16" rx="5" fill="#FFFFFF" fillOpacity="0.45" stroke="#C84B31" strokeWidth="2.2" />
                    <rect x="236" y="95" width="24" height="16" rx="5" fill="#FFFFFF" fillOpacity="0.45" stroke="#C84B31" strokeWidth="2.2" />
                    <line x1="224" y1="103" x2="236" y2="103" stroke="#C84B31" strokeWidth="2.2" />
                    <circle cx="230" cy="103" r="3.8" fill="#C84B31" />
                  </g>
                  <text x="230" y="190" textAnchor="middle" fontSize="11" fill="#231F20" fontWeight="600">
                    {isZh
                      ? '单锚点刚性组件 · 绑定鼻梁点 (cx, eyeY) · 100% 跨姿势通用'
                      : 'Single-Anchor Rigid Part · Binds (cx, eyeY) · 100% Pose-Universal'}
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>
      );
    }

    if (id === 'config') {
      const rules = [
        {
          active: ruleCoat,
          code: 'hasSleevedOuterwear(coat) => hideInnerSleeves',
          zh: ruleCoat
            ? '触发互斥约束：内搭袖片已自动隐藏，防止双层衣袖在肩头穿模'
            : '未穿有袖外套：内搭袖片正常参与渲染',
          en: ruleCoat
            ? 'Rule active: inner sleeves automatically suppressed under coat'
            : 'No sleeved coat: inner sleeves render normally',
        },
        {
          active: ruleVestShort && !ruleCoat,
          code: 'isShortSleeve && isVest => lockInnerSleeveToZ41',
          zh:
            ruleVestShort && !ruleCoat
              ? '触发叠穿约束：短袖锁定至比甲后层 (Z:41)，杜绝浮在马甲肩带上'
              : ruleCoat
                ? '已由有袖外套规则接管（优先级高于马甲规则）'
                : '未启用短袖+比甲组合',
          en:
            ruleVestShort && !ruleCoat
              ? 'Rule active: short sleeves locked to Z:41 behind sleeveless vest'
              : 'Inactive under current combination',
        },
        {
          active: ruleLongSkirt,
          code: 'isLongSkirt(bottoms) => clampStrideWidth(0.55)',
          zh: ruleLongSkirt
            ? '触发跨部位约束：步态迈腿幅度已收敛至 55%，防止脚踝刺破马面裙摆'
            : '裤装自由度模式：允许完整步幅展开',
          en: ruleLongSkirt
            ? 'Rule active: stride width clamped to 55% to keep calves inside hem'
            : 'Trouser mode: full stride width allowed',
        },
      ];

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRuleCoat((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                ruleCoat
                  ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                  : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)]'
              }`}
            >
              {isZh ? (ruleCoat ? '已穿：长袖风衣' : '点击试穿：长袖风衣') : 'Toggle Sleeved Coat'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRuleVestShort((v) => !v);
                if (!ruleVestShort) setRuleCoat(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                ruleVestShort && !ruleCoat
                  ? 'bg-[var(--accent-vermilion)] text-white border-[var(--accent-vermilion)]'
                  : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)]'
              }`}
            >
              {isZh ? '短袖 + 无袖比甲' : 'Short Tee + Vest'}
            </button>
            <button
              type="button"
              onClick={() => setRuleLongSkirt((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                ruleLongSkirt
                  ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                  : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)]'
              }`}
            >
              {isZh ? (ruleLongSkirt ? '下装：长款马面裙' : '下装：直筒西裤') : 'Toggle Long Skirt'}
            </button>
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)] pb-2 border-b border-[var(--paper-rule)]">
              <span>style-constraints.json</span>
              <span>{isZh ? '渲染前自动裁决' : 'Evaluated Pre-Render'}</span>
            </div>
            {rules.map((r) => (
              <div
                key={r.code}
                className={`rounded-lg px-3 py-2.5 border transition-colors ${
                  r.active
                    ? 'bg-[var(--paper-surface)] border-[var(--accent-vermilion)]/50'
                    : 'bg-transparent border-[var(--paper-rule)] opacity-65'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      r.active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                    }`}
                  />
                  <span>{isZh ? r.zh : r.en}</span>
                </div>
                <div className="mt-1 pl-5 font-mono text-[11px] text-[var(--ink-muted)]">{r.code}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (id === 'pose') {
      const armCoords =
        poseDemo === 'atEase'
          ? { elbow: [272, 134], wrist: [276, 182], headRot: 0 }
          : poseDemo === 'handOnHip'
            ? { elbow: [298, 128], wrist: [262, 152], headRot: -3 }
            : { elbow: [296, 86], wrist: [256, 56], headRot: 5 };

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'atEase', zh: '自然站姿', en: 'At Ease' },
                { id: 'handOnHip', zh: '单手叉腰', en: 'Hand on Hip' },
                { id: 'hairTouch', zh: '抬手抚发', en: 'Hair Touch' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPoseDemo(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  poseDemo === p.id
                    ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                    : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                }`}
              >
                {isZh ? p.zh : p.en}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            <svg viewBox="0 0 460 225" className="w-full h-56 select-none">
              {/* Rigid head & glasses group */}
              <g transform={`rotate(${armCoords.headRot} 230 62)`}>
                <circle cx="230" cy="54" r="22" fill="#F5DFC9" stroke="#231F20" strokeWidth="1.5" />
                <rect x="213" y="48" width="14" height="10" rx="3" fill="#FFF" fillOpacity="0.6" stroke="#1E7D5C" strokeWidth="2" />
                <rect x="233" y="48" width="14" height="10" rx="3" fill="#FFF" fillOpacity="0.6" stroke="#1E7D5C" strokeWidth="2" />
                <line x1="227" y1="53" x2="233" y2="53" stroke="#1E7D5C" strokeWidth="2" />
                <circle cx="230" cy="53" r="3.2" fill="#1E7D5C" />
              </g>
              {/* Torso */}
              <path
                d="M204,88 L256,88 L250,164 L210,164 Z"
                fill="#E8DFD1"
                stroke="#231F20"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Left relaxed arm */}
              <path d="M204,92 L192,136 L190,180" fill="none" stroke="#8C8277" strokeWidth="8" strokeLinecap="round" />

              {/* Right deforming sleeve + joints */}
              <path
                d={`M256,92 L${armCoords.elbow[0]},${armCoords.elbow[1]} L${armCoords.wrist[0]},${armCoords.wrist[1]}`}
                fill="none"
                stroke="#C84B31"
                strokeOpacity="0.28"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M256,92 L${armCoords.elbow[0]},${armCoords.elbow[1]} L${armCoords.wrist[0]},${armCoords.wrist[1]}`}
                fill="none"
                stroke="#C84B31"
                strokeWidth="2.4"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="256" cy="92" r="4.5" fill="#C84B31" />
              <circle cx={armCoords.elbow[0]} cy={armCoords.elbow[1]} r="4.5" fill="#C84B31" />
              <circle cx={armCoords.wrist[0]} cy={armCoords.wrist[1]} r="4.5" fill="#C84B31" />

              {/* Callouts */}
              <line x1="206" y1="48" x2="146" y2="48" stroke="#1E7D5C" strokeWidth="1.2" />
              <text x="140" y="45" textAnchor="end" fontSize="11" fontWeight="600" fill="#1E7D5C">
                {isZh ? '刚性配饰：只跟 1 个头锚点' : 'Rigid: 1 Head Anchor'}
              </text>
              <text x="140" y="61" textAnchor="end" fontSize="10" fill="#5A5248">
                {isZh ? '任意姿势 100% 直接复用' : '100% reused across poses'}
              </text>

              <line x1={armCoords.elbow[0] + 8} y1={armCoords.elbow[1]} x2="334" y2="128" stroke="#C84B31" strokeWidth="1.2" />
              <text x="340" y="124" textAnchor="start" fontSize="11" fontWeight="600" fill="#C84B31">
                {isZh ? '柔性衣袖：横跨 3 关节' : 'Soft Sleeve: 3 Joints'}
              </text>
              <text x="340" y="140" textAnchor="start" fontSize="10" fill="#5A5248">
                {isZh ? '肩 → 肘 → 腕角度实时剧变' : 'Shoulder → Elbow → Wrist'}
              </text>
              <text x="340" y="155" textAnchor="start" fontSize="10" fill="#5A5248">
                {isZh ? '无法用单张静态贴图硬套' : 'Cannot reuse 1 flat SVG'}
              </text>
            </svg>
          </div>
        </div>
      );
    }

    if (id === 'layers') {
      const showHairBack = visibleLayerCount >= 1;
      const showArmBack = visibleLayerCount >= 2;
      const showInnerTop = visibleLayerCount >= 3;
      const showVestFront = visibleLayerCount >= 4;
      const showArmFront = visibleLayerCount >= 5;
      const showHandFront = visibleLayerCount >= 6;
      const showHead = visibleLayerCount >= 7;

      return (
        <div className="space-y-4">
          {/* Bug vs Fixed comparison toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setShowWrongOrder(false);
                  setVisibleLayerCount(7);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  !showWrongOrder
                    ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                    : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isZh ? '正确遮挡：短袖锁在比甲下' : 'Correct: Short Sleeve Under Vest'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowWrongOrder(true);
                  setVisibleLayerCount(7);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  showWrongOrder
                    ? 'bg-[var(--accent-vermilion)] text-white border-[var(--accent-vermilion)]'
                    : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {isZh ? '错误顺序：纸娃娃浮肩原因' : 'Bug: Paper-Doll Floating Sleeve'}
              </button>
            </div>
            <div className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              {isZh ? `显示层级 ${visibleLayerCount} / 7` : `Layers ${visibleLayerCount} / 7`}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
            {/* Live Interactive Z-Plane Shoulder Schematic */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <svg viewBox="0 0 320 220" className="w-full h-52 select-none">
                {/* Z10: Hair Back */}
                {showHairBack && (
                  <path d="M132,34 Q160,12 188,34 L192,84 Q160,92 128,84 Z" fill="#23262E" />
                )}

                {/* Z20: Left Back Arm */}
                {showArmBack && (
                  <path
                    d="M126,112 L116,192"
                    fill="none"
                    stroke="#F2D6BE"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                )}
                {showArmBack && (
                  <path
                    d="M126,112 L116,192"
                    fill="none"
                    stroke="#231F20"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.18"
                  />
                )}

                {/* Z41: Inner Top + Short Sleeves (Correct mode keeps right short sleeve HERE behind vest!) */}
                {showInnerTop && (
                  <g>
                    {/* Inner torso */}
                    <path
                      d="M148,96 L172,96 L184,112 L182,208 L138,208 L136,112 Z"
                      fill="#2E4C3E"
                      stroke="#231F20"
                      strokeWidth="1.6"
                    />
                    {/* Left short sleeve */}
                    <path
                      d={
                        showWrongOrder
                          ? 'M122,102 Q132,90 140,104 L134,152 L118,148 Z'
                          : 'M126,110 Q134,106 140,112 L134,150 L120,147 Z'
                      }
                      fill="#2E4C3E"
                      stroke="#231F20"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    {/* Right short sleeve behind vest when CORRECT */}
                    {!showWrongOrder && (
                      <path
                        d="M180,112 Q188,108 194,116 L210,148 L196,154 L180,126 Z"
                        fill="#2E4C3E"
                        stroke="#231F20"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    )}
                  </g>
                )}

                {/* Z42: Sleeveless Vest Front (mingBijiaLong) */}
                {showVestFront && (
                  <g>
                    {/* Left vest panel */}
                    <path
                      d={
                        showWrongOrder
                          ? 'M146,98 L134,110 L132,208 L155,208 L155,108 Z'
                          : 'M146,98 L128,108 L132,208 L155,208 L155,108 Z'
                      }
                      fill="#8B6343"
                      stroke="#231F20"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    {/* Right vest panel */}
                    <path
                      d={
                        showWrongOrder
                          ? 'M174,98 L186,110 L188,208 L165,208 L165,108 Z'
                          : 'M174,98 L192,108 L188,208 L165,208 L165,108 Z'
                      }
                      fill="#8B6343"
                      stroke="#231F20"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    {/* White trim */}
                    <line x1="155" y1="108" x2="155" y2="208" stroke="#F7F4EE" strokeWidth="2.4" />
                    <line x1="165" y1="108" x2="165" y2="208" stroke="#F7F4EE" strokeWidth="2.4" />
                  </g>
                )}

                {/* Z46: Front Bare Forearm (handOnHip crossing vest waist) */}
                {showArmFront && (
                  <g>
                    <path
                      d="M200,145 L222,182 L188,200"
                      fill="none"
                      stroke="#231F20"
                      strokeWidth="12.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M200,145 L222,182 L188,200"
                      fill="none"
                      stroke="#F2D6BE"
                      strokeWidth="9.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}

                {/* WRONG MODE ONLY: Z48 Short sleeve floating ON TOP OF brown vest! */}
                {showInnerTop && showWrongOrder && (
                  <g>
                    <path
                      d="M180,104 L196,100 L214,146 L198,154 Z"
                      fill="#2E4C3E"
                      stroke="#C84B31"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="192" cy="106" r="14" fill="none" stroke="#C84B31" strokeWidth="1.8" strokeDasharray="3 2" />
                    <circle cx="128" cy="100" r="12" fill="none" stroke="#C84B31" strokeWidth="1.8" strokeDasharray="3 2" />
                  </g>
                )}

                {/* Z52: Unified Front Hand */}
                {showHandFront && (
                  <ellipse cx="185" cy="201" rx="7" ry="5" fill="#F2D6BE" stroke="#231F20" strokeWidth="1.5" />
                )}

                {/* Z70: Neck + Head + Front Hair */}
                {showHead && (
                  <g>
                    <rect x="152" y="76" width="16" height="22" fill="#F2D6BE" stroke="#231F20" strokeWidth="1.5" />
                    <ellipse cx="160" cy="54" rx="22" ry="26" fill="#F2D6BE" stroke="#231F20" strokeWidth="1.5" />
                    <path d="M136,52 Q138,24 160,24 Q182,24 184,52 Q170,38 160,34 Q150,38 136,52 Z" fill="#23262E" />
                    <line x1="148" y1="52" x2="155" y2="52" stroke="#231F20" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="165" y1="52" x2="172" y2="52" stroke="#231F20" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="156" y1="65" x2="164" y2="65" stroke="#231F20" strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                )}

                {/* Status caption */}
                <text
                  x="160"
                  y="216"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill={showWrongOrder ? '#C84B31' : '#1E7D5C'}
                >
                  {showWrongOrder
                    ? isZh
                      ? '错误：右短袖升至 Z:48 盖住马甲，左袖帽顶出方形垫肩'
                      : 'Bug: Right sleeve floats at Z:48 over vest; left cap bulges'
                    : isZh
                      ? '修复：短袖锁在 Z:41 比甲下，仅裸小臂从 Z:46 优雅跨腰'
                      : 'Fixed: Short sleeve locked at Z:41; forearm crosses cleanly at Z:46'}
                </text>
              </svg>

              {/* Layer Peeler Slider */}
              <div className="mt-2 pt-2 border-t border-[var(--paper-rule)] flex items-center gap-3">
                <Layers className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                <input
                  type="range"
                  min={1}
                  max={7}
                  value={visibleLayerCount}
                  onChange={(e) => setVisibleLayerCount(Number(e.target.value))}
                  className="w-full accent-[var(--accent-vermilion)] cursor-pointer"
                  aria-label={isZh ? '剥离图层深度' : 'Peel Z-Plane Depth'}
                />
              </div>
            </div>

            {/* Ordered Layer Stack Readout */}
            <div className="md:col-span-5 space-y-1.5">
              {Z_PLANE_DEMO_LAYERS.map((layer, idx) => {
                const isVisible = idx < visibleLayerCount;
                const isBugLayer = showWrongOrder && layer.highlightBug;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setVisibleLayerCount(idx + 1)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                      isBugLayer
                        ? 'bg-[#FCEEEB] border-[var(--accent-vermilion)] text-[var(--accent-vermilion)]'
                        : isVisible
                          ? 'bg-[var(--paper-surface)] border-[var(--paper-rule)] text-[var(--ink-primary)]'
                          : 'bg-transparent border-dashed border-[var(--paper-rule)] text-[var(--ink-muted)] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium truncate">
                        {isZh ? layer.name.zh : layer.name.en}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums shrink-0">
                        Z:{isBugLayer ? '48!' : layer.zIndex}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // Stage 5: Shared Core + Independent Style Packs (DiceBear model)
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4">
          <div className="text-[11px] font-medium text-[var(--ink-muted)] mb-2.5">
            {isZh
              ? '点击切换独立风格包，观察「1 个共享核心 + N 个独立风格」如何装配：'
              : 'Select any independent style pack to inspect the 1 Core + N Style Packs architecture:'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            {STYLE_PACKS.map((pack) => {
              const selected = pack.id === activePackId;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setActivePackId(pack.id)}
                  className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{isZh ? pack.zh : pack.en}</span>
                    <span className="font-mono text-[10px] opacity-75">{pack.ratio}</span>
                  </div>
                  <div className={`text-[10px] mt-0.5 truncate ${selected ? 'text-white/80' : 'text-[var(--ink-muted)]'}`}>
                    {isZh ? pack.modeZh : pack.modeEn}
                  </div>
                </button>
              );
            })}
          </div>

          <svg viewBox="0 0 460 112" className="w-full h-28 select-none">
            {/* Box 1: Active Style Pack */}
            <rect x="8" y="18" width="132" height="76" rx="10" fill="#FFFFFF" stroke="#C84B31" strokeWidth="1.8" />
            <text x="74" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#C84B31">
              {isZh ? `风格包：${activePack.zh}` : `Pack: ${activePack.en}`}
            </text>
            <text x="74" y="61" textAnchor="middle" fontSize="10" fill="#5A5248">
              {isZh ? '专属比例 / 笔触 / 配色' : 'Own Proportions & Craft'}
            </text>
            <text x="74" y="77" textAnchor="middle" fontSize="9.5" fill="#7C7267">
              {isZh ? activePack.modeZh : activePack.modeEn}
            </text>

            {/* Arrow 1 */}
            <line x1="142" y1="56" x2="174" y2="56" stroke="#231F20" strokeWidth="1.6" />
            <polygon points="174,51 183,56 174,61" fill="#231F20" />

            {/* Box 2: Shared Core Kernel */}
            <rect x="184" y="18" width="144" height="76" rx="10" fill="#231F20" />
            <text x="256" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
              {isZh ? '共享核心内核 Core' : 'Shared Core Kernel'}
            </text>
            <text x="256" y="60" textAnchor="middle" fontSize="9.5" fill="#DDD5C8">
              {isZh ? '约束校验 · 图层栈 · 锚点' : 'Rules · Z-Plane · Anchors'}
            </text>
            <text x="256" y="76" textAnchor="middle" fontSize="9.5" fill="#DDD5C8">
              {isZh ? '零 React 依赖（类 @dicebear/core）' : 'Zero React (@dicebear/core)'}
            </text>

            {/* Arrow 2 */}
            <line x1="330" y1="56" x2="356" y2="56" stroke="#231F20" strokeWidth="1.6" />
            <polygon points="356,51 365,56 356,61" fill="#231F20" />

            {/* Box 3: Normalized SVG */}
            <rect x="366" y="18" width="86" height="76" rx="10" fill="#FFFFFF" stroke="#231F20" strokeWidth="1.6" />
            <text x="409" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#231F20">
              SVG
            </text>
            <text x="409" y="67" textAnchor="middle" fontSize="9.5" fill="#5A5248">
              {isZh ? 'ID 隔离 · 零 NaN' : 'Scoped · Clean'}
            </text>
          </svg>
        </div>
      </div>
    );
  };

  return (
    <section className="rounded-2xl border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5 sm:p-6">
      {/* Header + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--paper-rule)]">
        <div>
          <p className="text-xs font-medium text-[var(--accent-vermilion)]">
            {isZh ? '第一步 · 5 阶段交互拆解' : 'Part 1 · 5-Stage Interactive Walkthrough'}
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
            {isZh
              ? '一条角色 SVG 是如何从素材、配置和图层编译出来的？'
              : 'How Assets, JSON Rules, Poses & Layers Compile into One SVG'}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
              autoPlay
                ? 'bg-[var(--accent-vermilion)] text-white border-[var(--accent-vermilion)]'
                : 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
            }`}
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? (isZh ? '暂停演示' : 'Pause') : isZh ? '自动演示' : 'Auto Tour'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStageIndex(0);
              setShowWrongOrder(false);
              setVisibleLayerCount(7);
            }}
            className="p-1.5 rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
            title={isZh ? '重置到第 1 步' : 'Reset to Step 1'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 5-Stage Horizontal Progress Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 my-4">
        {ATLAS_PIPELINE_STAGES.map((item, idx) => {
          const active = idx === stageIndex;
          const passed = idx < stageIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectStage(idx)}
              className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                  : passed
                    ? 'bg-[var(--paper-canvas)] text-[var(--ink-primary)] border-[var(--ink-primary)]/35 hover:border-[var(--ink-primary)]'
                    : 'bg-[var(--paper-canvas)] text-[var(--ink-secondary)] border-[var(--paper-rule)] hover:border-[var(--ink-primary)]'
              }`}
            >
              <div className={`text-[10px] font-mono tabular-nums ${active ? 'text-white/70' : 'text-[var(--ink-muted)]'}`}>
                STEP {item.stepNumber}
              </div>
              <div className="text-xs font-semibold mt-0.5 truncate">
                {isZh ? item.shortTitle.zh : item.shortTitle.en}
              </div>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Split Sandbox (60% Visual Stage / 40% Guided Insight) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">{renderStageCanvas(stage.id)}</div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--paper-rule)] bg-[var(--paper-canvas)] p-4 sm:p-5 space-y-4">
          <div className="space-y-3">
            <div className="text-xs font-mono text-[var(--accent-vermilion)]">
              {stage.stepNumber} · {isZh ? stage.shortTitle.zh : stage.shortTitle.en}
            </div>
            <h4 className="text-base font-semibold text-[var(--ink-primary)] leading-snug">
              {isZh ? stage.title.zh : stage.title.en}
            </h4>
            <div className="rounded-lg bg-[var(--paper-surface)] border border-[var(--paper-rule)] px-3 py-2.5">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                {isZh ? '针对你的核心疑问' : 'Direct Question Answered'}
              </div>
              <p className="text-xs font-medium text-[var(--ink-primary)] mt-1">
                {isZh ? stage.userQuestion.zh : stage.userQuestion.en}
              </p>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {isZh ? stage.coreAnswer.zh : stage.coreAnswer.en}
            </p>
            <ul className="space-y-2 pt-1">
              {stage.keyTakeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-vermilion)] shrink-0 mt-0.5" />
                  <span>{isZh ? tip.zh : tip.en}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-[var(--paper-rule)] flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[var(--ink-muted)]">{isZh ? '本项目对应代码' : 'Code Module'}</span>
              <code className="font-mono text-[var(--ink-primary)] truncate">{stage.projectModule}</code>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() =>
                handleSelectStage(
                  (stageIndex - 1 + ATLAS_PIPELINE_STAGES.length) % ATLAS_PIPELINE_STAGES.length
                )
              }
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isZh ? '上一步' : 'Previous'}
            </button>
            <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              {stageIndex + 1} / {ATLAS_PIPELINE_STAGES.length}
            </span>
            <button
              type="button"
              onClick={() => handleSelectStage((stageIndex + 1) % ATLAS_PIPELINE_STAGES.length)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[var(--ink-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-1.5"
            >
              {isZh ? '下一步' : 'Next Step'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
