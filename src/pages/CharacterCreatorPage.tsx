import React from 'react';
import { CharacterCreatorWorkspace } from '../features/character-creator';

interface CharacterCreatorPageProps {
  tipVisible: boolean;
  onDismissTip: () => void;
  onRestoreTip?: () => void;
  onExit?: () => void;
}

/**
 * Thin page entry mounting the completely independent CharacterCreatorWorkspace feature.
 */
export const CharacterCreatorPage: React.FC<CharacterCreatorPageProps> = ({
  tipVisible,
  onDismissTip,
  onRestoreTip,
  onExit,
}) => (
  <CharacterCreatorWorkspace
    tipVisible={tipVisible}
    onDismissTip={onDismissTip}
    onRestoreTip={onRestoreTip}
    onExitStudio={onExit}
  />
);
