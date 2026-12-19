import type { CharacterSvgOverrides } from '../lib/character-svg/adapter';
import type { ViewBoxSpec } from './vector-core';

export type PortraitStagePaper = 'archival' | 'ivory' | 'blueprint' | 'stark';

export type PortraitStepKey = 'form' | 'face' | 'hair' | 'wardrobe' | 'props';

export type PortraitFraming = 'headshot' | 'bust' | 'three-quarter' | 'full-body';

export type PortraitEngineKind = 'vector-core' | 'character-svg' | 'dicebear';

export type PortraitStyleId =
  | 'studio-oriental'
  | 'studio-modern'
  | 'notion-color'
  | 'modern'
  | 'neo-chinese'
  | 'notionists'
  | 'open-peeps'
  | 'micah'
  | 'lorelei';

/** Backward-compatible alias for style identifier */
export type PortraitStyleLineage = PortraitStyleId;

export type PortraitRenderMode = 'archival-color' | 'clay-mono' | 'line-sketch';

export type PortraitBodyBuild = 'slender' | 'balanced' | 'athletic' | 'relaxed';

export type ExternalTraitValue = string | string[] | number | boolean;

export type ExternalTraitsMap = Record<string, ExternalTraitValue>;

export type { CharacterSvgOverrides };

export interface PortraitPalette {
  id: string;
  name: string;
  note: string;
  skinBase: string;
  skinShadow: string;
  inkColor: string;
  hairBase: string;
  hairHighlight: string;
  garmentPrimary: string;
  garmentSecondary: string;
  accentColor: string;
  backdropTint: string;
}

export interface PortraitSelections {
  poseId: string;
  headShapeId: string;
  eyesId: string;
  browsId: string;
  noseId: string;
  mouthId: string;
  blushId: string;
  hairBackId: string;
  hairFrontId: string;
  garmentId: string;
  footwearId: string;
  eyewearId: string;
  headwearId: string;
  earJewelryId: string;
  neckwearId: string;
  handPropId: string;
}

export interface PortraitParameters {
  inkWeight: number;
  headTilt: number;
  expressionWarmth: number;
  shadeContrast: number;
  hairVolume: number;
  bodyBuild?: PortraitBodyBuild;
  framing: PortraitFraming;
  paperStock: PortraitStagePaper;
  renderMode?: PortraitRenderMode;
}

export interface IdentityLockConfig {
  lockHeadAndFace: boolean;
  lockHairSilhouette: boolean;
  lockPalette: boolean;
  lockSignatureAccessory: boolean;
  lockWardrobe: boolean;
  lockPoseAndProp: boolean;
}

/**
 * Opt-in temporary working pins in the Atelier when varying parameters
 * on a fixed character. Completely decoupled from Dossier AI Identity Locks.
 */
export interface AtelierPinConfig {
  pinHair: boolean;
  pinWardrobe: boolean;
  pinColorway: boolean;
  pinAccessories: boolean;
  pinPose: boolean;
}

export interface PortraitDnaRecord {
  id: string;
  seed?: string;
  personaKey?: string;
  name: string;
  archetype: string;
  editorialNote: string;
  createdAt: string;
  updatedAt: string;
  isCurated?: boolean;
  lineage?: PortraitStyleId;
  selections: PortraitSelections;
  palette: PortraitPalette;
  parameters: PortraitParameters;
  locks: IdentityLockConfig;
  /** Schema-driven trait overrides for external engine styles (e.g. DiceBear Lorelei / Open Peeps) */
  externalTraits?: ExternalTraitsMap;
  /** Per-trait overrides for Studio Ink character-svg styles (studio-modern / studio-oriental) */
  characterSvgOverrides?: CharacterSvgOverrides;
  viewBox?: ViewBoxSpec;
}

export type AppPageId =
  | 'home'
  | 'lookbook'
  | 'character-creator'
  | 'atelier'
  | 'fitting-room'
  | 'photo-to-vector'
  | 'dossier'
  | 'core-lab';
