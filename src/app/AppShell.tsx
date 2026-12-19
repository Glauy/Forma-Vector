import React, { useState } from 'react';
import { useDismissibleTips } from '../hooks/useDismissibleTips';
import { usePortraitStudio } from '../hooks/usePortraitStudio';
import { getStylePack } from '../data/portrait/styles';
import {
  loadCastFromStorage,
  saveActiveCastId,
  saveCastToStorage,
} from '../features/character-creator/storage';
import type { FigureCharacter } from '../packages/character-data/types';
import { AtelierPage } from '../pages/AtelierPage';
import { CharacterCreatorPage } from '../pages/CharacterCreatorPage';
import { DossierPage } from '../pages/DossierPage';
import { FittingRoomPage } from '../pages/FittingRoomPage';
import { HomePage } from '../pages/HomePage';
import { LookbookPage } from '../pages/LookbookPage';
import { PhotoToVectorPage } from '../pages/PhotoToVectorPage';
import { VectorCoreLabPage } from '../pages/VectorCoreLabPage';
import type { AppPageId, PortraitDnaRecord, PortraitStyleId } from '../types/portrait';
import { SiteShellLayout } from './layouts/SiteShellLayout';

export const AppShell: React.FC = () => {
  const [activePage, setActivePage] = useState<AppPageId>('home');
  const [returnPage, setReturnPage] = useState<AppPageId>('home');
  const studio = usePortraitStudio();
  const tips = useDismissibleTips();

  const handleStartWithStyle = (styleId: PortraitStyleId, seed?: string) => {
    const pack = getStylePack(styleId);
    const matchedLook = seed ? pack.quickLooks.find((l) => l.seed === seed) : pack.quickLooks[0];
    if (matchedLook) {
      studio.applyQuickLook(styleId, matchedLook);
    } else {
      studio.switchStyle(styleId);
      if (seed) {
        studio.rollCharacterInStyle(seed);
      }
    }
    setActivePage('atelier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInAtelier = (record: PortraitDnaRecord) => {
    studio.loadPortraitRecord(record);
    setActivePage('atelier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDossier = (record: PortraitDnaRecord) => {
    studio.loadPortraitRecord(record);
    setActivePage('dossier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: AppPageId) => {
    if (page === 'character-creator' && activePage !== 'character-creator') {
      setReturnPage(activePage);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportRigCharacter = (character: FigureCharacter) => {
    const existing = loadCastFromStorage();
    const nextCast = [character, ...existing.filter((item) => item.id !== character.id)];
    saveCastToStorage(nextCast);
    saveActiveCastId(character.id);
    setReturnPage('photo-to-vector');
    setActivePage('character-creator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePage === 'character-creator') {
    return (
      <CharacterCreatorPage
        tipVisible={tips.isTipVisible('tip-character-creator')}
        onDismissTip={() => tips.dismissTip('tip-character-creator')}
        onRestoreTip={() => tips.restoreTip('tip-character-creator')}
        onExit={() => handleNavigate(returnPage)}
      />
    );
  }

  return (
    <SiteShellLayout
      activePage={activePage}
      onNavigate={handleNavigate}
      onOpenCharacterCreator={() => handleNavigate('character-creator')}
      hasDismissedTips={tips.hasDismissedTips}
      onRestoreTips={tips.restoreAllTips}
    >
      {activePage === 'home' && (
        <HomePage
          savedCount={studio.savedWorks.length}
          tipVisible={tips.isTipVisible('tip-home')}
          onDismissTip={() => tips.dismissTip('tip-home')}
          onOpenCharacterCreator={() => handleNavigate('character-creator')}
          onOpenFittingRoom={() => handleNavigate('fitting-room')}
          onOpenPhotoToVector={() => handleNavigate('photo-to-vector')}
          onOpenStyleDirectory={() => handleNavigate('lookbook')}
          onStartWithStyle={handleStartWithStyle}
          onOpenDossier={() => handleNavigate('dossier')}
          onOpenCoreLab={() => handleNavigate('core-lab')}
        />
      )}

      {activePage === 'lookbook' && (
        <LookbookPage
          savedWorks={studio.savedWorks}
          tipVisible={tips.isTipVisible('tip-lookbook')}
          onDismissTip={() => tips.dismissTip('tip-lookbook')}
          onStartWithStyle={handleStartWithStyle}
          onEditInAtelier={handleOpenInAtelier}
          onViewDossier={handleViewDossier}
          onDeleteSaved={studio.deleteSavedEdition}
        />
      )}

      {activePage === 'atelier' && (
        <AtelierPage
          portrait={studio.activePortrait}
          atelierPins={studio.atelierPins}
          canUndo={studio.canUndo}
          canRedo={studio.canRedo}
          tipVisible={tips.isTipVisible('tip-atelier')}
          onDismissTip={() => tips.dismissTip('tip-atelier')}
          onUpdateSelections={studio.updateSelections}
          onUpdateParameters={studio.updateParameters}
          onUpdatePalette={studio.updatePalette}
          onUpdateExternalTraits={studio.updateExternalTraits}
          onUpdateCharacterSvgOverrides={studio.updateCharacterSvgOverrides}
          onResetOverrides={studio.resetCharacterSvgOverrides}
          onApplyQuickLook={studio.applyQuickLook}
          onUpdateMeta={studio.updateMeta}
          onTogglePin={studio.toggleAtelierPin}
          onClearPins={studio.clearAtelierPins}
          onUndo={studio.undo}
          onRedo={studio.redo}
          onSwitchStyle={studio.switchStyle}
          onRollCharacter={studio.rollCharacterInStyle}
          onVaryParameters={studio.varyParameters}
          onSaveEdition={() => studio.saveCurrentEdition()}
          onOpenDossier={() => handleNavigate('dossier')}
        />
      )}

      {activePage === 'fitting-room' && (
        <FittingRoomPage
          tipVisible={tips.isTipVisible('tip-fitting-room')}
          onDismissTip={() => tips.dismissTip('tip-fitting-room')}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'photo-to-vector' && (
        <PhotoToVectorPage onImportRigCharacter={handleImportRigCharacter} />
      )}

      {activePage === 'dossier' && (
        <DossierPage
          portrait={studio.activePortrait}
          tipVisible={tips.isTipVisible('tip-dossier')}
          onDismissTip={() => tips.dismissTip('tip-dossier')}
          onUpdateLocks={studio.updateLocks}
          onBackToAtelier={() => handleNavigate('atelier')}
        />
      )}

      {activePage === 'core-lab' && (
        <VectorCoreLabPage
          portrait={studio.activePortrait}
          tipVisible={tips.isTipVisible('tip-core-lab')}
          onDismissTip={() => tips.dismissTip('tip-core-lab')}
          onNavigate={handleNavigate}
        />
      )}
    </SiteShellLayout>
  );
};
