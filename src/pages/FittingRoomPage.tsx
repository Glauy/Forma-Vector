import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import {
  COUTURE_GARMENTS,
  EDITORIAL_MODELS,
  HAIR_CATEGORY_TABS,
  MODEL_HAIR_COLOR_PRESETS,
  MODEL_SKIN_PRESETS,
  RUNWAY_POSES,
  SLEEVE_BLOCK_OPTIONS,
  TRYON_HAIR_CATALOG,
  TRYON_HAND_ASSETS,
  applyModelProfileOverrides,
  getRunwayPose,
  getTryOnHairMeta,
  getTryOnHandAsset,
  interpolateRunwayPoses,
  renderCoutureFlatPatternSvg,
  renderModelProfilePortraitSvg,
  renderPoseGlyphSvg,
  renderStandaloneHandPreviewSvg,
  renderTryOnHairPreviewSvg,
  renderTryOnLookSvg,
  resolveDefaultHandAssetId,
  solveTryOnAnchorRig,
} from '../packages/skeletal-tryon-engine';
import type {
  CoutureCategory,
  HairStyleCategory,
  ModelPortraitFraming,
  ModelProfileOverrides,
  RunwayPoseId,
  RunwayPoseSpec,
  SleeveBlockId,
  TryOnHandAssetId,
  TryOnStageMode,
} from '../packages/skeletal-tryon-engine';
import type { AppPageId } from '../types/portrait';
import { exportSvgStringToPng, triggerFileDownload } from '../utils/svgExport';

interface FittingRoomPageProps {
  tipVisible?: boolean;
  onDismissTip?: () => void;
  onNavigate?: (page: AppPageId) => void;
}

type CategoryFilter = 'all' | CoutureCategory;
type InspectorTabId = 'wardrobe' | 'poses' | 'modelHands' | 'pattern';
type StageFraming = 'full' | 'closeup';

interface SavedLookSnapshot {
  id: string;
  modelId: string;
  modelOverrides?: ModelProfileOverrides;
  garmentId: string;
  colorwayIndex: number;
  customSleeve: SleeveBlockId | null;
  poseId: RunwayPoseId;
  leftHandOverride: TryOnHandAssetId | 'auto';
  rightHandOverride: TryOnHandAssetId | 'auto';
  extraTiltDeg: number;
  extraWindSway: number;
  swatchPrimary: string;
  swatchAccent: string;
  garmentNameZh: string;
  garmentNameEn: string;
  poseNameZh: string;
  poseNameEn: string;
}

/**
 * 时装试衣（Editorial Fitting Studio）
 * 两栏锁屏编辑室架构：
 * - 左侧主舞台（~66%）：全高定格画报舞台，支持全身 / 半身特写平滑缩放、键盘左右切姿、自动走秀与搭配收藏对比；
 * - 右侧聚焦检视面板（~34%）：按真实试衣造型动线归为「成衣 / 姿态 / 模特与手型 / 制版」四组标签，
 *   内部独立滚动，切换任意单品或手型时模特始终完整驻留视野核心。
 */
export const FittingRoomPage: React.FC<FittingRoomPageProps> = ({ onNavigate }) => {
  const { locale } = useI18n();
  const isZh = locale === 'zh';

  // 核心试衣状态
  const [modelId, setModelId] = useState<string>(EDITORIAL_MODELS[0].id);
  const [modelOverridesById, setModelOverridesById] = useState<
    Record<string, ModelProfileOverrides>
  >({});
  const [portraitFraming, setPortraitFraming] = useState<ModelPortraitFraming>('halfBody');
  const [profileEditorOpen, setProfileEditorOpen] = useState<boolean>(false);
  const [hairCategoryFilter, setHairCategoryFilter] = useState<HairStyleCategory>('all');

  const [garmentId, setGarmentId] = useState<string>(COUTURE_GARMENTS[0].id);
  const [colorwayIndex, setColorwayIndex] = useState<number>(0);
  const [customSleeve, setCustomSleeve] = useState<SleeveBlockId | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  // 独立手型控制
  const [handTargetSide, setHandTargetSide] = useState<'both' | 'left' | 'right'>('both');
  const [leftHandOverride, setLeftHandOverride] = useState<TryOnHandAssetId | 'auto'>('auto');
  const [rightHandOverride, setRightHandOverride] = useState<TryOnHandAssetId | 'auto'>('auto');

  // 姿势与 60fps 两段式 IK 平滑插值
  const [targetPoseId, setTargetPoseId] = useState<RunwayPoseId>(RUNWAY_POSES[0].id);
  const [livePose, setLivePose] = useState<RunwayPoseSpec>(() => RUNWAY_POSES[0]);
  const [isAutoRunway, setIsAutoRunway] = useState<boolean>(false);

  // 舞台模式、景别缩放、微调与右侧导航标签
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>('wardrobe');
  const [stageMode, setStageMode] = useState<TryOnStageMode>('editorial');
  const [stageFraming, setStageFraming] = useState<StageFraming>('full');
  const [extraTiltDeg, setExtraTiltDeg] = useState<number>(0);
  const [extraWindSway, setExtraWindSway] = useState<number>(0);
  const [exportingPng, setExportingPng] = useState<boolean>(false);

  // 搭配收藏对比条（最多保留 6 套实时造型，零预设假数据）
  const [savedLooks, setSavedLooks] = useState<SavedLookSnapshot[]>([]);

  const livePoseRef = useRef<RunwayPoseSpec>(livePose);
  livePoseRef.current = livePose;
  const rafRef = useRef<number | null>(null);

  const baseActiveModel = useMemo(
    () => EDITORIAL_MODELS.find((m) => m.id === modelId) ?? EDITORIAL_MODELS[0],
    [modelId]
  );

  const activeModelOverrides = modelOverridesById[baseActiveModel.id];

  const activeModel = useMemo(
    () => applyModelProfileOverrides(baseActiveModel, activeModelOverrides),
    [baseActiveModel, activeModelOverrides]
  );

  const hasCustomModelProfile = Boolean(
    activeModelOverrides &&
      ((activeModelOverrides.silhouette &&
        activeModelOverrides.silhouette !== baseActiveModel.silhouette) ||
        (activeModelOverrides.hairId && activeModelOverrides.hairId !== baseActiveModel.hairId) ||
        (activeModelOverrides.skinHex && activeModelOverrides.skinHex !== baseActiveModel.skinHex) ||
        (activeModelOverrides.hairHex && activeModelOverrides.hairHex !== baseActiveModel.hairHex))
  );

  const updateActiveModelOverride = (patch: Partial<ModelProfileOverrides>) => {
    setModelOverridesById((prev) => ({
      ...prev,
      [baseActiveModel.id]: {
        ...prev[baseActiveModel.id],
        ...patch,
      },
    }));
  };

  const resetActiveModelOverrides = () => {
    setModelOverridesById((prev) => {
      const next = { ...prev };
      delete next[baseActiveModel.id];
      return next;
    });
  };

  // 4 位模特标准化定妆照缓存（支持半身照 / 胸像特写动态切换，并实时反映定制形象）
  const modelPortraitMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const base of EDITORIAL_MODELS) {
      const resolved = applyModelProfileOverrides(base, modelOverridesById[base.id]);
      map.set(
        base.id,
        renderModelProfilePortraitSvg(resolved, {
          framing: portraitFraming,
          clipPrefix: `card-${base.id}-${portraitFraming}`,
        })
      );
    }
    return map;
  }, [modelOverridesById, portraitFraming]);

  // 24 款试衣发型实时缩略预览（跟随当前模特发色、肤色与脸型联动更新）
  const hairPreviewMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of TRYON_HAIR_CATALOG) {
      map.set(
        item.id,
        renderTryOnHairPreviewSvg({
          hairId: item.id,
          hairHex: activeModel.hairHex,
          skinHex: activeModel.skinHex,
          headShapeId: activeModel.headShapeId,
        })
      );
    }
    return map;
  }, [activeModel.hairHex, activeModel.skinHex, activeModel.headShapeId]);

  const filteredHairCatalog = useMemo(() => {
    if (hairCategoryFilter === 'all') return TRYON_HAIR_CATALOG;
    return TRYON_HAIR_CATALOG.filter((h) => h.category === hairCategoryFilter);
  }, [hairCategoryFilter]);

  const activeHairMeta = useMemo(() => getTryOnHairMeta(activeModel.hairId), [activeModel.hairId]);
  const activeHairShadeMeta = useMemo(
    () => MODEL_HAIR_COLOR_PRESETS.find((s) => s.hex === activeModel.hairHex),
    [activeModel.hairHex]
  );
  const hasCustomHair =
    activeModel.hairId !== baseActiveModel.hairId || activeModel.hairHex !== baseActiveModel.hairHex;

  const activeGarment = useMemo(
    () => COUTURE_GARMENTS.find((g) => g.id === garmentId) ?? COUTURE_GARMENTS[0],
    [garmentId]
  );

  const activeColorway = activeGarment.colorways[colorwayIndex] ?? activeGarment.colorways[0];
  const activeSleeve: SleeveBlockId = customSleeve ?? activeGarment.defaultSleeveBlock;
  const activePoseIndex = useMemo(
    () => Math.max(0, RUNWAY_POSES.findIndex((p) => p.id === targetPoseId)),
    [targetPoseId]
  );
  const activePose = RUNWAY_POSES[activePoseIndex] ?? RUNWAY_POSES[0];

  const filteredGarments = useMemo(() => {
    if (categoryFilter === 'all') return COUTURE_GARMENTS;
    return COUTURE_GARMENTS.filter((g) => g.category === categoryFilter);
  }, [categoryFilter]);

  // 一次性预渲染 18 套成衣平铺缩略图（独立于姿势动画，60fps 切姿零重算开销）
  const garmentThumbnailMap = useMemo(() => {
    const previewModel = EDITORIAL_MODELS[0];
    const map = new Map<string, string>();
    for (const g of COUTURE_GARMENTS) {
      map.set(
        g.id,
        renderCoutureFlatPatternSvg(g, g.colorways[0], previewModel, g.defaultSleeveBlock)
      );
    }
    return map;
  }, []);

  // 一次性预渲染全部姿态的人台骨架图示（仅由 RUNWAY_POSES 驱动，与成衣/模特完全解耦，零重算）
  const poseGlyphMap = useMemo(() => {
    const map = new Map<RunwayPoseId, { light: string; dark: string }>();
    for (const p of RUNWAY_POSES) {
      map.set(p.id, {
        light: renderPoseGlyphSvg(p, { tone: 'light' }),
        dark: renderPoseGlyphSvg(p, { tone: 'dark' }),
      });
    }
    return map;
  }, []);

  const handleSelectGarment = (nextId: string) => {
    setGarmentId(nextId);
    setColorwayIndex(0);
    setCustomSleeve(null);
  };

  /** 420ms 平滑插值骨骼姿态 */
  const handleSelectPose = useCallback(
    (nextPoseId: RunwayPoseId) => {
      if (nextPoseId === targetPoseId) return;
      const target = getRunwayPose(nextPoseId);
      setTargetPoseId(nextPoseId);

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const fromSnapshot = livePoseRef.current;
      const durationMs = 420;
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        setLivePose(interpolateRunwayPoses(fromSnapshot, target, progress));
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [targetPoseId]
  );

  const handleStepPose = useCallback(
    (delta: -1 | 1) => {
      setIsAutoRunway(false);
      const nextIdx = (activePoseIndex + delta + RUNWAY_POSES.length) % RUNWAY_POSES.length;
      handleSelectPose(RUNWAY_POSES[nextIdx].id);
    },
    [activePoseIndex, handleSelectPose]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // 键盘左右方向键快捷切换姿态（在输入控件内自动跳过）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepPose(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepPose(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepPose]);

  // 自动走秀轮播
  useEffect(() => {
    if (!isAutoRunway) return;
    const timer = window.setInterval(() => {
      const next = RUNWAY_POSES[(activePoseIndex + 1) % RUNWAY_POSES.length];
      handleSelectPose(next.id);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isAutoRunway, activePoseIndex, handleSelectPose]);

  // 实时骨骼锚点解算
  const solvedRig = useMemo(
    () =>
      solveTryOnAnchorRig(livePose, activeModel, {
        extraTiltDeg,
        extraWindSway,
      }),
    [livePose, activeModel, extraTiltDeg, extraWindSway]
  );

  // 主舞台 SVG 渲染
  const mainLookSvg = useMemo(
    () =>
      renderTryOnLookSvg({
        model: activeModel,
        garment: activeGarment,
        colorway: activeColorway,
        rig: solvedRig,
        options: {
          stageMode,
          overrideSleeveBlock: activeSleeve,
          overrideLeftHand: leftHandOverride,
          overrideRightHand: rightHandOverride,
          clipPrefix: `stage-${activeModel.id}`,
        },
      }),
    [
      activeModel,
      activeGarment,
      activeColorway,
      solvedRig,
      stageMode,
      activeSleeve,
      leftHandOverride,
      rightHandOverride,
    ]
  );

  // 当前生效的左右手型素材
  const effectiveLeftHandId =
    leftHandOverride === 'auto'
      ? resolveDefaultHandAssetId(solvedRig.anatomy.leftHandMode)
      : leftHandOverride;
  const effectiveRightHandId =
    rightHandOverride === 'auto'
      ? resolveDefaultHandAssetId(solvedRig.anatomy.rightHandMode)
      : rightHandOverride;

  const effectiveLeftHandMeta = getTryOnHandAsset(effectiveLeftHandId);
  const effectiveRightHandMeta = getTryOnHandAsset(effectiveRightHandId);

  // 独立手型素材预览缓存
  const handAssetPreviews = useMemo(
    () =>
      TRYON_HAND_ASSETS.map((asset) => ({
        asset,
        svg: renderStandaloneHandPreviewSvg(asset.id, {
          skinBase: activeModel.skinHex,
          showSocket: stageMode === 'anchors',
        }),
      })),
    [activeModel.skinHex, stageMode]
  );

  // 制版页平铺裁片大图
  const flatPatternSvg = useMemo(
    () => renderCoutureFlatPatternSvg(activeGarment, activeColorway, activeModel, activeSleeve),
    [activeGarment, activeColorway, activeModel, activeSleeve]
  );

  const handleSelectHandAsset = (assetId: TryOnHandAssetId) => {
    if (handTargetSide === 'both') {
      setLeftHandOverride(assetId);
      setRightHandOverride(assetId);
    } else if (handTargetSide === 'left') {
      setLeftHandOverride(assetId);
    } else {
      setRightHandOverride(assetId);
    }
  };

  const handleSaveLook = () => {
    const snap: SavedLookSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      modelId: activeModel.id,
      modelOverrides: activeModelOverrides ? { ...activeModelOverrides } : undefined,
      garmentId: activeGarment.id,
      colorwayIndex,
      customSleeve,
      poseId: activePose.id,
      leftHandOverride,
      rightHandOverride,
      extraTiltDeg,
      extraWindSway,
      swatchPrimary: activeColorway.primary,
      swatchAccent: activeColorway.accent,
      garmentNameZh: activeGarment.name.zh,
      garmentNameEn: activeGarment.name.en,
      poseNameZh: activePose.name.zh,
      poseNameEn: activePose.name.en,
    };
    setSavedLooks((prev) => [snap, ...prev].slice(0, 6));
  };

  const handleRestoreLook = (look: SavedLookSnapshot) => {
    setIsAutoRunway(false);
    setModelId(look.modelId);
    setModelOverridesById((prev) => {
      const next = { ...prev };
      if (look.modelOverrides) {
        next[look.modelId] = look.modelOverrides;
      } else {
        delete next[look.modelId];
      }
      return next;
    });
    setGarmentId(look.garmentId);
    setColorwayIndex(look.colorwayIndex);
    setCustomSleeve(look.customSleeve);
    setLeftHandOverride(look.leftHandOverride);
    setRightHandOverride(look.rightHandOverride);
    setExtraTiltDeg(look.extraTiltDeg);
    setExtraWindSway(look.extraWindSway);
    handleSelectPose(look.poseId);
  };

  const handleRemoveLook = (id: string) => {
    setSavedLooks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportSvg = () => {
    const filename = `tryon-${activeModel.id}-${activeGarment.id}-${activePose.id}.svg`;
    triggerFileDownload(filename, mainLookSvg, 'image/svg+xml;charset=utf-8');
  };

  const handleExportPng = async () => {
    if (exportingPng) return;
    setExportingPng(true);
    try {
      const filename = `tryon-${activeModel.id}-${activeGarment.id}-${activePose.id}.png`;
      await exportSvgStringToPng(mainLookSvg, filename, 1080, 2295);
    } finally {
      setExportingPng(false);
    }
  };

  const handleResetFineTune = () => {
    setExtraTiltDeg(0);
    setExtraWindSway(0);
  };

  const hasCustomHand = leftHandOverride !== 'auto' || rightHandOverride !== 'auto';
  const hasCustomSleeve = customSleeve !== null && customSleeve !== activeGarment.defaultSleeveBlock;
  const hasMicroTune = extraTiltDeg !== 0 || extraWindSway !== 0;

  const activeSleeveMeta =
    SLEEVE_BLOCK_OPTIONS.find((s) => s.id === activeSleeve) ?? SLEEVE_BLOCK_OPTIONS[0];

  const categoryTabs: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: isZh ? '全部' : 'All' },
    { id: 'coat', label: isZh ? '风衣大衣' : 'Coats' },
    { id: 'gown', label: isZh ? '高定礼服' : 'Gowns' },
    { id: 'ensemble', label: isZh ? '摩登套装' : 'Suits' },
    { id: 'neoChinese', label: isZh ? '新中式' : 'New Chinese' },
    { id: 'oriental', label: isZh ? '东方高定' : 'Oriental' },
  ];

  const stageModeTabs: Array<{ id: TryOnStageMode; label: string }> = [
    { id: 'editorial', label: isZh ? '成衣画报' : 'Look' },
    { id: 'anchors', label: isZh ? '骨架锚点' : 'Rig' },
    { id: 'exploded', label: isZh ? '裁片分区' : 'Blocks' },
  ];

  const inspectorTabs: Array<{ id: InspectorTabId; label: string; count?: string }> = [
    { id: 'wardrobe', label: isZh ? '成衣' : 'Wardrobe', count: `${COUTURE_GARMENTS.length}` },
    { id: 'poses', label: isZh ? '姿态' : 'Poses', count: `${RUNWAY_POSES.length}` },
    {
      id: 'modelHands',
      label: isZh ? '模特与造型' : 'Model & Style',
    },
    { id: 'pattern', label: isZh ? '制版' : 'Pattern' },
  ];

  const poseIndexLabel = `${String(activePoseIndex + 1).padStart(2, '0')} / ${RUNWAY_POSES.length}`;

  return (
    <div className="overflow-x-hidden bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:h-[calc(100vh-58px)] lg:flex-row lg:overflow-hidden">
        {/* ==================== 左侧核心：编辑部高定试衣大舞台（占比 ~66%，始终定格视野中心） ==================== */}
        <section
          aria-label={isZh ? '试衣预览舞台' : 'Fitting stage'}
          className="flex min-h-[620px] min-w-0 flex-1 flex-col lg:min-h-0"
        >
          {/* 顶部单行功能工具条：当前造型信息 / 视图模式 / 景别与导出 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-5 py-2.5">
            {/* 左侧：纯粹排印标题，零胶囊零噪音 */}
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <h1 className="truncate font-display text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
                {isZh ? activeGarment.name.zh : activeGarment.name.en}
              </h1>
              <span className="text-[var(--paper-rule-strong)]" aria-hidden="true">
                /
              </span>
              <span className="hidden truncate text-[var(--ink-secondary)] sm:inline">
                {isZh ? activeColorway.label.zh : activeColorway.label.en}
              </span>
              <span className="hidden text-[var(--paper-rule-strong)] md:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden truncate text-[var(--ink-muted)] md:inline">
                {isZh ? activeModel.name.zh : activeModel.name.en}
              </span>
            </div>

            {/* 中央：3 态视图模式切换 */}
            <div
              role="tablist"
              aria-label={isZh ? '舞台检视模式' : 'Stage view mode'}
              className="inline-flex shrink-0 items-center rounded-lg bg-[var(--paper-inset)] p-0.5"
            >
              {stageModeTabs.map((tab) => {
                const active = stageMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStageMode(tab.id)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                      active
                        ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* 右侧：景别缩放 + 导出主操作 */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setStageFraming((prev) => (prev === 'full' ? 'closeup' : 'full'))}
                aria-pressed={stageFraming === 'closeup'}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                  stageFraming === 'closeup'
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                    : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--paper-rule-strong)]'
                }`}
              >
                {stageFraming === 'closeup' ? (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {stageFraming === 'closeup'
                    ? isZh
                      ? '返回全身'
                      : 'Full View'
                    : isZh
                      ? '半身特写'
                      : 'Close-Up'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportSvg}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SVG</span>
              </button>

              <button
                type="button"
                onClick={handleExportPng}
                disabled={exportingPng}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-vermilion)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] disabled:opacity-60"
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{exportingPng ? (isZh ? '导出中' : 'Saving') : 'PNG'}</span>
              </button>
            </div>
          </div>

          {/* 试衣主画布：纯净暖石纸面背景 + 流畅景别缩放 */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#FFFDF9_0%,#F6F2EA_66%,#EDE6DA_100%)] px-6 py-4">
            <div
              className={`flex h-[min(640px,calc(100vh-205px))] min-h-[470px] w-full max-w-[380px] origin-[50%_14%] items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [&>svg]:h-full [&>svg]:w-auto ${
                stageFraming === 'closeup' ? 'scale-[1.65]' : 'scale-100'
              }`}
              aria-label={`${isZh ? activeModel.name.zh : activeModel.name.en} — ${isZh ? activeGarment.name.zh : activeGarment.name.en}`}
              dangerouslySetInnerHTML={{ __html: mainLookSvg }}
            />

            {/* 仅在用户主动收藏搭配时浮现于画布左下角的简洁对比条 */}
            {savedLooks.length > 0 && (
              <div className="absolute right-4 bottom-3 left-4 flex items-center gap-2 overflow-x-auto pb-0.5">
                <span className="shrink-0 text-[11px] font-medium text-[var(--ink-muted)]">
                  {isZh ? '已存搭配' : 'Saved'}
                </span>
                {savedLooks.map((look) => (
                  <div
                    key={look.id}
                    className="inline-flex shrink-0 items-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)]/95 text-xs shadow-2xs backdrop-blur-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleRestoreLook(look)}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 text-left transition-colors hover:text-[var(--accent-vermilion)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                        style={{
                          background: `linear-gradient(135deg, ${look.swatchPrimary} 60%, ${look.swatchAccent} 60%)`,
                        }}
                      />
                      <span className="max-w-[104px] truncate font-medium text-[var(--ink-primary)]">
                        {isZh ? look.garmentNameZh : look.garmentNameEn}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {isZh ? look.poseNameZh : look.poseNameEn}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveLook(look.id)}
                      aria-label={isZh ? '移除该搭配' : 'Remove saved look'}
                      className="border-l border-[var(--paper-rule)] px-1.5 py-1.5 text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 底部轻量走秀控制栏：支持键盘 ← / → 快速切换与一键收藏对比 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-5 py-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStepPose(-1)}
                aria-label={isZh ? '上一个姿态' : 'Previous pose'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setInspectorTab('poses')}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1 text-left transition-colors hover:bg-[var(--paper-inset)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                  {poseIndexLabel}
                </span>
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {isZh ? activePose.name.zh : activePose.name.en}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleStepPose(1)}
                aria-label={isZh ? '下一个姿态' : 'Next pose'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="mx-1 hidden h-4 w-px bg-[var(--paper-rule)] sm:inline-block" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setIsAutoRunway((v) => !v)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                  isAutoRunway
                    ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                    : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
                }`}
              >
                {isAutoRunway ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isAutoRunway ? (isZh ? '暂停走秀' : 'Pause') : isZh ? '自动走秀' : 'Runway'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-[var(--ink-muted)] xl:inline">
                {isZh ? activeSleeveMeta.label.zh : activeSleeveMeta.label.en}
                {hasCustomHand
                  ? isZh
                    ? ' · 自定义手型'
                    : ' · Custom Hands'
                  : ''}
              </span>

              <button
                type="button"
                onClick={handleSaveLook}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--paper-rule)] bg-[var(--paper-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)]"
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isZh
                    ? savedLooks.length > 0
                      ? `收藏搭配 (${savedLooks.length})`
                      : '收藏搭配'
                    : savedLooks.length > 0
                      ? `Save Look (${savedLooks.length})`
                      : 'Save Look'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* ==================== 右侧聚焦控制面板（4 大造型维度，内部独立滚动） ==================== */}
        <aside
          aria-label={isZh ? '试衣造型控制面板' : 'Styling inspector'}
          className="flex w-full min-w-0 shrink-0 flex-col border-t border-[var(--paper-rule)] bg-[var(--paper-surface)] lg:h-full lg:w-[420px] lg:border-t-0 lg:border-l xl:w-[460px]"
        >
          {/* 一级工作流标签栏：纯粹排印底线，单行不折行 */}
          <nav
            role="tablist"
            aria-label={isZh ? '造型控制分类' : 'Inspector tabs'}
            className="flex shrink-0 items-center border-b border-[var(--paper-rule)] px-5"
          >
            {inspectorTabs.map((tab, idx) => {
              const active = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setInspectorTab(tab.id)}
                  className={`relative flex items-center gap-1.5 whitespace-nowrap px-3 py-3.5 text-xs font-medium transition-colors first:pl-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                    active
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count && (
                    <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {tab.count}
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-3 bottom-0 h-[2px] bg-[var(--accent-vermilion)] ${
                        idx === 0 ? 'left-0' : 'left-3'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* ---------- TAB 1：成衣衣架 + 面料色板 + 袖型剪裁 ---------- */}
          {inspectorTab === 'wardrobe' && (
            <div className="flex min-h-0 flex-1 flex-col">
              {/* 系列筛选条 */}
              <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--paper-rule)] px-5 py-2.5">
                {categoryTabs.map((tab) => {
                  const active = categoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                        active
                          ? 'bg-[var(--ink-primary)] text-white'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-inset)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* 可视化成衣陈列网格（每张卡直出真实成衣轮廓预览，不再盲选文字） */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {(categoryFilter === 'neoChinese' || categoryFilter === 'oriental') && (
                  <p className="mb-3 border-b border-[var(--paper-rule)] pb-2.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {categoryFilter === 'neoChinese'
                      ? isZh
                        ? '新中式边界：以当代高级成衣剪裁为骨架，克制融入立领交领、琵琶弧襟、滚边盘扣与香云纱/重磅真丝肌理。'
                        : 'New Chinese boundary: Contemporary tailoring skeleton with restrained stand collars, Pipa curves, piping & Canton silk.'
                      : isZh
                        ? '东方高定边界：以传统礼仪廓形与古典衣制为主导（云肩马面、重磅围裹礼袍、齐胸批帛垂坠礼序）。'
                        : 'Oriental Haute boundary: Ceremonial heritage silhouettes led by cloud-shoulder Mamian, obi wrap coats & Pibo gowns.'}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  {filteredGarments.map((garment) => {
                    const selected = garment.id === activeGarment.id;
                    const thumbSvg = garmentThumbnailMap.get(garment.id) ?? '';
                    return (
                      <button
                        key={garment.id}
                        type="button"
                        onClick={() => handleSelectGarment(garment.id)}
                        className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          selected
                            ? 'border-[var(--ink-primary)] bg-[var(--paper-surface)]'
                            : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:-translate-y-0.5 hover:border-[var(--paper-rule-strong)]'
                        }`}
                      >
                        <div className="relative flex h-28 w-full items-center justify-center bg-[#F6F2EA] p-2">
                          <div
                            className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-auto"
                            dangerouslySetInnerHTML={{ __html: thumbSvg }}
                          />
                          <div className="absolute right-2 bottom-2 flex items-center gap-1">
                            {garment.colorways.map((cw) => (
                              <span
                                key={cw.id}
                                className="h-2.5 w-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: cw.primary }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="px-3 py-2.5">
                          <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                            {isZh ? garment.name.zh : garment.name.en}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                            {isZh ? garment.fabricLabel.zh : garment.fabricLabel.en}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 底部固定当前成衣搭配区（面料配色 + 袖型剪裁，紧贴视野无需滚回） */}
              <div className="shrink-0 space-y-3.5 border-t border-[var(--paper-rule)] bg-[var(--paper-canvas)] px-5 py-4">
                {/* 面料配色 */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {isZh ? '面料配色' : 'Colorway'}
                    </span>
                    <span className="text-[var(--ink-secondary)]">
                      {isZh ? activeColorway.label.zh : activeColorway.label.en}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeGarment.colorways.map((cw, idx) => {
                      const selected = idx === colorwayIndex;
                      return (
                        <button
                          key={cw.id}
                          type="button"
                          onClick={() => setColorwayIndex(idx)}
                          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                            selected
                              ? 'border-[var(--ink-primary)] bg-[var(--paper-surface)] font-medium text-[var(--ink-primary)]'
                              : 'border-[var(--paper-rule)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--paper-rule-strong)]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                            style={{
                              background: `linear-gradient(135deg, ${cw.primary} 60%, ${cw.accent} 60%)`,
                            }}
                          />
                          <span>{isZh ? cw.label.zh : cw.label.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 袖型自由切换 */}
                <div className="border-t border-[var(--paper-rule)] pt-3">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {isZh ? '袖型剪裁' : 'Sleeve Cut'}
                    </span>
                    {hasCustomSleeve ? (
                      <button
                        type="button"
                        onClick={() => setCustomSleeve(null)}
                        className="text-xs font-medium text-[var(--accent-vermilion)] hover:underline"
                      >
                        {isZh ? '恢复原配' : 'Reset'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {isZh ? '支持自由混搭' : 'Swappable'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SLEEVE_BLOCK_OPTIONS.map((opt) => {
                      const selected = activeSleeve === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={isZh ? opt.hint.zh : opt.hint.en}
                          onClick={() => setCustomSleeve(opt.id)}
                          className={`truncate whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                            selected
                              ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                              : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--paper-rule-strong)]'
                          }`}
                        >
                          {isZh ? opt.label.zh : opt.label.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 单行剪裁说明 */}
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {isZh ? activeGarment.atelierNote.zh : activeGarment.atelierNote.en}
                </p>
              </div>
            </div>
          )}

          {/* ---------- TAB 2：秀场姿态库（骨架实时人台图示）+ 柔和微调 ---------- */}
          {inspectorTab === 'poses' && (
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  {isZh ? '秀场与画报姿态' : 'Runway & Editorial Poses'}
                </h2>
                <span className="shrink-0 text-xs text-[var(--ink-muted)]">
                  {isZh ? '支持 ← / → 切换' : 'Use ← / → keys'}
                </span>
              </div>
              <p className="mb-3.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                {isZh
                  ? '由骨骼参数实时生成人台剪影，与成衣/模特解耦：深色为前肢、浅色为后肢、朱红线示意肩胯倾斜。'
                  : 'Rig-driven croquis silhouettes decoupled from garments & models: solid = front, muted = back, vermilion = shoulder/hip tilt.'}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {RUNWAY_POSES.map((pose, idx) => {
                  const selected = pose.id === targetPoseId;
                  const numLabel = String(idx + 1).padStart(2, '0');
                  const glyphPair = poseGlyphMap.get(pose.id);
                  const glyphSvg = selected ? glyphPair?.dark ?? '' : glyphPair?.light ?? '';
                  const stanceCue =
                    pose.rightFootMode === 'lifted-pointed' || pose.leftFootMode === 'lifted-pointed'
                      ? isZh
                        ? '离地勾脚'
                        : 'Lifted toe'
                      : pose.leftHandMode === 'crossed'
                        ? isZh
                          ? '双臂交叠'
                          : 'Folded arms'
                        : pose.leftHandMode === 'touchNeck'
                          ? isZh
                            ? '抬手扶领'
                            : 'Collar touch'
                          : pose.rightHandMode === 'touchHair'
                            ? isZh
                              ? '抬臂拂发'
                              : 'Hair sweep'
                            : pose.leftHandMode === 'pocket'
                              ? isZh
                                ? '单手插袋'
                                : 'Pocket poise'
                              : pose.leftHandMode === 'hip' && pose.rightHandMode === 'hip'
                                ? isZh
                                  ? '双叉腰线'
                                  : 'Double hip'
                                : Math.abs(pose.naturalHemSway) >= 0.45
                                  ? isZh
                                    ? '动感步态'
                                    : 'Stride flow'
                                  : pose.rightHandMode === 'hip'
                                    ? isZh
                                      ? '单手叉胯'
                                      : 'Hip crest'
                                    : isZh
                                      ? '重心 S 曲线'
                                      : 'S-curve poise';

                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => {
                        setIsAutoRunway(false);
                        handleSelectPose(pose.id);
                      }}
                      className={`group flex min-w-0 items-center gap-2.5 rounded-xl border p-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                        selected
                          ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                          : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:-translate-y-0.5 hover:border-[var(--paper-rule-strong)] hover:bg-[var(--paper-canvas)]'
                      }`}
                    >
                      <div
                        className={`flex h-[72px] w-[44px] shrink-0 items-center justify-center rounded-lg ${
                          selected ? 'bg-white/10' : 'bg-[var(--paper-canvas)]'
                        }`}
                      >
                        <div
                          className="h-[66px] w-[40px] [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{ __html: glyphSvg }}
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <div className="flex items-center gap-1 text-[10px]">
                          <span
                            className={`font-mono tabular-nums ${
                              selected ? 'text-white/65' : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {numLabel}
                          </span>
                          <span
                            aria-hidden="true"
                            className={selected ? 'text-white/35' : 'text-[var(--paper-rule-strong)]'}
                          >
                            ·
                          </span>
                          <span
                            className={`truncate ${
                              selected ? 'text-white/75' : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {isZh ? pose.usageTag.zh : pose.usageTag.en}
                          </span>
                        </div>

                        <span className="mt-1 truncate text-xs font-semibold leading-tight">
                          {isZh ? pose.name.zh : pose.name.en}
                        </span>

                        <span
                          className={`mt-1 truncate text-[10px] ${
                            selected ? 'text-white/70' : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          {stanceCue}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 当前姿态造型说明（以留白与细线分隔，告别嵌套框） */}
              <div className="mt-5 border-t border-[var(--paper-rule)] pt-4">
                <p className="text-xs font-medium text-[var(--ink-primary)]">
                  {isZh ? activePose.name.zh : activePose.name.en}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {isZh ? activePose.subtitle.zh : activePose.subtitle.en}
                </p>
              </div>

              {/* 姿态与垂坠微调 */}
              <div className="mt-5 border-t border-[var(--paper-rule)] pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {isZh ? '姿态与垂坠微调' : 'Poise & Drape'}
                  </h3>
                  {hasMicroTune && (
                    <button
                      type="button"
                      onClick={handleResetFineTune}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-vermilion)] hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isZh ? '重置' : 'Reset'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <label htmlFor="tryon-tilt-range" className="text-[var(--ink-secondary)]">
                        {isZh ? '肩颈倾角' : 'Shoulder & Head Tilt'}
                      </label>
                      <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                        {extraTiltDeg > 0 ? `+${extraTiltDeg}°` : `${extraTiltDeg}°`}
                      </span>
                    </div>
                    <input
                      id="tryon-tilt-range"
                      type="range"
                      min={-7}
                      max={7}
                      step={0.5}
                      value={extraTiltDeg}
                      onChange={(e) => setExtraTiltDeg(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-[var(--accent-vermilion)]"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <label htmlFor="tryon-wind-range" className="text-[var(--ink-secondary)]">
                        {isZh ? '衣摆微风' : 'Hem Breeze'}
                      </label>
                      <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                        {extraWindSway > 0 ? `+${extraWindSway.toFixed(2)}` : extraWindSway.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="tryon-wind-range"
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      value={extraWindSway}
                      onChange={(e) => setExtraWindSway(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-[var(--accent-vermilion)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------- TAB 3：模特选角半身照 + 标准化档案 + 发型与发色造型 + 独立手型库 ---------- */}
          {inspectorTab === 'modelHands' && (
            <div className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-5 sm:px-5">
              {/* 模特半身定妆照阵列 */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {isZh ? '试衣模特' : 'Fitting Models'}
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {EDITORIAL_MODELS.length}
                    </span>
                  </div>

                  {/* 半身照 / 胸像特写 构图规范切换 */}
                  <div
                    role="group"
                    aria-label={isZh ? '模特形象照构图' : 'Portrait framing'}
                    className="inline-flex items-center rounded-lg bg-[var(--paper-inset)] p-0.5"
                  >
                    {(
                      [
                        { id: 'halfBody', label: isZh ? '半身照' : 'Half-Body' },
                        { id: 'bust', label: isZh ? '胸像' : 'Bust' },
                      ] as const
                    ).map((item) => {
                      const active = portraitFraming === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPortraitFraming(item.id)}
                          className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                            active
                              ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {EDITORIAL_MODELS.map((baseModel) => {
                    const resolved = applyModelProfileOverrides(
                      baseModel,
                      modelOverridesById[baseModel.id]
                    );
                    const selected = baseModel.id === activeModel.id;
                    const portraitSvg = modelPortraitMap.get(baseModel.id) ?? '';
                    return (
                      <button
                        key={baseModel.id}
                        type="button"
                        onClick={() => setModelId(baseModel.id)}
                        className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          selected
                            ? 'border-[var(--ink-primary)] bg-[var(--paper-surface)]'
                            : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:-translate-y-0.5 hover:border-[var(--paper-rule-strong)]'
                        }`}
                      >
                        <div className="relative flex h-[132px] w-full items-end justify-center overflow-hidden bg-[#F6F2EA] pt-2">
                          <div
                            className="flex h-full w-full items-end justify-center [&>svg]:h-full [&>svg]:w-auto"
                            dangerouslySetInnerHTML={{ __html: portraitSvg }}
                          />
                        </div>
                        <div className="px-3 py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                              {isZh ? resolved.name.zh : resolved.name.en}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                              {resolved.profile.heightCm} cm
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                            {isZh ? resolved.title.zh : resolved.title.en}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 标准化模特档案（Model Profile Comp Card） */}
              <div className="mt-5 border-t border-[var(--paper-rule)] pt-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                      {isZh
                        ? `${activeModel.name.zh} · 模特档案`
                        : `${activeModel.name.en} · Model Profile`}
                    </h3>
                    {hasCustomModelProfile && (
                      <span className="text-[11px] text-[var(--accent-vermilion)]">
                        {isZh ? '已定制' : 'Custom'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {hasCustomModelProfile && (
                      <button
                        type="button"
                        onClick={resetActiveModelOverrides}
                        className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      >
                        {isZh ? '恢复默认' : 'Reset'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setProfileEditorOpen((v) => !v)}
                      className="text-xs font-medium text-[var(--accent-vermilion)] hover:underline"
                    >
                      {profileEditorOpen
                        ? isZh
                          ? '收起体态'
                          : 'Done'
                        : isZh
                          ? '调整骨架/肤色'
                          : 'Frame & Skin'}
                    </button>
                  </div>
                </div>

                {/* 简洁无框 3 行核心档案规格 */}
                <dl className="divide-y divide-[var(--paper-rule)] border-t border-b border-[var(--paper-rule)] text-xs">
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[var(--ink-muted)]">
                      {isZh ? '身高 / 三围' : 'Height / Stats'}
                    </dt>
                    <dd className="font-mono tabular-nums text-[var(--ink-primary)]">
                      {activeModel.profile.heightCm} cm · {activeModel.profile.measurements.bust} /{' '}
                      {activeModel.profile.measurements.waist} /{' '}
                      {activeModel.profile.measurements.hip}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[var(--ink-muted)]">
                      {isZh ? '肩型骨架' : 'Frame'}
                    </dt>
                    <dd className="text-right font-medium text-[var(--ink-primary)]">
                      {isZh ? activeModel.profile.bodyType.zh : activeModel.profile.bodyType.en}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[var(--ink-muted)]">
                      {isZh ? '肤色 / 发型' : 'Tone / Hair'}
                    </dt>
                    <dd className="text-right font-medium text-[var(--ink-primary)]">
                      {isZh
                        ? `${activeModel.profile.skinTone.zh} · ${activeModel.profile.hairStyle.zh}`
                        : `${activeModel.profile.skinTone.en} · ${activeModel.profile.hairStyle.en}`}
                    </dd>
                  </div>
                </dl>

                {/* 骨架与肤色微调区 */}
                {profileEditorOpen && (
                  <div className="mt-3.5 space-y-3 border-b border-[var(--paper-rule)] pb-4">
                    <div>
                      <span className="mb-1.5 block text-[11px] font-medium text-[var(--ink-muted)]">
                        {isZh ? '身型骨架' : 'Body Silhouette'}
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: 'feminine', label: isZh ? '纤细柔美' : 'Slender Feminine' },
                            { id: 'balanced', label: isZh ? '挺阔平衡' : 'Sculpted Balanced' },
                          ] as const
                        ).map((opt) => {
                          const active = activeModel.silhouette === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateActiveModelOverride({ silhouette: opt.id })}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                                  : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--paper-rule-strong)]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="mb-1.5 block text-[11px] font-medium text-[var(--ink-muted)]">
                        {isZh ? '肤色调性' : 'Skin Tone'}
                      </span>
                      <div className="flex items-center gap-2.5">
                        {MODEL_SKIN_PRESETS.map((tone) => {
                          const active = activeModel.skinHex === tone.hex;
                          return (
                            <button
                              key={tone.hex}
                              type="button"
                              title={isZh ? tone.label.zh : tone.label.en}
                              aria-label={isZh ? tone.label.zh : tone.label.en}
                              onClick={() => updateActiveModelOverride({ skinHex: tone.hex })}
                              className={`h-7 w-7 rounded-full border transition-transform ${
                                active
                                  ? 'scale-110 border-[var(--ink-primary)] ring-2 ring-[var(--accent-vermilion)]/35'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: tone.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ==================== 发型与发色造型库（一级直达 · 24 款可换发型 + 8 色发色） ==================== */}
              <div className="mt-5 border-t border-[var(--paper-rule)] pt-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {isZh ? '发型造型' : 'Hairstyle Studio'}
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {TRYON_HAIR_CATALOG.length}
                    </span>
                  </div>
                  {hasCustomHair ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveModelOverride({
                          hairId: baseActiveModel.hairId,
                          hairHex: baseActiveModel.hairHex,
                        })
                      }
                      className="text-xs font-medium text-[var(--accent-vermilion)] hover:underline"
                    >
                      {isZh ? '恢复原配发型' : 'Default Hair'}
                    </button>
                  ) : (
                    <span className="truncate text-[11px] text-[var(--ink-muted)]">
                      {isZh ? activeHairMeta.label.zh : activeHairMeta.label.en}
                    </span>
                  )}
                </div>

                {/* 当前发型领型/风格建议一句话 */}
                <p className="mb-3 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {isZh ? activeHairMeta.stylingCue.zh : activeHairMeta.stylingCue.en}
                </p>

                {/* 发色色板（8 款高定常用发色） */}
                <div className="mb-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--ink-muted)]">
                      {isZh ? '发色' : 'Hair Shade'}
                    </span>
                    <span className="text-[var(--ink-secondary)]">
                      {activeHairShadeMeta
                        ? isZh
                          ? activeHairShadeMeta.label.zh
                          : activeHairShadeMeta.label.en
                        : activeModel.hairHex}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {MODEL_HAIR_COLOR_PRESETS.map((shade) => {
                      const active = activeModel.hairHex === shade.hex;
                      return (
                        <button
                          key={shade.hex}
                          type="button"
                          title={isZh ? shade.label.zh : shade.label.en}
                          aria-label={isZh ? shade.label.zh : shade.label.en}
                          onClick={() => updateActiveModelOverride({ hairHex: shade.hex })}
                          className={`h-6 w-6 rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                            active
                              ? 'scale-110 border-[var(--ink-primary)] ring-2 ring-[var(--accent-vermilion)]/40'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: shade.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 发型分类筛选条 */}
                <div className="mb-3 flex items-center gap-1 overflow-x-auto pb-0.5">
                  {HAIR_CATEGORY_TABS.map((tab) => {
                    const active = hairCategoryFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setHairCategoryFilter(tab.id)}
                        className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          active
                            ? 'bg-[var(--ink-primary)] text-white'
                            : 'bg-[var(--paper-inset)]/70 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {isZh ? tab.label.zh : tab.label.en}
                      </button>
                    );
                  })}
                </div>

                {/* 3 列直观发型 SVG 预览卡片阵列 */}
                <div className="grid grid-cols-3 gap-2">
                  {filteredHairCatalog.map((hair) => {
                    const selected = activeModel.hairId === hair.id;
                    const previewSvg = hairPreviewMap.get(hair.id) ?? '';
                    return (
                      <button
                        key={hair.id}
                        type="button"
                        title={isZh ? hair.stylingCue.zh : hair.stylingCue.en}
                        onClick={() => updateActiveModelOverride({ hairId: hair.id })}
                        className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          selected
                            ? 'border-[var(--accent-vermilion)] bg-[var(--paper-canvas)] ring-1 ring-[var(--accent-vermilion)]/25'
                            : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:-translate-y-0.5 hover:border-[var(--paper-rule-strong)]'
                        }`}
                      >
                        <div className="flex h-[82px] w-full items-center justify-center overflow-hidden bg-[#F6F2EA] pt-1">
                          <div
                            className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-auto"
                            dangerouslySetInnerHTML={{ __html: previewSvg }}
                          />
                        </div>
                        <span
                          className={`block w-full truncate px-1.5 py-1.5 text-[11px] font-medium ${
                            selected ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-primary)]'
                          }`}
                        >
                          {isZh ? hair.label.zh : hair.label.en}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 独立手型库 */}
              <div className="mt-6 border-t border-[var(--paper-rule)] pt-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {isZh ? '手型搭配' : 'Hand Styling'}
                  </h2>
                  {hasCustomHand ? (
                    <button
                      type="button"
                      onClick={() => {
                        setLeftHandOverride('auto');
                        setRightHandOverride('auto');
                      }}
                      className="text-xs font-medium text-[var(--accent-vermilion)] hover:underline"
                    >
                      {isZh ? '恢复随姿态匹配' : 'Follow Pose'}
                    </button>
                  ) : (
                    <span className="text-xs text-[var(--ink-muted)]">
                      {isZh ? '当前随姿态自动匹配' : 'Matched to Pose'}
                    </span>
                  )}
                </div>

                {/* 作用范围切换 */}
                <div className="mb-3 flex items-center gap-1 rounded-lg bg-[var(--paper-inset)] p-0.5">
                  {(
                    [
                      { id: 'both', label: isZh ? '同步双手' : 'Both' },
                      { id: 'left', label: isZh ? '仅左腕' : 'Left Wrist' },
                      { id: 'right', label: isZh ? '仅右腕' : 'Right Wrist' },
                    ] as const
                  ).map((item) => {
                    const active = handTargetSide === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHandTargetSide(item.id)}
                        className={`flex-1 whitespace-nowrap rounded-md py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          active
                            ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {handAssetPreviews.map(({ asset, svg }) => {
                    const selected =
                      handTargetSide === 'left'
                        ? effectiveLeftHandId === asset.id
                        : handTargetSide === 'right'
                          ? effectiveRightHandId === asset.id
                          : effectiveLeftHandId === asset.id && effectiveRightHandId === asset.id;
                    const usedOnOneSide =
                      !selected &&
                      (effectiveLeftHandId === asset.id || effectiveRightHandId === asset.id);

                    return (
                      <button
                        key={asset.id}
                        type="button"
                        title={isZh ? asset.hint.zh : asset.hint.en}
                        onClick={() => handleSelectHandAsset(asset.id)}
                        className={`flex flex-col items-center rounded-xl border px-1.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-vermilion)] ${
                          selected
                            ? 'border-[var(--accent-vermilion)] bg-[var(--paper-canvas)]'
                            : usedOnOneSide
                              ? 'border-[var(--ink-primary)]/45 bg-[var(--paper-canvas)]/60'
                              : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] hover:border-[var(--paper-rule-strong)]'
                        }`}
                      >
                        <div
                          className="flex h-14 w-14 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{ __html: svg }}
                        />
                        <span className="mt-1 line-clamp-1 text-[11px] font-medium text-[var(--ink-primary)]">
                          {isZh ? asset.name.zh : asset.name.en}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 当前生效左右手型说明 + 半身特写直达 */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>
                    {isZh
                      ? `左腕：${effectiveLeftHandMeta.name.zh} · 右腕：${effectiveRightHandMeta.name.zh}`
                      : `Left: ${effectiveLeftHandMeta.name.en} · Right: ${effectiveRightHandMeta.name.en}`}
                  </span>
                  {stageFraming !== 'closeup' && (
                    <button
                      type="button"
                      onClick={() => setStageFraming('closeup')}
                      className="font-medium text-[var(--accent-vermilion)] hover:underline"
                    >
                      {isZh ? '放大查看手部细节' : 'Zoom In'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------- TAB 4：制版平铺裁片图与工艺明细 ---------- */}
          {inspectorTab === 'pattern' && (
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  {isZh ? '平面裁片总览' : 'Flat Pattern Sheet'}
                </h2>
                <span className="text-xs text-[var(--ink-muted)]">
                  {isZh ? activeGarment.fabricLabel.zh : activeGarment.fabricLabel.en}
                </span>
              </div>

              <div className="flex h-[300px] items-center justify-center rounded-xl bg-[#F6F2EA] p-4">
                <div
                  className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-auto"
                  aria-label={isZh ? '服装平面裁片预览' : 'Garment flat pattern preview'}
                  dangerouslySetInnerHTML={{ __html: flatPatternSvg }}
                />
              </div>

              {/* 简洁无框 4 行工艺对照表 */}
              <dl className="mt-5 divide-y divide-[var(--paper-rule)] border-t border-b border-[var(--paper-rule)] text-xs">
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[var(--ink-muted)]">
                    {isZh ? '躯干版型' : 'Bodice'}
                  </dt>
                  <dd className="text-right font-medium text-[var(--ink-primary)]">
                    {isZh ? '贴合肩胸腰胯 · 领型挺括' : 'Tailored torso & structured lapel'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[var(--ink-muted)]">
                    {isZh ? '当前袖型' : 'Sleeve'}
                  </dt>
                  <dd className="text-right font-medium text-[var(--ink-primary)]">
                    {isZh ? activeSleeveMeta.label.zh : activeSleeveMeta.label.en}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[var(--ink-muted)]">
                    {isZh ? '下摆结构' : 'Hem Drape'}
                  </dt>
                  <dd className="text-right font-medium text-[var(--ink-primary)]">
                    {isZh ? '随步态与微风自然垂坠' : 'Stride & breeze responsive'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[var(--ink-muted)]">
                    {isZh ? '五金与工艺' : 'Trim & Hardware'}
                  </dt>
                  <dd className="text-right font-medium text-[var(--ink-primary)]">
                    {isZh ? activeGarment.accentSummary.zh : activeGarment.accentSummary.en}
                  </dd>
                </div>
              </dl>

              {/* 舞台叠层联动快捷切换 */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStageMode(stageMode === 'anchors' ? 'editorial' : 'anchors')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      stageMode === 'anchors'
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
                    }`}
                  >
                    {stageMode === 'anchors'
                      ? isZh
                        ? '隐藏骨架锚点'
                        : 'Hide Rig'
                      : isZh
                        ? '在舞台显示骨架'
                        : 'Show Rig on Stage'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode(stageMode === 'exploded' ? 'editorial' : 'exploded')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      stageMode === 'exploded'
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white'
                        : 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
                    }`}
                  >
                    {stageMode === 'exploded'
                      ? isZh
                        ? '隐藏裁片分区'
                        : 'Hide Blocks'
                      : isZh
                        ? '显示裁片分区'
                        : 'Show Blocks'}
                  </button>
                </div>

                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('core-lab')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] underline decoration-[var(--paper-rule-strong)] underline-offset-4 transition-colors hover:text-[var(--accent-vermilion)]"
                  >
                    <span>{isZh ? '矢量核心' : 'Vector Core'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
