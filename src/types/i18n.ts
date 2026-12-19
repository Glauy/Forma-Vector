export type Locale = 'en' | 'zh';

export interface LocalizedText {
  en: string;
  zh: string;
}

export interface CommonMessages {
  brandName: string;
  nav: {
    home: string;
    lookbook: string;
    characterCreator: string;
    atelier: string;
    fittingRoom: string;
    photoToVector: string;
    specsCore: string;
    dossier: string;
    coreLab: string;
  };
  actions: {
    openCharacterCreator: string;
    dismissTip: string;
    restoreTips: string;
    toggleLanguage: string;
    copy: string;
    copied: string;
    undo: string;
    redo: string;
  };
  footer: {
    tagline: string;
    coreLabLink: string;
  };
}

export interface LookbookMessages {
  tipTitle: string;
  tipDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  startInAtelier: string;
  exploreVectorCore: string;
  sectionTitle: string;
  sectionSubtitle: string;
  filters: {
    all: string;
    curated: string;
    modern: string;
    neoChinese: string;
    plugins: string;
    saved: string;
  };
  previewFramingLabel: string;
  previewFramingDefault: string;
  previewRenderModeLabel: string;
  previewRenderModeDefault: string;
  emptyTitle: string;
  emptySubtitle: string;
  openAtelier: string;
  inkUnit: string;
  editInAtelier: string;
  constraintDossier: string;
  deleteEditionAria: string;
}

export interface AtelierMessages {
  tipTitle: string;
  tipDescription: string;
  styleLabel: string;
  styleSwitchHint: string;
  seedLabel: string;
  seedReplay: string;
  seedReplayHint: string;
  seedCopyAria: string;
  newCharacter: string;
  newCharacterHint: string;
  varyParameters: string;
  varyParametersHint: string;
  nameAria: string;
  roleAria: string;
  anchorsToggle: string;
  checkerboardToggle: string;
  saveEdition: string;
  saved: string;
  pinToggleAria: string;
  pinnedLabel: string;
  unpinnedLabel: string;
  pinnedStatusTemplate: string;
  clearPins: string;
  faceFixedNotice: string;
  styleFilterCurated: string;
  styleFilterAll: string;
  headAngleStripTitle: string;
  framing: {
    headshot: string;
    bust: string;
    'three-quarter': string;
    'full-body': string;
  };
  paper: {
    archival: string;
    ivory: string;
    blueprint: string;
    stark: string;
  };
  renderMode: {
    'archival-color': string;
    'clay-mono': string;
    'line-sketch': string;
  };
  drawFragmentsCount: string;
  activeAnchorsCount: string;
  assemblerTooltip: string;
  steps: {
    form: string;
    face: string;
    hair: string;
    wardrobe: string;
    props: string;
  };
  groups: {
    posture: string;
    postureHint: string;
    bodyBuild: string;
    bodyBuildHint: string;
    facialContour: string;
    colorSystem: string;
    colorSystemHint: string;
    eyes: string;
    brows: string;
    nose: string;
    mouth: string;
    cheek: string;
    backHair: string;
    backHairHint: string;
    frontHair: string;
    frontHairHint: string;
    garment: string;
    garmentHint: string;
    footwear: string;
    footwearFullBodyHint: string;
    switchToFullBody: string;
    fabricColorway: string;
    handProp: string;
    handPropHint: string;
    eyewear: string;
    headwear: string;
    earJewelry: string;
    neckwear: string;
  };
  sliders: {
    inkWeight: string;
    headTilt: string;
    expressionWarmth: string;
    hairVolume: string;
  };
  handoffCta: string;
}

export interface DossierMessages {
  tipTitle: string;
  tipDescription: string;
  eyebrowPrefix: string;
  backToAtelier: string;
  exportSvg: string;
  exportPng: string;
  renderingPng: string;
  sectionPlates: string;
  sectionPlatesTooltip: string;
  plateACaption: string;
  plateBCaption: string;
  plateCTitle: string;
  contourStrokeLabel: string;
  shadingLabel: string;
  shadingValue: string;
  colorTokenRoles: {
    ink: string;
    skin: string;
    hair: string;
    garmentPrimary: string;
    garmentSecondary: string;
    accent: string;
  };
  sectionLocks: string;
  sectionLocksTooltip: string;
  lockedBadge: string;
  flexibleBadge: string;
  lockItems: {
    lockHeadAndFace: { label: string; detail: string };
    lockHairSilhouette: { label: string; detail: string };
    lockPalette: { label: string; detail: string };
    lockSignatureAccessory: { label: string; detail: string };
    lockWardrobe: { label: string; detail: string };
    lockPoseAndProp: { label: string; detail: string };
  };
  sectionOutput: string;
  tabs: {
    prompt: string;
    json: string;
  };
  briefTitle: string;
  briefLanguageNote: string;
  copyBrief: string;
  strictLocksTitle: string;
  adaptableTitle: string;
  negativeConstraintsTitle: string;
  negativeItems: string[];
  jsonTitle: string;
  copyJson: string;
}

export interface CoreLabMessages {
  tipTitle: string;
  tipDescription: string;
  eyebrow: string;
  title: string;
  tabs: {
    pipeline: string;
    monogram: string;
    normalizer: string;
  };
  pipeline: {
    stageCaption: string;
    fragmentsTitle: string;
    clearIsolation: string;
    anchorsTitle: string;
    slotPrefix: string;
  };
  monogram: {
    title: string;
    tooltip: string;
    description: string;
    strokeSlider: string;
    spreadSlider: string;
    scaleSlider: string;
    sealColor: string;
    foliageColor: string;
    statsTemplate: string;
    exportSvg: string;
  };
  normalizer: {
    rawInputTitle: string;
    loadPrefix: string;
    sampleClean: string;
    sampleDirty: string;
    auditTitle: string;
    metrics: {
      elements: string;
      nestingDepth: string;
      sanitized: string;
      complexity: string;
    };
    complexityValues: {
      clean: string;
      moderate: string;
      dense: string;
    };
    inventoryTitle: string;
    invalidInput: string;
  };
}

export interface TranslationBundle {
  common: CommonMessages;
  lookbook: LookbookMessages;
  atelier: AtelierMessages;
  dossier: DossierMessages;
  coreLab: CoreLabMessages;
}
