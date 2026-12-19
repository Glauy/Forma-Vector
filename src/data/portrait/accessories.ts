import type { VectorComponent } from '../../types/vector-core';
import { darkenHex } from '../../utils/color';
import { num, str } from './svgPrimitives';

function modeFlag(p: Record<string, string | number | boolean>): 'color' | 'clay' | 'sketch' {
  if (p.renderMode === 'line-sketch') return 'sketch';
  if (p.renderMode === 'clay-mono') return 'clay';
  return 'color';
}

/**
 * 1. EYEWEAR (5 styles mounted on Head.eye-bridge)
 */
export const EYEWEAR_COMPONENTS: VectorComponent[] = [
  {
    id: 'eyewear-none',
    name: 'No Eyewear',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'accessory-eyewear', localOrder: 10, render: () => '' }],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyewear'] },
  },
  {
    id: 'eyewear-round-wire',
    name: 'Architectural Round',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -20, width: 110, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Frame Ink', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'frames',
        slot: 'accessory-eyewear',
        localOrder: 10,
        label: 'Wire Round Frames',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `
            <circle cx="-21" cy="1" r="14.5" fill="rgba(255,255,255,0.12)" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" />
            <circle cx="21" cy="1" r="14.5" fill="rgba(255,255,255,0.12)" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" />
            <path d="M-6.5 0 Q0 -4 6.5 0" fill="none" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linecap="round" />
            <line x1="-35.5" y1="-1" x2="-49" y2="-3" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <line x1="35.5" y1="-1" x2="49" y2="-3" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyewear', 'round'] },
  },
  {
    id: 'eyewear-tinted-acetate',
    name: 'Tinted Acetate',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -20, width: 110, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Frame Ink', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Tint Color', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'acetate-frames',
        slot: 'accessory-eyewear',
        localOrder: 10,
        label: 'Bold Acetate Sunglasses',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const tint = str(p, 'accentColor', '#D94426');
          const op = modeFlag(p) === 'sketch' ? '0.08' : '0.28';
          return `
            <rect x="-37" y="-11" width="32" height="22" rx="5" fill="${tint}" fill-opacity="${op}" stroke="${ink}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <rect x="5" y="-11" width="32" height="22" rx="5" fill="${tint}" fill-opacity="${op}" stroke="${ink}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <line x1="-5" y1="-3" x2="5" y2="-3" stroke="${ink}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <line x1="-37" y1="-4" x2="-50" y2="-6" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" />
            <line x1="37" y1="-4" x2="50" y2="-6" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" />
            <line x1="-29" y1="-6" x2="-21" y2="4" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.65" />
            <line x1="13" y1="-6" x2="21" y2="4" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.65" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyewear', 'acetate'] },
  },
  {
    id: 'eyewear-tortoise-square',
    name: 'Tortoise Square',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -20, width: 110, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Frame Ink', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'tortoise-square',
        slot: 'accessory-eyewear',
        localOrder: 10,
        label: 'Tortoise Browline Frames',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const rim = modeFlag(p) === 'color' ? '#6B3E26' : ink;
          return `
            <rect x="-36" y="-10" width="30" height="21" rx="4" fill="rgba(255,255,255,0.1)" stroke="${rim}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <rect x="6" y="-10" width="30" height="21" rx="4" fill="rgba(255,255,255,0.1)" stroke="${rim}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <line x1="-6" y1="-2" x2="6" y2="-2" stroke="${rim}" stroke-width="${(w * 1.1).toFixed(2)}" />
            <line x1="-36" y1="-3" x2="-49" y2="-5" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" />
            <line x1="36" y1="-3" x2="49" y2="-5" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['eyewear', 'tortoise'] },
  },
  {
    id: 'eyewear-half-rim',
    name: 'Half-Rim Scholar',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -20, width: 110, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Frame Ink', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'half-rim',
        slot: 'accessory-eyewear',
        localOrder: 10,
        label: 'Half-Rim Reading Frames',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `
            <path d="M-36 -8 L-7 -8 L-8 8 C-14 11 -28 11 -35 7 Z" fill="rgba(255,255,255,0.1)" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" />
            <path d="M7 -8 L36 -8 L35 7 C28 11 14 11 8 8 Z" fill="rgba(255,255,255,0.1)" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" />
            <path d="M-37 -8 L-6 -8 M6 -8 L37 -8 M-6 -4 Q0 -6 6 -4" fill="none" stroke="${ink}" stroke-width="${(w * 1.15).toFixed(2)}" stroke-linecap="round" />
            <line x1="-36" y1="-6" x2="-49" y2="-7" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <line x1="36" y1="-6" x2="49" y2="-7" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['eyewear', 'scholar'] },
  },
];

/**
 * 2. HEADWEAR & HAIR ORNAMENTS (9 styles aligned snugly to crown & chignons)
 */
export const HEADWEAR_COMPONENTS: VectorComponent[] = [
  {
    id: 'headwear-none',
    name: 'Bare Head',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -120, width: 160, height: 100 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'accessory-headwear', localOrder: 10, render: () => '' }],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['headwear'] },
  },
  {
    id: 'headwear-wool-beret',
    name: 'Painter Beret',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -125, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Beret Wool', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'beret',
        slot: 'accessory-headwear',
        localOrder: 10,
        label: 'Tilted Wool Beret',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const wool = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const fold = m === 'sketch' ? ink : darkenHex(wool, 0.24);
          return `
            <g transform="rotate(-8 0 -64)">
              <path d="M-54 -48 C-66 -78 -36 -104 8 -102 C48 -100 72 -74 56 -48 C34 -56 -22 -58 -54 -48 Z" fill="${wool}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-46 -49 C-18 -57 22 -55 48 -49" fill="none" stroke="${fold}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linecap="round" />
              <path d="M4 -102 L8 -113" fill="none" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['headwear', 'beret'] },
  },
  {
    id: 'headwear-studio-headphones',
    name: 'Studio Headphones',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -120, width: 180, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Cup Accent', type: 'color', defaultValue: '#D94426' },
      { key: 'garmentSecondary', label: 'Band Trim', type: 'color', defaultValue: '#E9E2D4' },
    ],
    fragments: [
      {
        id: 'headphones-band',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Headband & Ear Cups',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const accent = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const trim = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          return `
            <path d="M-56 -8 C-62 -56 -34 -88 0 -88 C34 -88 62 -56 56 -8" fill="none" stroke="${ink}" stroke-width="${(w * 2.4).toFixed(2)}" stroke-linecap="round" />
            <path d="M-56 -8 C-62 -56 -34 -88 0 -88 C34 -88 62 -56 56 -8" fill="none" stroke="${trim}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
            <rect x="-66" y="-14" width="16" height="36" rx="7" fill="${accent}" stroke="${ink}" stroke-width="${w}" />
            <rect x="50" y="-14" width="16" height="36" rx="7" fill="${accent}" stroke="${ink}" stroke-width="${w}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['headwear', 'audio'] },
  },
  {
    id: 'headwear-knit-beanie',
    name: 'Ribbed Studio Beanie',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -125, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Knit Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'beanie',
        slot: 'accessory-headwear',
        localOrder: 10,
        label: 'Cuffed Ribbed Beanie',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const wool = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const cuff = m === 'sketch' ? '#F4F4F5' : darkenHex(wool, 0.18);
          return `
            <path d="M-54 -46 C-56 -88 -26 -108 0 -108 C26 -108 56 -88 54 -46 Z" fill="${wool}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <rect x="-56" y="-58" width="112" height="22" rx="9" fill="${cuff}" stroke="${ink}" stroke-width="${w}" />
            <path d="M-32 -56 L-32 -38 M-10 -56 L-10 -38 M12 -56 L12 -38 M34 -56 L34 -38" stroke="${ink}" stroke-width="${(w * 0.45).toFixed(2)}" opacity="0.4" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['headwear', 'beanie'] },
  },
  {
    id: 'headwear-jade-hairpin',
    name: 'Jade Tassel Hairpin',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -130, width: 180, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Jade & Tassel', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'hairpin-shaft-back',
        slot: 'headwear-back',
        localOrder: 10,
        label: 'Hairpin Shaft Piercing Crown & Chignon',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `
            <line x1="-18" y1="-64" x2="54" y2="-92" stroke="${ink}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
      {
        id: 'hairpin-finial-front',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Jade Cabochon & Silk Tassel',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const jade = m === 'color' ? '#6AA88D' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const accent = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          return `
            <circle cx="54" cy="-92" r="5.2" fill="${jade}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" />
            <circle cx="54" cy="-84" r="2.7" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.6).toFixed(2)}" />
            <line x1="54" y1="-81" x2="54" y2="-63" stroke="${accent}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['headwear', 'neo-chinese', 'hairpin'] },
  },
  {
    id: 'headwear-jade-crown',
    name: 'Silver Jade Guan',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -125, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Jade Stone', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'guan-coronet-back',
        slot: 'headwear-back',
        localOrder: 10,
        label: 'Silver Crown & Pin',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const silver = m === 'color' ? '#E2E8F0' : m === 'clay' ? '#EAE6DF' : '#FFFFFF';
          return `
            <path d="M-20 -78 L-16 -96 L16 -96 L20 -78 Z" fill="${silver}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linejoin="round" />
            <line x1="-28" y1="-89" x2="28" y2="-89" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
      {
        id: 'guan-band-front',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Forehead Band & Jade Centerpiece',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const jade = m === 'color' ? '#6AA88D' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          return `
            <path d="M-32 -76 Q0 -88 32 -76" fill="none" stroke="${ink}" stroke-width="${(w * 0.92).toFixed(2)}" stroke-linecap="round" />
            <circle cx="0" cy="-86" r="4.5" fill="${jade}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['headwear', 'crown', 'neo-chinese'] },
  },
  {
    id: 'headwear-pearl-comb',
    name: 'Pearl Crown Comb',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -120, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Band Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'pearl-comb',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Arched Pearl Hair Comb',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const accent = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M20 -72 Q46 -64 56 -36" fill="none" stroke="${accent}" stroke-width="${(w * 1.25).toFixed(2)}" stroke-linecap="round" />
            <circle cx="22" cy="-72" r="3.2" fill="#FFFFFF" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="33" cy="-68" r="3.6" fill="#FFFFFF" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="44" cy="-60" r="3.6" fill="#FFFFFF" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="52" cy="-48" r="3.2" fill="#FFFFFF" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['headwear', 'pearl', 'neo-chinese'] },
  },
  {
    id: 'headwear-osmanthus-clip',
    name: 'Osmanthus Blossom Clip',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -115, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Blossom Tone', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'osmanthus-clip',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Dainty Blossom Hairpin',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const petal = m === 'sketch' ? '#FFFFFF' : m === 'clay' ? '#EAE6DF' : str(p, 'accentColor', '#D94426');
          const core = m === 'color' ? '#F6E3B4' : '#FFFFFF';
          const fw = (w * 0.65).toFixed(2);
          return `
            <g transform="translate(46 -46)">
              <circle cx="-4.5" cy="-2" r="4.4" fill="${petal}" stroke="${ink}" stroke-width="${fw}" />
              <circle cx="4.5" cy="-2" r="4.4" fill="${petal}" stroke="${ink}" stroke-width="${fw}" />
              <circle cx="0" cy="-6" r="4.4" fill="${petal}" stroke="${ink}" stroke-width="${fw}" />
              <circle cx="-2.8" cy="3.5" r="4.2" fill="${petal}" stroke="${ink}" stroke-width="${fw}" />
              <circle cx="2.8" cy="3.5" r="4.2" fill="${petal}" stroke="${ink}" stroke-width="${fw}" />
              <circle cx="0" cy="-1" r="2.6" fill="${core}" stroke="${ink}" stroke-width="${fw}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['headwear', 'floral', 'neo-chinese'] },
  },
  {
    id: 'headwear-silk-ribbon',
    name: 'Silk Crown Ribbon',
    category: 'headwear',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -115, width: 180, height: 110 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Ribbon Silk', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'silk-ribbon-bow',
        slot: 'accessory-headwear',
        localOrder: 12,
        label: 'Crown Ribbon Bow',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const fill = m === 'sketch' ? '#FFFFFF' : m === 'clay' ? '#EAE6DF' : str(p, 'accentColor', '#D94426');
          const tail = m === 'sketch' ? ink : fill;
          const fw = (w * 0.72).toFixed(2);
          return `
            <g transform="translate(42 -58) rotate(18)">
              <path d="M0 0 L-12 -6 L-9 6 Z" fill="${fill}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
              <path d="M0 0 L12 -6 L9 6 Z" fill="${fill}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
              <path d="M-2 3 Q-5 15 -7 24" fill="none" stroke="${tail}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
              <path d="M2 3 Q7 15 9 24" fill="none" stroke="${tail}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
              <circle cx="0" cy="0" r="3" fill="${fill}" stroke="${ink}" stroke-width="${fw}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['headwear', 'ribbon', 'neo-chinese'] },
  },
];

/**
 * 3. EAR JEWELRY (5 sculptural earring options)
 */
export const EAR_JEWELRY_COMPONENTS: VectorComponent[] = [
  {
    id: 'ear-none',
    name: 'No Earrings',
    category: 'ear-jewelry',
    domain: 'portrait-dna',
    viewBox: { minX: -70, minY: -20, width: 140, height: 60 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'accessory-ear', localOrder: 10, render: () => '' }],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['jewelry'] },
  },
  {
    id: 'ear-brass-hoops',
    name: 'Brass Hoops',
    category: 'ear-jewelry',
    domain: 'portrait-dna',
    viewBox: { minX: -70, minY: -20, width: 140, height: 60 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'hoops',
        slot: 'accessory-ear',
        localOrder: 10,
        label: 'Sculptural Hoops',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const brass = modeFlag(p) === 'color' ? '#E0A63A' : '#D4CFC5';
          return `
            <circle cx="-55" cy="24" r="7.5" fill="none" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" />
            <circle cx="55" cy="24" r="7.5" fill="none" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" />
            ${modeFlag(p) !== 'sketch' ? `<circle cx="-55" cy="24" r="6" fill="none" stroke="${brass}" stroke-width="${(w * 0.55).toFixed(2)}" /><circle cx="55" cy="24" r="6" fill="none" stroke="${brass}" stroke-width="${(w * 0.55).toFixed(2)}" />` : ''}
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['jewelry', 'hoops'] },
  },
  {
    id: 'ear-pearl-drops',
    name: 'Ceramic Drops',
    category: 'ear-jewelry',
    domain: 'portrait-dna',
    viewBox: { minX: -70, minY: -20, width: 140, height: 60 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Drop Glaze', type: 'color', defaultValue: '#E9E2D4' },
    ],
    fragments: [
      {
        id: 'drops',
        slot: 'accessory-ear',
        localOrder: 10,
        label: 'Drop Earrings',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const glaze = modeFlag(p) === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          return `
            <line x1="-54" y1="18" x2="-54" y2="25" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <circle cx="-54" cy="29" r="4.8" fill="${glaze}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <line x1="54" y1="18" x2="54" y2="25" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <circle cx="54" cy="29" r="4.8" fill="${glaze}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['jewelry', 'drops'] },
  },
  {
    id: 'ear-jade-drops',
    name: 'Jade Teardrop',
    category: 'ear-jewelry',
    domain: 'portrait-dna',
    viewBox: { minX: -70, minY: -20, width: 140, height: 60 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'jade-drops',
        slot: 'accessory-ear',
        localOrder: 10,
        label: 'Celadon Jade Drops',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const jade = m === 'color' ? '#6AA88D' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const fw = (w * 0.68).toFixed(2);
          return `
            <line x1="-54" y1="17" x2="-54" y2="24" stroke="${ink}" stroke-width="${fw}" />
            <path d="M-54 24 C-59 29 -59 36 -54 37 C-49 36 -49 29 -54 24 Z" fill="${jade}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <line x1="54" y1="17" x2="54" y2="24" stroke="${ink}" stroke-width="${fw}" />
            <path d="M54 24 C49 29 49 36 54 37 C59 36 59 29 54 24 Z" fill="${jade}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['jewelry', 'jade', 'neo-chinese'] },
  },
  {
    id: 'ear-silver-bars',
    name: 'Linear Silver Bars',
    category: 'ear-jewelry',
    domain: 'portrait-dna',
    viewBox: { minX: -70, minY: -20, width: 140, height: 60 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'silver-bars',
        slot: 'accessory-ear',
        localOrder: 10,
        label: 'Architectural Bar Drops',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const fill = modeFlag(p) === 'sketch' ? '#FFFFFF' : '#E5E7EB';
          return `
            <rect x="-56" y="18" width="4" height="17" rx="1.5" fill="${fill}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <rect x="52" y="18" width="4" height="17" rx="1.5" fill="${fill}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['jewelry', 'modern'] },
  },
];

/**
 * 4. NECKWEAR & BROOCHES (6 styles mounted on Pose.neck-collar at (200, 274))
 */
export const NECKWEAR_COMPONENTS: VectorComponent[] = [
  {
    id: 'neckwear-none',
    name: 'Clean Collar',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 100 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'accessory-neck', localOrder: 10, render: () => '' }],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['neckwear'] },
  },
  {
    id: 'neckwear-silk-scarf',
    name: 'Knotted Silk Scarf',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 100 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Silk Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'silk-scarf',
        slot: 'accessory-neck',
        localOrder: 10,
        label: 'Editorial Neck Scarf',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const silk = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const tail = m === 'sketch' ? '#F4F4F5' : darkenHex(silk, 0.18);
          return `
            <path d="M-24 -8 C-14 6 14 6 24 -8 L20 12 C6 20 -6 20 -20 12 Z" fill="${silk}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <path d="M6 14 L22 44 L10 50 L-2 18 Z" fill="${tail}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linejoin="round" />
            <circle cx="2" cy="14" r="6" fill="${silk}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['neckwear', 'scarf'] },
  },
  {
    id: 'neckwear-jade-pendant',
    name: 'Cinnabar Jade Pendant',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 110 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Silk Cord', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'jade-pendant',
        slot: 'accessory-neck',
        localOrder: 10,
        label: 'Jade Bi-Disc Necklace',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const cord = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          const jade = m === 'color' ? '#6AA88D' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          return `
            <path d="M-15 -2 Q-8 22 0 42 Q8 22 15 -2" fill="none" stroke="${cord}" stroke-width="${(w * 0.68).toFixed(2)}" stroke-linecap="round" />
            <circle cx="0" cy="46" r="9.5" fill="${jade}" stroke="${ink}" stroke-width="${(w * 0.74).toFixed(2)}" />
            <circle cx="0" cy="46" r="3" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.55).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['neckwear', 'jade', 'neo-chinese'] },
  },
  {
    id: 'neckwear-cloud-lock',
    name: 'Silver Cloud Pendant',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 110 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Bead Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'cloud-lock',
        slot: 'accessory-neck',
        localOrder: 10,
        label: 'Silver Collar Chain & Cloud Locket',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const silver = m === 'color' ? '#E5E7EB' : m === 'clay' ? '#EAE6DF' : '#FFFFFF';
          const bead = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          const fw = (w * 0.7).toFixed(2);
          return `
            <path d="M-21 -2 Q0 28 21 -2" fill="none" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M-12 20 C-8 14 8 14 12 20 C14 29 6 34 0 34 C-6 34 -14 29 -12 20 Z" fill="${silver}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <circle cx="0" cy="24" r="3" fill="${bead}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['neckwear', 'silver', 'neo-chinese'] },
  },
  {
    id: 'neckwear-camera-strap',
    name: 'Neck-Strap Camera',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 120 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Top Plate', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Strap Woven', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'neck-camera',
        slot: 'accessory-neck',
        localOrder: 10,
        label: 'Neck Strap & Chest Camera',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const plate = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          const body = m === 'color' ? '#2A292E' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const accent = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          return `
            <path d="M-23 -10 L-16 46 M23 -10 L16 46" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            <rect x="-21" y="42" width="42" height="27" rx="4" fill="${body}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" />
            <rect x="-21" y="42" width="42" height="9" rx="2" fill="${plate}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
            <circle cx="0" cy="57" r="9.5" fill="${plate}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
            <circle cx="0" cy="57" r="5.6" fill="${m === 'sketch' ? '#FFFFFF' : '#1D2638'}" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" />
            <circle cx="12" cy="40" r="2.6" fill="${accent}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['neckwear', 'camera'] },
  },
  {
    id: 'neckwear-ginkgo-brooch',
    name: 'Brass Ginkgo Brooch',
    category: 'neckwear',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 100 },
    anchors: [{ id: 'collar', label: 'Collar Mount', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'ginkgo-brooch',
        slot: 'accessory-neck',
        localOrder: 12,
        label: 'Lapel Ginkgo Pin',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const brass = m === 'color' ? '#E0A63A' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          return `
            <g transform="translate(-28 28) rotate(-14)">
              <path d="M0 12 L0 2 C-11 -2 -14 -14 -2 -14 L0 -7 L2 -14 C14 -14 11 -2 0 2 Z" fill="${brass}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linejoin="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['neckwear', 'brooch', 'neo-chinese'] },
  },
];

/**
 * 5. HAND PROPS (8 Modern & Neo-Chinese props mounted on Pose.hand-grip)
 */
export const HAND_PROP_COMPONENTS: VectorComponent[] = [
  {
    id: 'prop-none',
    name: 'Empty Hand',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -50, width: 100, height: 100 },
    anchors: [{ id: 'grip', label: 'Prop Grip', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'hand-prop-back', localOrder: 10, render: () => '' }],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop'] },
  },
  {
    id: 'prop-ceramic-cup',
    name: 'Ceramic Espresso',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -40, minY: -40, width: 80, height: 80 },
    anchors: [{ id: 'grip', label: 'Cup Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Cup Glaze', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Cup Band', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'cup-vessel',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Cup Vessel (Behind Fingers)',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const glaze = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          const accent = m === 'sketch' ? '#F4F4F5' : str(p, 'accentColor', '#D94426');
          const coffee = m === 'sketch' ? '#FFFFFF' : m === 'clay' ? '#CBC3B6' : '#4A2E20';
          return `
            <path d="M-16 -14 L18 -14 L14 18 C13 24 -11 24 -12 18 Z" fill="${glaze}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linejoin="round" />
            <ellipse cx="1" cy="-14" rx="17" ry="4.5" fill="${coffee}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" />
            <path d="M-14 0 L16 0 L15 7 L-13 7 Z" fill="${accent}" />
            <path d="M-6 -26 C-9 -34 -3 -38 -6 -44 M6 -24 C3 -32 9 -36 6 -42" fill="none" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linecap="round" opacity="0.55" />
          `;
        },
      },
      {
        id: 'cup-handle',
        slot: 'hand-prop-front',
        localOrder: 10,
        label: 'Cup Rim Lip',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `<path d="M-16 -14 C-10 -9 12 -9 18 -14" fill="none" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linecap="round" />`;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'coffee'] },
  },
  {
    id: 'prop-analog-camera',
    name: 'Rangefinder Camera',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -40, width: 100, height: 80 },
    anchors: [{ id: 'grip', label: 'Camera Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Top Plate', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Shutter Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'camera-body',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Rangefinder Chassis',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const silver = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          const body = m === 'color' ? '#2A292E' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const accent = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          return `
            <rect x="-26" y="-16" width="54" height="34" rx="4" fill="${body}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" />
            <rect x="-26" y="-16" width="54" height="11" rx="3" fill="${silver}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" />
            <circle cx="14" cy="-19" r="3.5" fill="${accent}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <rect x="-18" y="-13" width="9" height="6" fill="${ink}" />
          `;
        },
      },
      {
        id: 'camera-lens',
        slot: 'hand-prop-front',
        localOrder: 12,
        label: 'Protruding Lens',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const silver = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          return `
            <circle cx="-1" cy="3" r="13.5" fill="${silver}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" />
            <circle cx="-1" cy="3" r="8.5" fill="${m === 'sketch' ? '#FFFFFF' : '#1D2638'}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <circle cx="2" cy="0" r="2.6" fill="#FFFFFF" opacity="0.7" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'camera'] },
  },
  {
    id: 'prop-botanical-stem',
    name: 'Botanical Branch',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -80, width: 100, height: 140 },
    anchors: [{ id: 'grip', label: 'Stem Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Blossom Tone', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'stem-branch',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Branch & Leaves',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const stemColor = m === 'color' ? '#3D634D' : ink;
          const leafColor = m === 'color' ? '#4E785E' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const blossom = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const core = m === 'color' ? '#F6E3B4' : '#FFFFFF';
          return `
            <path d="M4 38 C2 10 8 -26 -2 -68" fill="none" stroke="${stemColor}" stroke-width="${(w * 1.15).toFixed(2)}" stroke-linecap="round" />
            <path d="M4 -20 C-14 -26 -20 -42 -4 -44 C4 -38 8 -28 4 -20 Z" fill="${leafColor}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <path d="M2 -42 C18 -48 26 -62 12 -64 C2 -58 -2 -50 2 -42 Z" fill="${leafColor}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <circle cx="-3" cy="-70" r="8" fill="${blossom}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
            <circle cx="-3" cy="-70" r="3" fill="${core}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'botanical'] },
  },
  {
    id: 'prop-sketchbook',
    name: 'Linen Sketchbook',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -50, width: 100, height: 100 },
    anchors: [{ id: 'grip', label: 'Book Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Cover Cloth', type: 'color', defaultValue: '#D94426' },
      { key: 'garmentSecondary', label: 'Page Edge', type: 'color', defaultValue: '#E9E2D4' },
    ],
    fragments: [
      {
        id: 'sketchbook-cover',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Hardcover Sketchbook',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const cover = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const pages = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          const spine = m === 'sketch' ? '#F4F4F5' : darkenHex(cover, 0.28);
          return `
            <g transform="rotate(10)">
              <rect x="-24" y="-26" width="46" height="58" rx="3" fill="${cover}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" />
              <rect x="-24" y="-26" width="9" height="58" rx="2" fill="${spine}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" />
              <rect x="-8" y="-12" width="22" height="10" fill="${pages}" stroke="${ink}" stroke-width="${(w * 0.6).toFixed(2)}" />
              <line x1="16" y1="-26" x2="16" y2="32" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'sketchbook'] },
  },
  {
    id: 'prop-folding-fan',
    name: 'Ink Folding Fan',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -70, width: 120, height: 100 },
    anchors: [{ id: 'grip', label: 'Fan Pivot', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Fan Paper', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Seal Stamp', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'folding-fan',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Bamboo Ribbed Fan',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const paper = m === 'sketch' ? '#FFFFFF' : str(p, 'garmentSecondary', '#E9E2D4');
          const rib = m === 'color' ? '#B68B59' : ink;
          const seal = m === 'sketch' ? ink : str(p, 'accentColor', '#D94426');
          const fw = (w * 0.68).toFixed(2);
          return `
            <g transform="rotate(14)">
              <path d="M0 10 L-44 -42 A56 56 0 0 1 44 -42 Z" fill="${paper}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
              <path d="M0 10 L-22 -24 M0 10 L0 -26 M0 10 L22 -24" stroke="${rib}" stroke-width="${fw}" />
              <circle cx="18" cy="-34" r="3.6" fill="${seal}" />
              <circle cx="0" cy="10" r="3" fill="${ink}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['prop', 'neo-chinese', 'fan'] },
  },
  {
    id: 'prop-celadon-teacup',
    name: 'Celadon Teacup',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -40, minY: -40, width: 80, height: 80 },
    anchors: [{ id: 'grip', label: 'Cup Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'celadon-cup',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Celadon Bowl & Saucer',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const bowl = m === 'color' ? '#7DA894' : m === 'clay' ? '#D6D0C5' : '#FFFFFF';
          const tea = m === 'color' ? '#A4C4B2' : m === 'clay' ? '#E8E3DA' : '#FFFFFF';
          const saucer = m === 'color' ? '#5D3F2E' : m === 'clay' ? '#C7BFB2' : '#FFFFFF';
          return `
            <path d="M-18 -6 Q0 24 18 -6 Z" fill="${bowl}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <ellipse cx="0" cy="-6" rx="18" ry="4.2" fill="${tea}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <path d="M-22 14 L22 14 L16 20 L-16 20 Z" fill="${saucer}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" stroke-linejoin="round" />
            <path d="M-4 -18 C-7 -26 -2 -30 -4 -36 M6 -16 C3 -24 8 -28 6 -34" fill="none" stroke="${ink}" stroke-width="${(w * 0.48).toFixed(2)}" stroke-linecap="round" opacity="0.5" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['prop', 'neo-chinese', 'tea'] },
  },
  {
    id: 'prop-woven-tote',
    name: 'Artisan Leather Tote',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -40, width: 100, height: 110 },
    anchors: [{ id: 'grip', label: 'Handle Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Leather Tone', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'tote-bag',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Structured Tote Bag',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const leather = m === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const shade = m === 'sketch' ? ink : darkenHex(leather, 0.22);
          return `
            <path d="M-12 18 C-12 -6 14 -6 14 18" fill="none" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            <rect x="-24" y="18" width="50" height="54" rx="5" fill="${leather}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" />
            <line x1="-22" y1="30" x2="24" y2="30" stroke="${shade}" stroke-width="${(w * 0.72).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['prop', 'modern', 'tote'] },
  },
];
