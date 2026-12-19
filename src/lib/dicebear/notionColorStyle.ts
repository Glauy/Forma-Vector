import { escape, type Style, type StyleMeta, type StyleSchema } from '@dicebear/core';

export interface NotionColorOptions {
  skinColor?: string[];
  hairColor?: string[];
  clothingColor?: string[];
  glassesColor?: string[];
  accessoryColor?: string[];
  inkColor?: string[];
  clothing?: string[];
  hair?: string[];
  eyes?: string[];
  brows?: string[];
  nose?: string[];
  mouth?: string[];
  cheek?: string[];
  glasses?: string[];
  glassesProbability?: number;
  accessories?: string[];
  accessoriesProbability?: number;
}

export const meta: StyleMeta = {
  title: 'Notion Color',
  creator: 'DiceBear Atelier',
  homepage: 'https://www.dicebear.com',
  license: {
    name: 'MIT',
    url: 'https://opensource.org/licenses/MIT',
  },
};

const SKIN_COLORS = ['ffffff', 'fdece2', 'f6d7c3', 'e8bba0', 'c99270', '8f5d44'];
const HAIR_COLORS = ['18181b', '3f2a1d', '7c3f23', 'b45309', '1e3a8a', 'be123c', '4c1d95', '52525b'];
const CLOTHING_COLORS = ['2c4c3b', '1e3a8a', 'c2410c', '4338ca', 'be185d', 'ca8a04', '0f766e', '18181b', '475569'];
const GLASSES_COLORS = ['18181b', '78350f', '1d4ed8', 'b91c1c', '57534e'];
const ACCESSORY_COLORS = ['f59e0b', '1d4ed8', 'e11d48', '15803d', '18181b'];
const INK_COLORS = ['18181b', '1e293b', '3b2416'];

const CLOTHING_VARIANTS = [
  'crewneck',
  'collarShirt',
  'turtleneck',
  'cardigan',
  'hoodie',
  'stripedTee',
  'vneck',
  'overall',
] as const;

const HAIR_VARIANTS = [
  'curlyCrop',
  'neatPart',
  'bobCut',
  'longFlow',
  'highBun',
  'messyFringe',
  'wolfMullet',
  'slickBack',
  'twinBuns',
  'buzzMinimal',
] as const;

const EYES_VARIANTS = [
  'calmDots',
  'gentleSmile',
  'sparkleOval',
  'sideGlance',
  'relaxedLids',
  'wink',
  'wideCurious',
] as const;

const BROWS_VARIANTS = [
  'naturalArc',
  'raisedCurious',
  'straightCalm',
  'thickEditorial',
  'softTilt',
] as const;

const NOSE_VARIANTS = [
  'notionHook',
  'minimalCurve',
  'buttonDot',
  'straightLine',
  'rounded',
] as const;

const MOUTH_VARIANTS = [
  'gentleSmile',
  'openLaugh',
  'smirk',
  'calmLine',
  'catSmile',
  'wideGrin',
] as const;

const CHEEK_VARIANTS = ['none', 'rosy', 'freckles', 'warmGlow'] as const;

const GLASSES_VARIANTS = [
  'roundWire',
  'squareTortoise',
  'ovalVintage',
  'halfRim',
  'tintedSun',
  'aviator',
] as const;

const ACCESSORY_VARIANTS = [
  'pearlStuds',
  'hoopEarrings',
  'beret',
  'beanie',
  'headphones',
  'headband',
] as const;

export const schema: StyleSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  properties: {
    skinColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: SKIN_COLORS,
    },
    hairColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: HAIR_COLORS,
    },
    clothingColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: CLOTHING_COLORS,
    },
    glassesColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: GLASSES_COLORS,
    },
    accessoryColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: ACCESSORY_COLORS,
    },
    inkColor: {
      type: 'array',
      items: { type: 'string', pattern: '^(transparent|[a-fA-F0-9]{6})$' },
      default: INK_COLORS,
    },
    clothing: {
      type: 'array',
      items: { type: 'string', enum: [...CLOTHING_VARIANTS] },
      default: [...CLOTHING_VARIANTS],
    },
    hair: {
      type: 'array',
      items: { type: 'string', enum: [...HAIR_VARIANTS] },
      default: [...HAIR_VARIANTS],
    },
    eyes: {
      type: 'array',
      items: { type: 'string', enum: [...EYES_VARIANTS] },
      default: [...EYES_VARIANTS],
    },
    brows: {
      type: 'array',
      items: { type: 'string', enum: [...BROWS_VARIANTS] },
      default: [...BROWS_VARIANTS],
    },
    nose: {
      type: 'array',
      items: { type: 'string', enum: [...NOSE_VARIANTS] },
      default: [...NOSE_VARIANTS],
    },
    mouth: {
      type: 'array',
      items: { type: 'string', enum: [...MOUTH_VARIANTS] },
      default: [...MOUTH_VARIANTS],
    },
    cheek: {
      type: 'array',
      items: { type: 'string', enum: [...CHEEK_VARIANTS] },
      default: [...CHEEK_VARIANTS],
    },
    glasses: {
      type: 'array',
      items: { type: 'string', enum: [...GLASSES_VARIANTS] },
      default: [...GLASSES_VARIANTS],
    },
    glassesProbability: {
      type: 'integer',
      minimum: 0,
      maximum: 100,
      default: 45,
    },
    accessories: {
      type: 'array',
      items: { type: 'string', enum: [...ACCESSORY_VARIANTS] },
      default: [...ACCESSORY_VARIANTS],
    },
    accessoriesProbability: {
      type: 'integer',
      minimum: 0,
      maximum: 100,
      default: 30,
    },
  },
};

function hex(val: string): string {
  return val === 'transparent' ? 'none' : `#${escape.xml(val)}`;
}

function renderHairBack(variant: string, hairFill: string, ink: string): string {
  switch (variant) {
    case 'bobCut':
      return `<path d="M56 84 C52 114, 56 138, 66 146 L134 146 C144 138, 148 114, 144 84 C140 50, 122 36, 100 36 C78 36, 60 50, 56 84 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'longFlow':
      return `<path d="M52 86 C45 124, 48 164, 58 188 L142 188 C152 164, 155 124, 148 86 C144 48, 124 34, 100 34 C76 34, 56 48, 52 86 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'wolfMullet':
      return `<path d="M55 88 C50 118, 52 146, 62 156 L76 144 L124 144 L138 156 C148 146, 150 118, 145 88 C142 52, 122 36, 100 36 C78 36, 58 52, 55 88 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'highBun':
      return `<circle cx="104" cy="30" r="19" fill="${hairFill}" stroke="${ink}" stroke-width="3.2"/>
      <path d="M95 25 C100 20, 109 21, 113 27" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>`;
    case 'twinBuns':
      return `<circle cx="62" cy="46" r="15" fill="${hairFill}" stroke="${ink}" stroke-width="3.2"/>
      <circle cx="138" cy="46" r="15" fill="${hairFill}" stroke="${ink}" stroke-width="3.2"/>`;
    default:
      return '';
  }
}

function renderHairFront(variant: string, hairFill: string, ink: string): string {
  switch (variant) {
    case 'curlyCrop':
      return `<path d="M62 82 C54 68, 60 52, 72 48 C76 34, 92 30, 104 36 C116 30, 134 38, 136 54 C144 62, 142 76, 134 84 C132 68, 124 62, 114 63 C106 58, 96 66, 86 62 C74 62, 66 70, 62 82 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M84 46 C90 41, 100 42, 106 47" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>`;
    case 'neatPart':
      return `<path d="M63 82 C60 54, 78 36, 104 37 C126 38, 140 54, 137 82 C133 66, 122 57, 103 58 C92 59, 82 65, 76 62 C70 67, 67 74, 63 82 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M77 56 C86 48, 98 46, 108 49" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>`;
    case 'bobCut':
      return `<path d="M62 84 C63 52, 80 37, 100 37 C120 37, 137 52, 138 84 C131 66, 118 59, 100 60 C82 59, 69 66, 62 84 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'longFlow':
      return `<path d="M61 86 C62 50, 80 36, 100 36 C120 36, 138 50, 139 86 C130 64, 114 55, 100 62 C86 55, 70 64, 61 86 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'highBun':
      return `<path d="M63 82 C62 52, 78 39, 100 39 C122 39, 138 52, 137 82 C130 65, 115 58, 100 60 C85 58, 70 65, 63 82 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'messyFringe':
      return `<path d="M61 84 C58 54, 75 36, 100 36 C126 36, 142 54, 139 84 L129 67 L121 75 L108 62 L98 74 L86 63 L75 73 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'wolfMullet':
      return `<path d="M60 85 C58 52, 76 37, 100 37 C124 37, 142 52, 140 85 L128 65 L114 73 L100 58 L86 73 L72 65 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'slickBack':
      return `<path d="M64 80 C62 52, 78 37, 100 37 C122 37, 138 52, 136 80 C131 61, 118 52, 100 52 C82 52, 69 61, 64 80 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M84 46 C94 43, 108 43, 118 47" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>`;
    case 'twinBuns':
      return `<path d="M63 82 C64 52, 80 38, 100 38 C120 38, 136 52, 137 82 C128 64, 113 58, 100 64 C87 58, 72 64, 63 82 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    case 'buzzMinimal':
    default:
      return `<path d="M65 76 C66 49, 82 40, 100 40 C118 40, 134 49, 135 76 C128 59, 115 54, 100 54 C85 54, 72 59, 65 76 Z" fill="${hairFill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  }
}

function renderClothing(variant: string, clothFill: string, ink: string): string {
  const baseBody = `M42 204 C44 162, 65 142, 86 139 L114 139 C135 142, 156 162, 158 204 Z`;
  switch (variant) {
    case 'collarShirt':
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84 139 L100 162 L116 139" fill="#ffffff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M84 139 L74 156 L94 156 Z" fill="#ffffff" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M116 139 L126 156 L106 156 Z" fill="#ffffff" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="100" y1="162" x2="100" y2="204" stroke="${ink}" stroke-width="2.6"/>`;
    case 'turtleneck':
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="83" y="128" width="34" height="17" rx="6" fill="${clothFill}" stroke="${ink}" stroke-width="3.2"/>
      <line x1="94" y1="131" x2="94" y2="142" stroke="${ink}" stroke-opacity="0.45" stroke-width="2"/>
      <line x1="106" y1="131" x2="106" y2="142" stroke="${ink}" stroke-opacity="0.45" stroke-width="2"/>`;
    case 'cardigan':
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M85 139 L100 204 L115 139 Z" fill="#ffffff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M85 139 C88 148, 112 148, 115 139" fill="none" stroke="${ink}" stroke-width="2.8"/>`;
    case 'hoodie':
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M77 141 C77 154, 123 154, 123 141" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="91" y1="150" x2="91" y2="174" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="109" y1="150" x2="109" y2="174" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'stripedTee':
      return `<path d="${baseBody}" fill="#ffffff" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M55 162 L145 162 M48 176 L152 176 M45 190 L155 190" stroke="${clothFill}" stroke-width="6" stroke-linecap="round"/>
      <path d="${baseBody}" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M85 139 C89 151, 111 151, 115 139" fill="none" stroke="${ink}" stroke-width="3"/>`;
    case 'vneck':
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84 139 L100 160 L116 139" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'overall':
      return `<path d="${baseBody}" fill="#ffffff" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="66" y="164" width="68" height="40" fill="${clothFill}" stroke="${ink}" stroke-width="3"/>
      <rect x="68" y="140" width="11" height="28" fill="${clothFill}" stroke="${ink}" stroke-width="2.8"/>
      <rect x="121" y="140" width="11" height="28" fill="${clothFill}" stroke="${ink}" stroke-width="2.8"/>
      <circle cx="73.5" cy="171" r="2.2" fill="#ffffff"/>
      <circle cx="126.5" cy="171" r="2.2" fill="#ffffff"/>`;
    case 'crewneck':
    default:
      return `<path d="${baseBody}" fill="${clothFill}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84 139 C89 152, 111 152, 116 139" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="2.8" stroke-linecap="round"/>`;
  }
}

function renderEyes(variant: string, ink: string): string {
  switch (variant) {
    case 'gentleSmile':
      return `<path d="M80 88 C82 83, 88 83, 90 88" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <path d="M110 88 C112 83, 118 83, 120 88" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    case 'sparkleOval':
      return `<ellipse cx="85" cy="87" rx="3.4" ry="4.6" fill="${ink}"/>
      <ellipse cx="115" cy="87" rx="3.4" ry="4.6" fill="${ink}"/>
      <circle cx="86.2" cy="85.4" r="1.2" fill="#ffffff"/>
      <circle cx="116.2" cy="85.4" r="1.2" fill="#ffffff"/>`;
    case 'sideGlance':
      return `<ellipse cx="85" cy="87" rx="4.2" ry="3.6" fill="#ffffff" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="86.5" cy="87" r="2" fill="${ink}"/>
      <ellipse cx="115" cy="87" rx="4.2" ry="3.6" fill="#ffffff" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="116.5" cy="87" r="2" fill="${ink}"/>`;
    case 'relaxedLids':
      return `<path d="M79 86 L91 86" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="85" cy="89" r="2.6" fill="${ink}"/>
      <path d="M109 86 L121 86" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="115" cy="89" r="2.6" fill="${ink}"/>`;
    case 'wink':
      return `<circle cx="85" cy="87" r="3.2" fill="${ink}"/>
      <path d="M110 88 C112 83, 118 83, 120 88" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    case 'wideCurious':
      return `<circle cx="85" cy="87" r="4" fill="${ink}"/>
      <circle cx="115" cy="87" r="4" fill="${ink}"/>
      <circle cx="86.2" cy="85.5" r="1.3" fill="#ffffff"/>
      <circle cx="116.2" cy="85.5" r="1.3" fill="#ffffff"/>`;
    case 'calmDots':
    default:
      return `<circle cx="85" cy="87" r="3.1" fill="${ink}"/>
      <circle cx="115" cy="87" r="3.1" fill="${ink}"/>`;
  }
}

function renderBrows(variant: string, ink: string): string {
  switch (variant) {
    case 'raisedCurious':
      return `<path d="M78 76 C82 72, 88 72, 92 75" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M108 73 C112 69, 118 69, 122 73" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'straightCalm':
      return `<line x1="78" y1="76" x2="92" y2="76" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="108" y1="76" x2="122" y2="76" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
    case 'thickEditorial':
      return `<path d="M77 76 C82 73, 88 73, 92 75" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M108 75 C112 73, 118 73, 123 76" fill="none" stroke="${ink}" stroke-width="3.8" stroke-linecap="round"/>`;
    case 'softTilt':
      return `<path d="M78 77 C83 74, 88 74, 91 75" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M109 75 C112 74, 117 74, 122 77" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'naturalArc':
    default:
      return `<path d="M78 76 C82 73, 88 73, 92 76" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M108 76 C112 73, 118 73, 122 76" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
}

function renderNose(variant: string, ink: string): string {
  switch (variant) {
    case 'minimalCurve':
      return `<path d="M100 88 C102 93, 102 97, 98 99" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'buttonDot':
      return `<path d="M97 97 C99 99, 102 99, 104 97" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'straightLine':
      return `<path d="M100 86 L100 98 L96 99" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'rounded':
      return `<path d="M98 93 C104 93, 105 99, 98 99" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'notionHook':
    default:
      return `<path d="M99 86 C101 92, 104 96, 103 98 C102 100, 98 100, 96 99" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
}

function renderMouth(variant: string, ink: string): string {
  switch (variant) {
    case 'openLaugh':
      return `<path d="M91 108 Q100 120 109 108 Z" fill="#ffffff" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    case 'smirk':
      return `<path d="M93 111 C99 112, 105 110, 109 107" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>`;
    case 'calmLine':
      return `<line x1="94" y1="111" x2="106" y2="111" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>`;
    case 'catSmile':
      return `<path d="M92 110 C95 113, 98 113, 100 109 C102 113, 105 113, 108 110" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'wideGrin':
      return `<path d="M90 108 Q100 118 110 108" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
    case 'gentleSmile':
    default:
      return `<path d="M93 109 C97 114, 103 114, 107 109" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round"/>`;
  }
}

function renderCheek(variant: string, ink: string): string {
  switch (variant) {
    case 'rosy':
      return `<ellipse cx="77" cy="99" rx="5.5" ry="3.2" fill="#fb7185" fill-opacity="0.45"/>
      <ellipse cx="123" cy="99" rx="5.5" ry="3.2" fill="#fb7185" fill-opacity="0.45"/>`;
    case 'warmGlow':
      return `<ellipse cx="77" cy="99" rx="6" ry="3.5" fill="#f97316" fill-opacity="0.32"/>
      <ellipse cx="123" cy="99" rx="6" ry="3.5" fill="#f97316" fill-opacity="0.32"/>`;
    case 'freckles':
      return `<g fill="${ink}" fill-opacity="0.45">
        <circle cx="76" cy="98" r="1.1"/><circle cx="80" cy="100" r="1.1"/><circle cx="74" cy="101" r="1.1"/>
        <circle cx="124" cy="98" r="1.1"/><circle cx="120" cy="100" r="1.1"/><circle cx="126" cy="101" r="1.1"/>
      </g>`;
    case 'none':
    default:
      return '';
  }
}

function renderGlasses(variant: string, frameColor: string): string {
  switch (variant) {
    case 'squareTortoise':
      return `<rect x="72" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frameColor}" stroke-width="2.8"/>
      <rect x="106" y="79" width="22" height="16" rx="4" fill="#ffffff" fill-opacity="0.14" stroke="${frameColor}" stroke-width="2.8"/>
      <line x1="94" y1="86" x2="106" y2="86" stroke="${frameColor}" stroke-width="2.8"/>
      <line x1="65" y1="86" x2="72" y2="86" stroke="${frameColor}" stroke-width="2.5"/>
      <line x1="128" y1="86" x2="135" y2="86" stroke="${frameColor}" stroke-width="2.5"/>`;
    case 'ovalVintage':
      return `<ellipse cx="84" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frameColor}" stroke-width="2.6"/>
      <ellipse cx="116" cy="87" rx="11" ry="8" fill="#ffffff" fill-opacity="0.14" stroke="${frameColor}" stroke-width="2.6"/>
      <path d="M95 86 Q100 84 105 86" fill="none" stroke="${frameColor}" stroke-width="2.6"/>`;
    case 'halfRim':
      return `<path d="M73 84 L94 84 C94 94, 73 94, 73 84 Z" fill="none" stroke="${frameColor}" stroke-width="1.4"/>
      <path d="M72 82 L95 82" stroke="${frameColor}" stroke-width="3" stroke-linecap="round"/>
      <path d="M106 84 L127 84 C127 94, 106 94, 106 84 Z" fill="none" stroke="${frameColor}" stroke-width="1.4"/>
      <path d="M105 82 L128 82" stroke="${frameColor}" stroke-width="3" stroke-linecap="round"/>
      <line x1="95" y1="83" x2="105" y2="83" stroke="${frameColor}" stroke-width="2.5"/>`;
    case 'tintedSun':
      return `<rect x="72" y="79" width="23" height="16" rx="6" fill="${frameColor}" fill-opacity="0.72" stroke="${frameColor}" stroke-width="2.6"/>
      <rect x="105" y="79" width="23" height="16" rx="6" fill="${frameColor}" fill-opacity="0.72" stroke="${frameColor}" stroke-width="2.6"/>
      <line x1="95" y1="85" x2="105" y2="85" stroke="${frameColor}" stroke-width="2.8"/>`;
    case 'aviator':
      return `<path d="M73 81 L94 81 C95 93, 86 98, 79 96 C73 94, 72 87, 73 81 Z" fill="#ffffff" fill-opacity="0.15" stroke="${frameColor}" stroke-width="2.4"/>
      <path d="M106 81 L127 81 C128 87, 127 94, 121 96 C114 98, 105 93, 106 81 Z" fill="#ffffff" fill-opacity="0.15" stroke="${frameColor}" stroke-width="2.4"/>
      <line x1="94" y1="81" x2="106" y2="81" stroke="${frameColor}" stroke-width="2.2"/>
      <line x1="94" y1="85" x2="106" y2="85" stroke="${frameColor}" stroke-width="2.2"/>`;
    case 'roundWire':
    default:
      return `<circle cx="84" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frameColor}" stroke-width="2.6"/>
      <circle cx="116" cy="87" r="10.5" fill="#ffffff" fill-opacity="0.12" stroke="${frameColor}" stroke-width="2.6"/>
      <path d="M94.5 86 Q100 84 105.5 86" fill="none" stroke="${frameColor}" stroke-width="2.5"/>
      <line x1="65" y1="86" x2="73.5" y2="86" stroke="${frameColor}" stroke-width="2.4"/>
      <line x1="126.5" y1="86" x2="135" y2="86" stroke="${frameColor}" stroke-width="2.4"/>`;
  }
}

function renderAccessory(variant: string, accColor: string, ink: string): string {
  switch (variant) {
    case 'pearlStuds':
      return `<circle cx="63" cy="96" r="3" fill="${accColor}" stroke="${ink}" stroke-width="1.8"/>
      <circle cx="137" cy="96" r="3" fill="${accColor}" stroke="${ink}" stroke-width="1.8"/>`;
    case 'hoopEarrings':
      return `<circle cx="62" cy="99" r="5" fill="none" stroke="${accColor}" stroke-width="2.6"/>
      <circle cx="138" cy="99" r="5" fill="none" stroke="${accColor}" stroke-width="2.6"/>`;
    case 'beret':
      return `<path d="M62 56 C56 34, 86 24, 118 29 C139 33, 145 48, 134 57 C118 52, 82 52, 62 56 Z" fill="${accColor}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="100" y1="22" x2="102" y2="28" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    case 'beanie':
      return `<path d="M64 60 C65 34, 82 28, 100 28 C118 28, 135 34, 136 60 Z" fill="${accColor}" stroke="${ink}" stroke-width="3"/>
      <rect x="61" y="52" width="78" height="12" rx="6" fill="${accColor}" stroke="${ink}" stroke-width="3"/>`;
    case 'headphones':
      return `<path d="M61 82 C61 42, 139 42, 139 82" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <rect x="53" y="77" width="11" height="24" rx="5" fill="${accColor}" stroke="${ink}" stroke-width="2.8"/>
      <rect x="136" y="77" width="11" height="24" rx="5" fill="${accColor}" stroke="${ink}" stroke-width="2.8"/>`;
    case 'headband':
      return `<path d="M64 69 C74 44, 126 44, 136 69" fill="none" stroke="${accColor}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M64 69 C74 44, 126 44, 136 69" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

export const notionColorStyle: Style<NotionColorOptions> = {
  meta,
  schema,
  create: ({ prng, options }) => {
    const skinColor = hex(prng.pick(options.skinColor ?? SKIN_COLORS, 'ffffff'));
    const hairColor = hex(prng.pick(options.hairColor ?? HAIR_COLORS, '18181b'));
    const clothingColor = hex(prng.pick(options.clothingColor ?? CLOTHING_COLORS, '2c4c3b'));
    const glassesColor = hex(prng.pick(options.glassesColor ?? GLASSES_COLORS, '18181b'));
    const accessoryColor = hex(prng.pick(options.accessoryColor ?? ACCESSORY_COLORS, 'f59e0b'));
    const inkColor = hex(prng.pick(options.inkColor ?? INK_COLORS, '18181b'));

    const clothing = prng.pick(options.clothing ?? [...CLOTHING_VARIANTS], 'crewneck');
    const hair = prng.pick(options.hair ?? [...HAIR_VARIANTS], 'curlyCrop');
    const eyes = prng.pick(options.eyes ?? [...EYES_VARIANTS], 'calmDots');
    const brows = prng.pick(options.brows ?? [...BROWS_VARIANTS], 'naturalArc');
    const nose = prng.pick(options.nose ?? [...NOSE_VARIANTS], 'notionHook');
    const mouth = prng.pick(options.mouth ?? [...MOUTH_VARIANTS], 'gentleSmile');
    const cheek = prng.pick(options.cheek ?? [...CHEEK_VARIANTS], 'rosy');

    const showGlasses = prng.bool(options.glassesProbability ?? 45);
    const glasses = showGlasses
      ? prng.pick(options.glasses ?? [...GLASSES_VARIANTS], 'roundWire')
      : undefined;

    const showAccessory = prng.bool(options.accessoriesProbability ?? 30);
    const accessory = showAccessory
      ? prng.pick(options.accessories ?? [...ACCESSORY_VARIANTS], 'pearlStuds')
      : undefined;

    const body = `
      ${renderHairBack(hair, hairColor, inkColor)}
      ${renderClothing(clothing, clothingColor, inkColor)}
      <path d="M89 122 L89 142 C93 147, 107 147, 111 142 L111 122 Z" fill="${skinColor}" stroke="${inkColor}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M89 127 C95 133, 105 133, 111 127" fill="none" stroke="${inkColor}" stroke-opacity="0.28" stroke-width="3"/>
      <circle cx="65" cy="91" r="7.5" fill="${skinColor}" stroke="${inkColor}" stroke-width="3.1"/>
      <circle cx="135" cy="91" r="7.5" fill="${skinColor}" stroke="${inkColor}" stroke-width="3.1"/>
      <path d="M66 78 C66 47, 134 47, 134 78 C134 114, 119 129, 100 129 C81 129, 66 114, 66 78 Z" fill="${skinColor}" stroke="${inkColor}" stroke-width="3.3" stroke-linejoin="round"/>
      ${renderCheek(cheek, inkColor)}
      ${renderBrows(brows, inkColor)}
      ${renderEyes(eyes, inkColor)}
      ${renderNose(nose, inkColor)}
      ${renderMouth(mouth, inkColor)}
      ${renderHairFront(hair, hairColor, inkColor)}
      ${glasses ? renderGlasses(glasses, glassesColor) : ''}
      ${accessory ? renderAccessory(accessory, accessoryColor, inkColor) : ''}
    `;

    return {
      attributes: {
        viewBox: '0 0 200 200',
        fill: 'none',
      },
      body,
      extra: () => ({
        clothing,
        hair,
        eyes,
        brows,
        nose,
        mouth,
        cheek,
        glasses: glasses ?? 'none',
        accessories: accessory ?? 'none',
        skinColor,
        hairColor,
        clothingColor,
      }),
    };
  },
};
