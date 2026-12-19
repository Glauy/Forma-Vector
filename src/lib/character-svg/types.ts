export type RenderMode = 'characterColor' | 'clayWhite' | 'lineSketch';

export type CharacterProfileId = 'global' | 'eastAsian';

export type BodyBuildId = 'slender' | 'balanced' | 'hourglass' | 'broad' | 'relaxed';

export type FaceShapeId =
  | 'classicOval'
  | 'softSquare'
  | 'friendlyRound'
  | 'melonOval'
  | 'jadeOval'
  | 'sculptedJaw';

export type NoseStyleId =
  | 'notionHook'
  | 'minimalCurve'
  | 'buttonDot'
  | 'straightLine'
  | 'delicateTip'
  | 'softBridge';

export type MouthStyleId =
  | 'gentleSmile'
  | 'openLaugh'
  | 'smirk'
  | 'calmLine'
  | 'catSmile'
  | 'wideGrin'
  | 'cherrySmile'
  | 'warmBean';

export type EyeStyleId =
  | 'calmDots'
  | 'gentleSmile'
  | 'sparkleOval'
  | 'sideGlance'
  | 'relaxedLids'
  | 'wink'
  | 'wideCurious'
  | 'phoenixSlant'
  | 'crescentSmile'
  | 'almondLuminous'
  | 'sereneClear'
  | 'softDusk';

export type BrowStyleId =
  | 'naturalArc'
  | 'raisedCurious'
  | 'straightCalm'
  | 'thickNatural'
  | 'softTilt'
  | 'willowLeaf'
  | 'scholarStraight';

export type CheekStyleId = 'none' | 'rosy' | 'freckles' | 'warmGlow' | 'peachGlow';

export type HairStyleId =
  | 'curlyCrop'
  | 'neatPart'
  | 'bobCut'
  | 'longFlow'
  | 'highBun'
  | 'messyFringe'
  | 'wolfMullet'
  | 'slickBack'
  | 'twinBuns'
  | 'frenchCurly'
  | 'texturedQuiff'
  | 'buzzFade'
  | 'silkLong'
  | 'cloudChignon'
  | 'himeCut'
  | 'airBangsBob'
  | 'bambooHalfUp'
  | 'scholarPart'
  | 'inkCrop'
  | 'osmanthusBun'
  | 'wavyCurtain'
  | 'highSwordPonytail'
  | 'republicanWave'
  | 'sideBraided'
  | 'gentlemanTopknot'
  | 'lowPonytail'
  | 'mingSideBun'
  | 'modernMulletCrop';

export type PoseId =
  | 'standingCalm'
  | 'handOnHip'
  | 'crossedArms'
  | 'walkingStride'
  | 'pocketRelaxed'
  | 'friendlyWave'
  | 'presenting'
  | 'thinkingChin'
  | 'peaceCheer'
  | 'leaningCool';

export type HandGestureId =
  | 'auto'
  | 'relaxed'
  | 'openWave'
  | 'peaceSign'
  | 'thumbsUp'
  | 'pointing'
  | 'holding'
  | 'fist';

export type ResolvedHandGesture =
  | Exclude<HandGestureId, 'auto'>
  | 'pocketTucked';

export type ClothingStyleId =
  | 'crewneck'
  | 'collarShirt'
  | 'turtleneck'
  | 'cardigan'
  | 'hoodie'
  | 'stripedTee'
  | 'trenchCoat'
  | 'overall'
  | 'mockNeckJacket'
  | 'silkScarfTee'
  | 'mandarinShirt'
  | 'qipaoDress'
  | 'frogButtonCoat'
  | 'songBlazer'
  | 'zenCrossTop'
  | 'inkCardigan'
  | 'cloudCollarVest'
  | 'bambooPolo'
  | 'songBeizi'
  | 'cloudShoulderShawl'
  | 'mamianSet'
  | 'scholarRobe';

export type ShoeStyleId =
  | 'whiteSneakers'
  | 'pennyLoafers'
  | 'boots'
  | 'clothFlats'
  | 'silkMules'
  | 'bareMinimal';

export type AccessoryStyleId =
  | 'none'
  | 'roundWire'
  | 'squareTortoise'
  | 'ovalVintage'
  | 'halfRim'
  | 'browlineGlasses'
  | 'tintedSun'
  | 'beret'
  | 'beanie'
  | 'headphones'
  | 'pearlStuds'
  | 'jadeHairpin'
  | 'jadeCrown'
  | 'pearlHaircomb'
  | 'floralHairClip'
  | 'silkRibbon'
  | 'jadeDrops'
  | 'tasselEarrings'
  | 'jadePendant'
  | 'leatherTote'
  | 'coffeeCup'
  | 'camera'
  | 'foldingFan'
  | 'teaCup'
  | 'bambooTote'
  | 'scrollProp';

export interface Point2D {
  x: number;
  y: number;
}

export interface BodyMetrics {
  build: BodyBuildId;
  shoulderHalf: number;
  waistHalf: number;
  hipHalf: number;
  limbScale: number;
  neckScale: number;
}

export interface PoseRig {
  id: PoseId;
  metrics: BodyMetrics;
  pelvisCenter: Point2D;
  pelvisTilt: number;
  spineLean: number;
  neckTop: Point2D;
  neckBase: Point2D;
  headOffset: Point2D;
  headRotation: number;
  shoulderL: Point2D;
  shoulderR: Point2D;
  elbowL: Point2D;
  elbowR: Point2D;
  wristL: Point2D;
  wristR: Point2D;
  handAngleL: number;
  handAngleR: number;
  handGestureL: ResolvedHandGesture;
  handGestureR: ResolvedHandGesture;
  armsOrder: {
    left: 'behind' | 'front';
    right: 'behind' | 'front';
  };
  waistL: Point2D;
  waistR: Point2D;
  hipL: Point2D;
  hipR: Point2D;
  crotch: Point2D;
  kneeL: Point2D;
  kneeR: Point2D;
  ankleL: Point2D;
  ankleR: Point2D;
  footAngleL: number;
  footAngleR: number;
  armsOverTorso: boolean;
  propHand: 'left' | 'right';
  propAnchor: Point2D;
  propAngle: number;
  propMode: 'handheld' | 'crookHang';
}

export interface CharacterPalette {
  mode: RenderMode;
  ink: string;
  secondaryInk: string;
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  clothingPrimary: string;
  clothingSecondary: string;
  shoe: string;
  accessory: string;
  glasses: string;
  strokeWidth: number;
  detailStrokeWidth: number;
}

export function resolveCharacterPalette(params: {
  mode: RenderMode;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  shoeColor: string;
  accessoryColor: string;
  glassesColor: string;
  inkColor: string;
}): CharacterPalette {
  if (params.mode === 'clayWhite') {
    return {
      mode: 'clayWhite',
      ink: '#3f3f46',
      secondaryInk: '#71717a',
      skin: '#f6f5f1',
      skinShadow: '#e2dfd7',
      hair: '#eae8e1',
      hairHighlight: '#ffffff',
      clothingPrimary: '#efede7',
      clothingSecondary: '#e2dfd7',
      shoe: '#dad6cd',
      accessory: '#d4d4d8',
      glasses: '#52525b',
      strokeWidth: 2.9,
      detailStrokeWidth: 2.3,
    };
  }

  if (params.mode === 'lineSketch') {
    return {
      mode: 'lineSketch',
      ink: '#18181b',
      secondaryInk: '#52525b',
      skin: '#ffffff',
      skinShadow: 'none',
      hair: '#ffffff',
      hairHighlight: 'none',
      clothingPrimary: '#ffffff',
      clothingSecondary: '#ffffff',
      shoe: '#ffffff',
      accessory: '#ffffff',
      glasses: '#18181b',
      strokeWidth: 3.0,
      detailStrokeWidth: 2.4,
    };
  }

  return {
    mode: 'characterColor',
    ink: `#${params.inkColor}`,
    secondaryInk: `#${params.inkColor}`,
    skin: `#${params.skinColor}`,
    skinShadow: `#${params.inkColor}`,
    hair: `#${params.hairColor}`,
    hairHighlight: '#ffffff',
    clothingPrimary: `#${params.clothingColor}`,
    clothingSecondary: '#ffffff',
    shoe: `#${params.shoeColor}`,
    accessory: `#${params.accessoryColor}`,
    glasses: `#${params.glassesColor}`,
    strokeWidth: 2.75,
    detailStrokeWidth: 2.15,
  };
}
