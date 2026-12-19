import type {
  AccessoryStyleId,
  BodyBuildId,
  BrowStyleId,
  CharacterProfileId,
  CheekStyleId,
  ClothingStyleId,
  EyeStyleId,
  FaceShapeId,
  HairStyleId,
  HandGestureId,
  MouthStyleId,
  NoseStyleId,
  PoseId,
  ShoeStyleId,
} from './types';

export interface CharacterProfileConfig {
  id: CharacterProfileId;
  bodyTypes: BodyBuildId[];
  poses: PoseId[];
  handGestures: HandGestureId[];
  faces: FaceShapeId[];
  hairs: HairStyleId[];
  eyes: EyeStyleId[];
  brows: BrowStyleId[];
  noses: NoseStyleId[];
  mouths: MouthStyleId[];
  cheeks: CheekStyleId[];
  clothings: ClothingStyleId[];
  shoes: ShoeStyleId[];
  portraitAccessories: AccessoryStyleId[];
  figureAccessories: AccessoryStyleId[];
  skinColors: string[];
  hairColors: string[];
  clothingColors: string[];
  shoeColors: string[];
  glassesColors: string[];
  accessoryColors: string[];
  inkColors: string[];
}

export const ALL_CHARACTER_POSES: PoseId[] = [
  'standingCalm',
  'handOnHip',
  'crossedArms',
  'walkingStride',
  'pocketRelaxed',
  'friendlyWave',
  'presenting',
  'thinkingChin',
  'peaceCheer',
  'leaningCool',
];

export const ALL_BODY_BUILDS: BodyBuildId[] = [
  'slender',
  'hourglass',
  'balanced',
  'broad',
  'relaxed',
];

export const ALL_HAND_GESTURES: HandGestureId[] = [
  'auto',
  'relaxed',
  'openWave',
  'peaceSign',
  'thumbsUp',
  'pointing',
  'holding',
  'fist',
];

export const CHARACTER_PROFILES: Record<CharacterProfileId, CharacterProfileConfig> = {
  global: {
    id: 'global',
    bodyTypes: ['balanced', 'slender', 'hourglass', 'broad', 'relaxed'],
    poses: ALL_CHARACTER_POSES,
    handGestures: ALL_HAND_GESTURES,
    faces: ['classicOval', 'softSquare', 'friendlyRound', 'sculptedJaw'],
    hairs: [
      'neatPart',
      'curlyCrop',
      'bobCut',
      'longFlow',
      'highBun',
      'messyFringe',
      'wolfMullet',
      'slickBack',
      'twinBuns',
      'frenchCurly',
      'texturedQuiff',
      'buzzFade',
    ],
    eyes: [
      'calmDots',
      'almondLuminous',
      'sereneClear',
      'gentleSmile',
      'sparkleOval',
      'sideGlance',
      'relaxedLids',
      'wink',
      'wideCurious',
    ],
    brows: ['naturalArc', 'raisedCurious', 'straightCalm', 'thickNatural', 'softTilt'],
    noses: ['notionHook', 'minimalCurve', 'buttonDot', 'straightLine', 'softBridge'],
    mouths: ['gentleSmile', 'warmBean', 'openLaugh', 'smirk', 'calmLine', 'catSmile', 'wideGrin'],
    cheeks: ['none', 'rosy', 'freckles', 'warmGlow'],
    clothings: [
      'crewneck',
      'collarShirt',
      'turtleneck',
      'cardigan',
      'hoodie',
      'stripedTee',
      'trenchCoat',
      'overall',
      'mockNeckJacket',
      'silkScarfTee',
    ],
    shoes: ['whiteSneakers', 'pennyLoafers', 'boots', 'bareMinimal'],
    portraitAccessories: [
      'roundWire',
      'squareTortoise',
      'ovalVintage',
      'halfRim',
      'browlineGlasses',
      'tintedSun',
      'beret',
      'beanie',
      'headphones',
      'pearlStuds',
      'camera',
    ],
    figureAccessories: [
      'roundWire',
      'squareTortoise',
      'ovalVintage',
      'halfRim',
      'browlineGlasses',
      'tintedSun',
      'beret',
      'beanie',
      'headphones',
      'pearlStuds',
      'leatherTote',
      'coffeeCup',
      'camera',
    ],
    skinColors: ['ffffff', 'fdece2', 'f6d7c3', 'e8bba0', 'c99270'],
    hairColors: ['18181b', '3f2a1d', '7c3f23', '1e3a8a', '4c1d95', '52525b'],
    clothingColors: ['1e3a8a', '4338ca', '2c4c3b', '0f766e', '18181b', 'c2410c', '475569'],
    shoeColors: ['18181b', 'ffffff', '3f2a1d', '1e3a8a'],
    glassesColors: ['18181b', '1d4ed8', '78350f', '57534e'],
    accessoryColors: ['1d4ed8', 'f59e0b', 'e11d48', '15803d', '18181b'],
    inkColors: ['18181b', '1e293b'],
  },
  eastAsian: {
    id: 'eastAsian',
    bodyTypes: ['slender', 'hourglass', 'balanced', 'broad', 'relaxed'],
    poses: ALL_CHARACTER_POSES,
    handGestures: ALL_HAND_GESTURES,
    faces: ['classicOval', 'jadeOval', 'melonOval', 'friendlyRound', 'sculptedJaw'],
    hairs: [
      'wavyCurtain',
      'silkLong',
      'cloudChignon',
      'bambooHalfUp',
      'osmanthusBun',
      'mingSideBun',
      'himeCut',
      'airBangsBob',
      'scholarPart',
      'inkCrop',
      'modernMulletCrop',
      'highSwordPonytail',
      'republicanWave',
      'sideBraided',
      'gentlemanTopknot',
      'lowPonytail',
    ],
    eyes: [
      'almondLuminous',
      'sereneClear',
      'phoenixSlant',
      'softDusk',
      'crescentSmile',
      'gentleSmile',
      'calmDots',
      'sparkleOval',
    ],
    brows: ['willowLeaf', 'straightCalm', 'scholarStraight', 'naturalArc', 'softTilt'],
    noses: ['minimalCurve', 'delicateTip', 'softBridge', 'buttonDot', 'straightLine'],
    mouths: ['gentleSmile', 'warmBean', 'cherrySmile', 'calmLine', 'smirk', 'catSmile'],
    cheeks: ['none', 'peachGlow', 'rosy', 'warmGlow'],
    clothings: [
      'mandarinShirt',
      'qipaoDress',
      'frogButtonCoat',
      'songBlazer',
      'zenCrossTop',
      'inkCardigan',
      'cloudCollarVest',
      'bambooPolo',
      'songBeizi',
      'cloudShoulderShawl',
      'mamianSet',
      'scholarRobe',
    ],
    shoes: ['clothFlats', 'silkMules', 'pennyLoafers', 'whiteSneakers', 'bareMinimal'],
    portraitAccessories: [
      'roundWire',
      'browlineGlasses',
      'ovalVintage',
      'jadeHairpin',
      'jadeCrown',
      'pearlHaircomb',
      'floralHairClip',
      'silkRibbon',
      'jadeDrops',
      'tasselEarrings',
      'pearlStuds',
      'jadePendant',
      'beret',
    ],
    figureAccessories: [
      'roundWire',
      'browlineGlasses',
      'ovalVintage',
      'jadeHairpin',
      'jadeCrown',
      'pearlHaircomb',
      'floralHairClip',
      'silkRibbon',
      'jadeDrops',
      'tasselEarrings',
      'jadePendant',
      'foldingFan',
      'scrollProp',
      'teaCup',
      'bambooTote',
      'beret',
    ],
    skinColors: ['ffffff', 'fdf4ed', 'fae7d8', 'f3d4bc'],
    hairColors: ['18181b', '261e1b', '3f2a1d', '1e293b', '4a3525'],
    clothingColors: ['1e293b', '2c4c3b', '7f1d1d', '1e3a8a', '475569', '78350f', '0f766e', '5b4636'],
    shoeColors: ['18181b', '3f2a1d', '7f1d1d', '2c4c3b'],
    glassesColors: ['18181b', '78350f', '57534e', '1d4ed8'],
    accessoryColors: ['10b981', '2c4c3b', 'b91c1c', 'd97706', '1d4ed8', 'e11d48'],
    inkColors: ['18181b', '1e293b'],
  },
};

export const ALL_CHARACTER_HAIRS: HairStyleId[] = Array.from(
  new Set([...CHARACTER_PROFILES.global.hairs, ...CHARACTER_PROFILES.eastAsian.hairs])
);

export const ALL_CHARACTER_CLOTHINGS: ClothingStyleId[] = Array.from(
  new Set([...CHARACTER_PROFILES.global.clothings, ...CHARACTER_PROFILES.eastAsian.clothings])
);

export const ALL_CHARACTER_SHOES: ShoeStyleId[] = Array.from(
  new Set([...CHARACTER_PROFILES.global.shoes, ...CHARACTER_PROFILES.eastAsian.shoes])
);

export const ALL_CHARACTER_ACCESSORIES: AccessoryStyleId[] = Array.from(
  new Set([
    ...CHARACTER_PROFILES.global.portraitAccessories,
    ...CHARACTER_PROFILES.global.figureAccessories,
    ...CHARACTER_PROFILES.eastAsian.portraitAccessories,
    ...CHARACTER_PROFILES.eastAsian.figureAccessories,
  ])
);
