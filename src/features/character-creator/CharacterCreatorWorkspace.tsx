import React from 'react';
import { ImmersiveStudioLayout } from '../../app/layouts/ImmersiveStudioLayout';
import { DismissibleTipBar } from '../../components/DismissibleTipBar';
import { useI18n } from '../../hooks/useI18n';
import { CastDrawer } from './components/CastDrawer';
import { CharacterStage } from './components/CharacterStage';
import { LayerStackSidebar } from './components/LayerStackSidebar';
import { PartCustomizerDrawer } from './components/PartCustomizerDrawer';
import { ShowcaseSummaryPanel } from './components/ShowcaseSummaryPanel';
import { StudioTopBar } from './components/StudioTopBar';
import { useCharacterExport } from './hooks/useCharacterExport';
import { useCharacterStudioState } from './hooks/useCharacterStudioState';

interface CharacterCreatorWorkspaceProps {
  tipVisible: boolean;
  onDismissTip: () => void;
  onRestoreTip?: () => void;
  onExitStudio?: () => void;
}

/**
 * 独立角色创作工作台编排容器（Thin Orchestrator）
 * - 状态流与历史栈委托给 `useCharacterStudioState`，导出能力委托给 `useCharacterExport`；
 * - 采用严格对接（Docked）的三栏工作区与专注画布（Focus Canvas）模式，彻底消除浮层遮挡与悬停跳变；
 * - 支持成品展示与多格式导出视图（doneMode）。
 */
export const CharacterCreatorWorkspace: React.FC<CharacterCreatorWorkspaceProps> = ({
  tipVisible,
  onDismissTip,
  onRestoreTip,
  onExitStudio,
}) => {
  const { locale } = useI18n();
  const studio = useCharacterStudioState(locale);
  const exporter = useCharacterExport({
    activeCharacter: studio.activeCharacter,
    activeEngineMeta: studio.activeEngineMeta,
    transparentBg: studio.transparentBg,
  });

  const handleToggleSharedTip = () => {
    if (tipVisible) {
      onDismissTip();
    } else if (onRestoreTip) {
      onRestoreTip();
    }
  };

  const showLeftPanel = studio.layoutMode === 'studio' && studio.leftDrawerOpen;
  const showRightPanel = studio.layoutMode === 'studio' && studio.rightDrawerOpen;

  const studioHeaderNode = (
    <StudioTopBar
      characterName={studio.activeCharacter.name}
      activeCharacterId={studio.activeCharacter.id}
      activeSeed={studio.activeCharacter.seed}
      onChangeName={(name) => studio.updateActiveMeta({ name })}
      castCount={studio.cast.length}
      onOpenCast={() => studio.setCastOpen(true)}
      activeEngineId={studio.activeEngineId}
      onSelectEngine={studio.handleSelectArtEngine}
      activeGroupId={studio.activeCharacter.regionGroup}
      subRegionScope={studio.subRegionScope}
      activeStyleId={studio.activeCharacter.styleId}
      onSelectGroup={studio.handleSelectGroup}
      onSelectSubRegion={studio.handleSelectSubRegion}
      onSelectStyle={studio.handleSelectStyle}
      onApplyPreset={studio.handleApplyRegionalPreset}
      onRollInRegion={studio.handleRollInRegion}
      layoutMode={studio.layoutMode}
      onChangeLayoutMode={studio.setLayoutMode}
      canUndo={studio.canUndo}
      canRedo={studio.canRedo}
      onUndo={studio.handleUndo}
      onRedo={studio.handleRedo}
      onExportSvg={exporter.handleExportSvg}
      onExportPng={exporter.handleExportPng}
      exportingPng={exporter.exportingPng}
      doneMode={studio.doneMode}
      tipVisible={tipVisible}
      onToggleTip={handleToggleSharedTip}
      onExitStudio={onExitStudio}
    />
  );

  const studioTipNode = (
    <DismissibleTipBar
      visible={tipVisible}
      containerClassName="max-w-[1680px] px-3 sm:px-5"
      title={
        locale === 'zh'
          ? '角色创作台 · 双驱动架构 × 6 套独立画风体系'
          : 'Character Creator · Dual Architecture × 6 Independent Art Styles'
      }
      description={
        locale === 'zh'
          ? '时装插画与二次元采用「高精穿搭版型驱动」，锁定 3 个由设计师按肩腰锚点标定的零穿模招牌站姿；手绘墨线、经典清线、扁平几何与都市漫志采用「整身模板 / 动态骨骼驱动」，内置 5–7 种代表造型，并开放独立的「姿态实验室」用于参考图提姿与关节微调实验。'
          : 'Editorial Fashion & Anime use Curated Tailoring (locked to 3 zero-clipping signature poses); Ink Comic, Ligne Claire, Flat Vector & City-Pop use Template/Skeletal rigs with 5–7 native poses plus an isolated Pose Lab for reference extraction & joint experiments.'
      }
      onDismiss={onDismissTip}
    />
  );

  const handleToggleLeftFromStage = () => {
    if (studio.layoutMode === 'canvas') {
      studio.setLayoutMode('studio');
      studio.setLeftDrawerOpen(true);
      studio.setRightDrawerOpen(false);
    } else {
      studio.setLeftDrawerOpen(true);
    }
  };

  const handleToggleRightFromStage = () => {
    if (studio.layoutMode === 'canvas') {
      studio.setLayoutMode('studio');
      studio.setRightDrawerOpen(true);
      studio.setLeftDrawerOpen(false);
    } else {
      studio.setRightDrawerOpen(true);
    }
  };

  return (
    <ImmersiveStudioLayout header={studioHeaderNode} subBanner={studioTipNode}>
      <div className="mx-auto w-full max-w-[1680px] flex-1 min-h-0 flex flex-col px-3 sm:px-5 py-2.5">
        {studio.doneMode ? (
          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="mx-auto mt-3 grid max-w-[1000px] grid-cols-1 gap-6 md:grid-cols-12 items-start pb-6">
              <section className="md:col-span-7 min-w-0">
                <CharacterStage
                  character={studio.activeCharacter}
                  camera="full"
                  onChangeCamera={studio.setCamera}
                  activeCategory={studio.activeCategory}
                  hoveredCategory={null}
                  onHoverCategory={studio.setHoveredCategory}
                  onClickLayer={studio.handleClickCanvasLayer}
                  doneMode={true}
                  onNewCharacter={studio.handleNewCleanCharacter}
                  onRandomize={studio.handleSmartRandomize}
                  onToggleDoneMode={() => studio.setDoneMode(false)}
                  lockedCount={studio.lockedCategories.size}
                  showGuides={false}
                  onToggleGuides={() => studio.setShowGuides((v) => !v)}
                  transparentBg={studio.transparentBg}
                  onToggleTransparent={() => studio.setTransparentBg((v) => !v)}
                  onChangeSkinColor={(hex) => studio.handleChangeColor('skin', hex)}
                  onChangeHeadScale={(headScale) =>
                    studio.commitCharacter((prev) => ({ ...prev, headScale }))
                  }
                  onChangeHeadTilt={(headTilt) =>
                    studio.commitCharacter((prev) => ({ ...prev, headTilt }))
                  }
                />
              </section>

              <ShowcaseSummaryPanel
                locale={locale}
                activeCharacter={studio.activeCharacter}
                activeEngineMeta={studio.activeEngineMeta}
                contextBadgeText={studio.contextBadgeText}
                equippedLayerSummary={studio.equippedLayerSummary}
                exportingPng={exporter.exportingPng}
                copiedMode={exporter.copiedMode}
                savedNotice={studio.savedNotice}
                onChangeRole={(role) => studio.updateActiveMeta({ role })}
                onExportSvg={exporter.handleExportSvg}
                onExportPng={exporter.handleExportPng}
                onCopyText={exporter.handleCopyText}
                onSaveSnapshotToCast={studio.handleSaveSnapshotToCast}
                onBackToEditor={() => studio.setDoneMode(false)}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-3 lg:flex-1 lg:min-h-0 items-stretch">
            {showLeftPanel && (
              <div className="order-2 lg:order-1 w-full lg:w-[236px] xl:w-[252px] shrink-0 lg:h-full lg:min-h-0">
                <LayerStackSidebar
                  locale={locale}
                  activeCharacter={studio.activeCharacter}
                  activeEngineId={studio.activeEngineId}
                  activeCategory={studio.activeCategory}
                  hoveredCategory={studio.hoveredCategory}
                  lockedCategories={studio.lockedCategories}
                  autoFocus={studio.autoFocus}
                  seedInput={studio.seedInput}
                  layerRowRefs={studio.layerRowRefs}
                  onChangeSeedInput={studio.setSeedInput}
                  onApplySeed={studio.handleApplySeed}
                  onSmartRandomize={studio.handleSmartRandomize}
                  onToggleAutoFocus={() => studio.setAutoFocus((v) => !v)}
                  onCloseDrawer={() => studio.setLeftDrawerOpen(false)}
                  onSelectCategory={studio.handleSelectCategory}
                  onHoverCategory={studio.setHoveredCategory}
                  onClearLayer={studio.handleClearLayer}
                  onToggleLock={studio.handleToggleLock}
                />
              </div>
            )}

            <section className="order-1 lg:order-2 flex-1 min-w-0 lg:h-full lg:min-h-0">
              <CharacterStage
                character={studio.activeCharacter}
                camera={studio.camera}
                onChangeCamera={studio.setCamera}
                activeCategory={studio.activeCategory}
                hoveredCategory={studio.hoveredCategory}
                onHoverCategory={studio.setHoveredCategory}
                onClickLayer={studio.handleClickCanvasLayer}
                doneMode={false}
                onNewCharacter={studio.handleNewCleanCharacter}
                onRandomize={studio.handleSmartRandomize}
                onToggleDoneMode={() => {
                  studio.setHoveredCategory(null);
                  studio.setDoneMode(true);
                }}
                lockedCount={studio.lockedCategories.size}
                showGuides={studio.showGuides}
                onToggleGuides={() => studio.setShowGuides((v) => !v)}
                transparentBg={studio.transparentBg}
                onToggleTransparent={() => studio.setTransparentBg((v) => !v)}
                onChangeSkinColor={(hex) => studio.handleChangeColor('skin', hex)}
                onChangeHeadScale={(headScale) =>
                  studio.commitCharacter((prev) => ({ ...prev, headScale }))
                }
                onChangeHeadTilt={(headTilt) =>
                  studio.commitCharacter((prev) => ({ ...prev, headTilt }))
                }
                leftDrawerOpen={showLeftPanel}
                onToggleLeftDrawer={handleToggleLeftFromStage}
                rightDrawerOpen={showRightPanel}
                onToggleRightDrawer={handleToggleRightFromStage}
              />
            </section>

            {showRightPanel && (
              <div className="order-3 w-full lg:w-[344px] xl:w-[404px] shrink-0 lg:h-full lg:min-h-0">
                <PartCustomizerDrawer
                  locale={locale}
                  activeCharacter={studio.activeCharacter}
                  activeEngineId={studio.activeEngineId}
                  activeCategory={studio.activeCategory}
                  isLocked={studio.lockedCategories.has(studio.activeCategory)}
                  subRegionScope={studio.subRegionScope}
                  activeCategoryIssues={studio.activeCategoryIssues}
                  onCloseDrawer={() => studio.setRightDrawerOpen(false)}
                  onClearLayer={studio.handleClearLayer}
                  onToggleLock={studio.handleToggleLock}
                  onRandomizeActiveCategory={studio.handleRandomizeActiveCategory}
                  onChangeColor={studio.handleChangeColor}
                  onChangePupilShape={studio.handleChangePupilShape}
                  onApplyCompatibilityFix={studio.handleApplyCompatibilityFix}
                  onSelectPart={studio.handleSelectPart}
                  onSelectPresetPose={studio.handleSelectPresetPose}
                  onApplyCustomPose={studio.handleApplyCustomPose}
                  onClearCustomPose={studio.handleClearCustomPose}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <CastDrawer
        open={studio.castOpen}
        cast={studio.cast}
        activeId={studio.activeCharacter.id}
        activeEngineId={studio.activeEngineId}
        activeGroupId={studio.activeCharacter.regionGroup}
        activeStyleId={studio.activeCharacter.styleId}
        onClose={() => studio.setCastOpen(false)}
        onSelect={studio.handleSelectCastMember}
        onCreateNew={studio.handleCreateNewCastMember}
        onDuplicate={studio.handleDuplicateCastMember}
        onDelete={studio.handleDeleteCastMember}
      />
    </ImmersiveStudioLayout>
  );
};
