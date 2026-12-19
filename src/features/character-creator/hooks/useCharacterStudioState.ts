import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getFlagshipCharacterForEngine,
  getPrimarySubRegionForGroup,
  getRegionDefinition,
  getRegionGroupMeta,
  getStyleOptionMeta,
  REGION_GROUP_MAP,
  REGION_MAP,
} from '../../../packages/character-data';
import {
  applyStyleToCharacter,
  CATEGORY_MANIFEST,
  EMOTION_MACRO_MAP,
  evaluateCharacterCompatibility,
  findPart,
  generateCharacterFromSeed,
  getArtEngineDescriptor,
  getEngineCapabilityContract,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  isStyleSupportedForEngine,
  randomizeSingleCategory,
  resolveArtEngineId,
  resolveSafePoseForEngine,
  smartRandomizeCharacter,
} from '../../../packages/character-engine';
import type { StudioLayoutMode } from '../components/StudioTopBar';
import {
  loadActiveCastId,
  loadCastFromStorage,
  saveActiveCastId,
  saveActiveRegionId,
  saveCastToStorage,
} from '../storage';
import type {
  ArtEngineId,
  BodyPoseId,
  BodySilhouetteId,
  CameraPresetId,
  CategoryId,
  ColorSlotId,
  EmotionMacroId,
  FigureCharacter,
  PoseDescriptor,
  PupilShapeId,
  RegionGroupId,
  RegionId,
  StyleId,
} from '../types';

const MAX_UNDO = 30;
const LAYOUT_MODE_STORAGE_KEY = 'portrait-dna-studio-layout-mode';

function loadInitialLayoutMode(): StudioLayoutMode {
  try {
    const saved = window.localStorage.getItem(LAYOUT_MODE_STORAGE_KEY);
    if (saved === 'studio' || saved === 'canvas') return saved;
    // Migrate legacy 'floating' / 'classic' preferences to deterministic docked studio
    if (saved === 'floating' || saved === 'classic') return 'studio';
  } catch {
    // Ignore storage access failure
  }
  return 'studio';
}

/**
 * 角色创作工作台核心状态机 Hook
 * - 集中管理 Cast 阵容持久化、Undo/Redo 栈、画风/风格/地域/种子/图层联动逻辑；
 * - 对 UI 面板暴露语义化 Action，隔离底层引擎调用细节。
 */
export function useCharacterStudioState(locale: 'en' | 'zh') {
  const [cast, setCast] = useState<FigureCharacter[]>(loadCastFromStorage);
  const [activeId, setActiveId] = useState<string>(() => loadActiveCastId(loadCastFromStorage()));
  const [past, setPast] = useState<FigureCharacter[]>([]);
  const [future, setFuture] = useState<FigureCharacter[]>([]);

  const [layoutMode, setLayoutMode] = useState<StudioLayoutMode>(loadInitialLayoutMode);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(true);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(true);

  const [activeCategory, setActiveCategory] = useState<CategoryId>('outerwear');
  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(null);
  const [camera, setCamera] = useState<CameraPresetId>('full');
  const [autoFocus, setAutoFocus] = useState(true);
  const [lockedCategories, setLockedCategories] = useState<Set<CategoryId>>(() => new Set());
  const [subRegionScope, setSubRegionScope] = useState<'all' | RegionId>('all');
  const [doneMode, setDoneMode] = useState(false);

  const [showGuides, setShowGuides] = useState(false);
  const [transparentBg, setTransparentBg] = useState(false);
  const [castOpen, setCastOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const layerRowRefs = useRef<Partial<Record<CategoryId, HTMLDivElement | null>>>({});
  const lastActiveByEngineRef = useRef<Partial<Record<ArtEngineId, string>>>({});

  const activeCharacter = cast.find((c) => c.id === activeId) ?? cast[0];
  const activeEngineId = resolveArtEngineId(activeCharacter.artEngine);
  const activeEngineMeta = getArtEngineDescriptor(activeEngineId);

  const [seedInput, setSeedInput] = useState<string>(() => activeCharacter.seed ?? '');

  useEffect(() => {
    lastActiveByEngineRef.current[activeEngineId] = activeCharacter.id;
  }, [activeEngineId, activeCharacter.id]);

  useEffect(() => {
    setSeedInput(activeCharacter.seed ?? '');
  }, [activeCharacter.id, activeCharacter.seed]);

  useEffect(() => {
    saveCastToStorage(cast);
  }, [cast]);

  useEffect(() => {
    saveActiveCastId(activeCharacter.id);
    saveActiveRegionId(activeCharacter.regionId);
  }, [activeCharacter.id, activeCharacter.regionId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LAYOUT_MODE_STORAGE_KEY, layoutMode);
    } catch {
      // Ignore storage access failure
    }
  }, [layoutMode]);

  const commitCharacter = (updater: (prev: FigureCharacter) => FigureCharacter) => {
    setPast((h) => [...h.slice(-(MAX_UNDO - 1)), activeCharacter]);
    setFuture([]);
    setCast((prevCast) =>
      prevCast.map((item) =>
        item.id === activeCharacter.id
          ? { ...updater(item), updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const updateActiveMeta = (patch: Partial<Pick<FigureCharacter, 'name' | 'role'>>) => {
    setCast((prev) =>
      prev.map((c) => (c.id === activeCharacter.id ? { ...c, ...patch } : c))
    );
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((h) => h.slice(0, -1));
    setFuture((f) => [activeCharacter, ...f]);
    setCast((prevCast) => prevCast.map((item) => (item.id === activeCharacter.id ? prev : item)));
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((h) => [...h, activeCharacter]);
    setCast((prevCast) => prevCast.map((item) => (item.id === activeCharacter.id ? next : item)));
  };

  const handleSelectCategory = (cat: CategoryId, scrollLeftIntoView = false) => {
    setActiveCategory(cat);
    if (autoFocus) {
      setCamera(CATEGORY_MANIFEST[cat].camera);
    }
    if (scrollLeftIntoView) {
      window.requestAnimationFrame(() => {
        layerRowRefs.current[cat]?.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth',
        });
      });
    }
  };

  const handleSelectLayoutMode = (mode: StudioLayoutMode) => {
    setLayoutMode(mode);
    if (mode === 'studio') {
      setLeftDrawerOpen(true);
      setRightDrawerOpen(true);
    }
  };

  const handleClickCanvasLayer = (cat: CategoryId) => {
    if (layoutMode === 'canvas') {
      setLayoutMode('studio');
      setRightDrawerOpen(true);
    } else if (!rightDrawerOpen) {
      setRightDrawerOpen(true);
    }
    handleSelectCategory(cat, true);
  };

  const handleToggleLock = (cat: CategoryId) => {
    setLockedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleClearLayer = (cat: CategoryId) => {
    if (!CATEGORY_MANIFEST[cat].allowNone) return;
    commitCharacter((prev) => ({
      ...prev,
      parts: { ...prev.parts, [cat]: 'none' },
    }));
  };

  const handleApplySeed = (seedValue: string) => {
    const trimmed = seedValue.trim();
    if (!trimmed) return;
    setHoveredCategory(null);
    commitCharacter((prev) =>
      generateCharacterFromSeed(prev, trimmed, lockedCategories, {
        group: prev.regionGroup,
        subRegionId: subRegionScope,
        styleId: prev.styleId,
      })
    );
  };

  const handleSelectPart = (partId: string) => {
    commitCharacter((prev) => {
      const nextParts = { ...prev.parts };
      if (activeCategory === 'silhouette') {
        nextParts.silhouette = partId as BodySilhouetteId;
      } else if (activeCategory === 'pose') {
        nextParts.pose = partId as BodyPoseId;
      } else if (activeCategory === 'emotion') {
        const macro = EMOTION_MACRO_MAP[partId as EmotionMacroId];
        if (macro) {
          nextParts.emotion = macro.id;
          nextParts.eyes = macro.eyes;
          nextParts.brows = macro.brows;
          nextParts.mouth = macro.mouth;
        }
      } else {
        (nextParts as Record<string, string>)[activeCategory] = partId;
      }
      // 角色形象一致性保护：切换到女性体型/女性发型/裙装等明确女性特征时，自动清除残留胡须
      if (
        activeCategory !== 'cheek' &&
        isFacialHairPart(nextParts.cheek) &&
        !isFacialHairAllowedForParts(nextParts)
      ) {
        nextParts.cheek = 'none';
      }
      return {
        ...prev,
        ...(activeCategory === 'pose' ? { customPose: null } : {}),
        parts: nextParts,
      };
    });
  };

  const handleChangeColor = (slot: ColorSlotId, hex: string) => {
    commitCharacter((prev) => ({
      ...prev,
      colors: { ...prev.colors, [slot]: hex },
    }));
  };

  const handleChangePupilShape = (pupilShape: PupilShapeId) => {
    commitCharacter((prev) => ({
      ...prev,
      parts: { ...prev.parts, pupilShape },
    }));
  };

  const handleApplyCompatibilityFix = (patch: Partial<FigureCharacter['parts']>) => {
    commitCharacter((prev) => ({
      ...prev,
      parts: { ...prev.parts, ...patch },
    }));
  };

  const handleSelectPresetPose = (poseId: BodyPoseId) => {
    commitCharacter((prev) => ({
      ...prev,
      customPose: null,
      parts: { ...prev.parts, pose: poseId },
    }));
  };

  const handleApplyCustomPose = (descriptor: PoseDescriptor) => {
    commitCharacter((prev) => {
      const contract = getEngineCapabilityContract(resolveArtEngineId(prev.artEngine));
      if (!contract.supportsCustomPoseRig) {
        return { ...prev, customPose: null };
      }
      return {
        ...prev,
        customPose: descriptor,
      };
    });
  };

  const handleClearCustomPose = () => {
    commitCharacter((prev) => ({
      ...prev,
      customPose: null,
    }));
  };

  const handleNewCleanCharacter = () => {
    setHoveredCategory(null);
    setCamera('full');
    if (!activeEngineMeta.supportsRegionSelector) {
      const flagship = getFlagshipCharacterForEngine(activeEngineId);
      commitCharacter((prev) => ({
        ...flagship,
        id: prev.id,
        customPose: null,
        updatedAt: new Date().toISOString(),
      }));
      return;
    }
    const region = getRegionDefinition(activeCharacter.regionId);
    commitCharacter((prev) =>
      applyStyleToCharacter(
        {
          ...prev,
          seed: `${prev.regionId}-clean`,
          headScale: 1,
          headTilt: 0,
          customPose: null,
          parts: { ...region.cleanBaseParts },
          colors: { ...region.cleanBaseColors },
        },
        prev.styleId
      )
    );
  };

  const handleSmartRandomize = () => {
    commitCharacter((prev) =>
      smartRandomizeCharacter(prev, lockedCategories, {
        group: prev.regionGroup,
        subRegionId: subRegionScope,
        styleId: prev.styleId,
      })
    );
  };

  const handleSelectGroup = (groupId: RegionGroupId) => {
    setSubRegionScope('all');
    const primary = getPrimarySubRegionForGroup(groupId);
    commitCharacter((prev) => ({
      ...prev,
      regionGroup: groupId,
      regionId: prev.regionGroup === groupId ? prev.regionId : primary.id,
    }));
  };

  const handleSelectSubRegion = (scope: 'all' | RegionId) => {
    setSubRegionScope(scope);
    if (scope !== 'all') {
      commitCharacter((prev) => ({
        ...prev,
        regionId: scope,
      }));
    }
  };

  const handleSelectStyle = (styleId: StyleId) => {
    if (!isStyleSupportedForEngine(activeEngineId, styleId)) return;
    setHoveredCategory(null);
    commitCharacter((prev) => applyStyleToCharacter(prev, styleId, lockedCategories));
  };

  const handleRollInRegion = () => {
    handleSmartRandomize();
  };

  const handleSelectArtEngine = (engineId: ArtEngineId) => {
    if (engineId === activeEngineId) return;
    lastActiveByEngineRef.current[activeEngineId] = activeCharacter.id;
    setHoveredCategory(null);
    setCamera('full');
    setSubRegionScope('all');
    setPast([]);
    setFuture([]);

    // 切换到目标画风独立的当前角色（若不存在则按其旗舰原型初始化）
    const rememberedId = lastActiveByEngineRef.current[engineId];
    const rememberedChar = rememberedId
      ? cast.find((c) => c.id === rememberedId && resolveArtEngineId(c.artEngine) === engineId)
      : undefined;
    const existingForEngine =
      rememberedChar ?? cast.find((c) => resolveArtEngineId(c.artEngine) === engineId);

    if (existingForEngine) {
      setActiveId(existingForEngine.id);
      return;
    }

    const flagship = getFlagshipCharacterForEngine(engineId);
    const created: FigureCharacter = {
      ...flagship,
      id: `${flagship.id}-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setCast((prev) => [created, ...prev]);
    setActiveId(created.id);
  };

  const handleApplyRegionalPreset = (preset: FigureCharacter) => {
    setHoveredCategory(null);
    setCamera('full');
    commitCharacter((prev) => {
      const targetEngine = resolveArtEngineId(preset.artEngine ?? prev.artEngine);
      const contract = getEngineCapabilityContract(targetEngine);
      const safePose = resolveSafePoseForEngine(
        targetEngine,
        preset.parts.pose,
        preset.parts.prop !== 'none'
      );
      return {
        ...prev,
        artEngine: targetEngine,
        seed: preset.seed,
        regionGroup: preset.regionGroup,
        regionId: preset.regionId,
        styleId: preset.styleId,
        name: preset.name,
        role: preset.role,
        headScale: preset.headScale,
        headTilt: preset.headTilt,
        customPose: contract.supportsCustomPoseRig ? (preset.customPose ?? null) : null,
        parts: { ...preset.parts, pose: safePose },
        colors: { ...preset.colors },
      };
    });
  };

  const handleRandomizeActiveCategory = () => {
    commitCharacter((prev) => randomizeSingleCategory(prev, activeCategory));
  };

  const handleCreateNewCastMember = (
    groupOverride?: RegionGroupId,
    subOverride?: RegionId | 'all',
    styleOverride?: StyleId,
    engineOverride?: ArtEngineId
  ) => {
    const targetEngine = engineOverride ?? activeEngineId;
    const targetEngineMeta = getArtEngineDescriptor(targetEngine);
    const targetGroup = groupOverride ?? activeCharacter.regionGroup;
    const requestedStyle = styleOverride ?? activeCharacter.styleId;
    const targetStyle: StyleId = isStyleSupportedForEngine(targetEngine, requestedStyle)
      ? requestedStyle
      : 'all';
    const seedBase = targetEngineMeta.supportsRegionSelector
      ? { ...activeCharacter, artEngine: targetEngine }
      : getFlagshipCharacterForEngine(targetEngine);

    const base = smartRandomizeCharacter(seedBase, new Set(), {
      group: targetGroup,
      subRegionId: subOverride ?? 'all',
      styleId: targetStyle,
    });
    const groupMeta = getRegionGroupMeta(targetGroup);
    const subMeta = REGION_MAP[base.regionId];
    const styleMeta = getStyleOptionMeta(targetStyle);
    const nextNum = cast.length + 1;
    const regionPart =
      targetGroup === 'china' && subMeta
        ? `${groupMeta.shortLabel[locale]} · ${subMeta.shortLabel[locale]}`
        : groupMeta.shortLabel[locale];

    const createdName = targetEngineMeta.supportsRegionSelector
      ? targetStyle !== 'all'
        ? locale === 'zh'
          ? `${groupMeta.shortLabel.zh} × ${styleMeta.shortLabel.zh} ${nextNum}`
          : `${groupMeta.shortLabel.en} × ${styleMeta.shortLabel.en} ${nextNum}`
        : locale === 'zh'
          ? `${groupMeta.shortLabel.zh}人物 ${nextNum}`
          : `${groupMeta.shortLabel.en} ${nextNum}`
      : targetStyle !== 'all'
        ? locale === 'zh'
          ? `${targetEngineMeta.shortLabel.zh} · ${styleMeta.shortLabel.zh} ${nextNum}`
          : `${targetEngineMeta.shortLabel.en} · ${styleMeta.shortLabel.en} ${nextNum}`
        : locale === 'zh'
          ? `${targetEngineMeta.shortLabel.zh}角色 ${nextNum}`
          : `${targetEngineMeta.shortLabel.en} ${nextNum}`;

    const createdRole = targetEngineMeta.supportsRegionSelector
      ? targetStyle !== 'all'
        ? `${regionPart} × ${styleMeta.label[locale]}`
        : regionPart
      : targetStyle !== 'all'
        ? `${targetEngineMeta.label[locale]} · ${styleMeta.label[locale]}`
        : targetEngineMeta.label[locale];

    const created: FigureCharacter = {
      ...base,
      artEngine: targetEngine,
      id: `cast-${Date.now()}`,
      name: createdName,
      role: createdRole,
      updatedAt: new Date().toISOString(),
    };
    setCast((prev) => [created, ...prev]);
    setActiveId(created.id);
    setSubRegionScope(subOverride && subOverride !== 'all' ? subOverride : 'all');
    setPast([]);
    setFuture([]);
    setCastOpen(false);
    setDoneMode(false);
    setCamera('full');
  };

  const handleSaveSnapshotToCast = () => {
    const snapshot: FigureCharacter = {
      ...activeCharacter,
      id: `cast-${Date.now()}`,
      name: `${activeCharacter.name} #${cast.length + 1}`,
      parts: { ...activeCharacter.parts },
      colors: { ...activeCharacter.colors },
      updatedAt: new Date().toISOString(),
    };
    setCast((prev) => [snapshot, ...prev]);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSelectCastMember = (id: string) => {
    setActiveId(id);
    setSubRegionScope('all');
    setPast([]);
    setFuture([]);
    setDoneMode(false);
    setCamera('full');
  };

  const handleDuplicateCastMember = (id: string) => {
    const source = cast.find((c) => c.id === id);
    if (!source) return;
    const copy: FigureCharacter = {
      ...source,
      id: `cast-${Date.now()}`,
      name: `${source.name} (Copy)`,
      parts: { ...source.parts },
      colors: { ...source.colors },
      updatedAt: new Date().toISOString(),
    };
    setCast((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    setPast([]);
    setFuture([]);
  };

  const handleDeleteCastMember = (id: string) => {
    if (cast.length <= 1) return;
    const remaining = cast.filter((c) => c.id !== id);
    setCast(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
      setPast([]);
      setFuture([]);
    }
  };

  const compatibilityReport = useMemo(
    () => evaluateCharacterCompatibility(activeCharacter),
    [activeCharacter]
  );

  const activeCategoryIssues = useMemo(
    () =>
      compatibilityReport.issues.filter(
        (issue) =>
          issue.category === activeCategory || issue.relatedCategory === activeCategory
      ),
    [compatibilityReport.issues, activeCategory]
  );

  const contextBadgeText = activeEngineMeta.supportsRegionSelector
    ? `${REGION_GROUP_MAP[activeCharacter.regionGroup]?.shortLabel[locale] ?? ''}${
        activeCharacter.regionGroup === 'china' && REGION_MAP[activeCharacter.regionId]
          ? ` · ${REGION_MAP[activeCharacter.regionId].shortLabel[locale]}`
          : ''
      }${
        activeCharacter.styleId !== 'all'
          ? ` · ${getStyleOptionMeta(activeCharacter.styleId).shortLabel[locale]}`
          : ''
      }`
    : activeCharacter.styleId !== 'all'
      ? getStyleOptionMeta(activeCharacter.styleId).shortLabel[locale]
      : activeEngineMeta.proportionsBadge[locale];

  const equippedLayerSummary: Array<{ category: string; catLabel: string; partLabel: string }> = [
    ...(activeCharacter.seed
      ? [
          {
            category: 'seed',
            catLabel: locale === 'zh' ? '生成种子 Seed' : 'Seed',
            partLabel: `#${activeCharacter.seed}`,
          },
        ]
      : []),
    ...((
      [
        'hair',
        'outerwear',
        'innerTop',
        'bottoms',
        'shoes',
        'eyewear',
        'headwear',
        'neckBag',
        'prop',
      ] as CategoryId[]
    )
      .map((cat) => {
        const partId = activeCharacter.parts[cat];
        if (!partId || partId === 'none') return null;
        const part = findPart(cat, partId);
        if (!part) return null;
        return {
          category: cat,
          catLabel: CATEGORY_MANIFEST[cat].label[locale],
          partLabel: part.label[locale],
        };
      })
      .filter(Boolean) as Array<{ category: string; catLabel: string; partLabel: string }>),
  ];

  return {
    cast,
    activeCharacter,
    activeEngineId,
    activeEngineMeta,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    layoutMode,
    setLayoutMode: handleSelectLayoutMode,
    leftDrawerOpen,
    setLeftDrawerOpen,
    rightDrawerOpen,
    setRightDrawerOpen,
    activeCategory,
    hoveredCategory,
    setHoveredCategory,
    camera,
    setCamera,
    autoFocus,
    setAutoFocus,
    lockedCategories,
    subRegionScope,
    doneMode,
    setDoneMode,
    showGuides,
    setShowGuides,
    transparentBg,
    setTransparentBg,
    castOpen,
    setCastOpen,
    savedNotice,
    seedInput,
    setSeedInput,
    layerRowRefs,
    activeCategoryIssues,
    contextBadgeText,
    equippedLayerSummary,
    commitCharacter,
    updateActiveMeta,
    handleUndo,
    handleRedo,
    handleSelectCategory,
    handleClickCanvasLayer,
    handleToggleLock,
    handleClearLayer,
    handleApplySeed,
    handleSelectPart,
    handleChangeColor,
    handleChangePupilShape,
    handleApplyCompatibilityFix,
    handleSelectPresetPose,
    handleApplyCustomPose,
    handleClearCustomPose,
    handleNewCleanCharacter,
    handleSmartRandomize,
    handleSelectGroup,
    handleSelectSubRegion,
    handleSelectStyle,
    handleRollInRegion,
    handleSelectArtEngine,
    handleApplyRegionalPreset,
    handleRandomizeActiveCategory,
    handleCreateNewCastMember,
    handleSaveSnapshotToCast,
    handleSelectCastMember,
    handleDuplicateCastMember,
    handleDeleteCastMember,
  };
}
