import type { VectorComponent } from '../../types/vector-core';
import { num, str } from './svgPrimitives';

const HAIR_PARAMS = [
  { key: 'inkWeight', label: 'Ink Weight', type: 'number' as const, defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
  { key: 'inkColor', label: 'Ink Color', type: 'color' as const, defaultValue: '#191920' },
  { key: 'hairBase', label: 'Hair Base', type: 'color' as const, defaultValue: '#27242A' },
  { key: 'hairHighlight', label: 'Hair Highlight', type: 'color' as const, defaultValue: '#4E4956' },
  { key: 'accentColor', label: 'Hair Ribbon', type: 'color' as const, defaultValue: '#D94426' },
  { key: 'hairVolume', label: 'Hair Volume', type: 'number' as const, defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
];

/**
 * Extended Modern & Neo-Chinese hairstyles (adapted cleanly to VectorCore's 19-slot head-center anchor space).
 */
export const EXTENDED_HAIR_BACK_COMPONENTS: VectorComponent[] = [
  {
    id: 'hair-back-wolf-mullet',
    name: 'Layered Wolf Mullet',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -100, width: 200, height: 240 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'wolf-mullet-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Layered Shag & Flared Nape',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C46 -84 66 -54 64 -10 C64 20 72 48 80 76 L62 72 L68 96 L46 84 C26 92 -26 92 -46 84 L-68 96 L-62 72 L-80 76 C-72 48 -64 20 -64 -10 C-66 -54 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-54 18 C-60 44 -64 62 -56 76 M54 18 C60 44 64 62 56 76" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'modern', 'wolf'] },
  },
  {
    id: 'hair-back-low-ponytail',
    name: 'Low Ribbed Ponytail',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -95, minY: -100, width: 190, height: 260 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'low-pony-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Low Tied Ponytail Silhouette',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C45 -84 62 -52 60 -10 C58 18 50 42 36 52 L-36 52 C-50 42 -58 18 -60 -10 C-62 -52 -45 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-16 48 C-28 74 -34 114 -24 146 C-12 152 14 152 24 144 C32 114 26 74 16 48 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-6 66 C-10 96 -10 122 -6 140 M8 68 C10 96 10 120 6 138" fill="none" stroke="${hi}" stroke-width="${(w * 0.6).toFixed(2)}" stroke-linecap="round" />
              <rect x="-15" y="45" width="30" height="8" rx="4" fill="${accent}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'modern', 'neo-chinese', 'ponytail'] },
  },
  {
    id: 'hair-back-ming-side-buns',
    name: 'Ming Twin Cloud Buns',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -110, minY: -115, width: 220, height: 240 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'ming-twin-buns',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Ming-Style Sculpted Twin Side Loops',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M-46 -68 C-74 -84 -94 -58 -84 -28 C-78 -10 -62 -2 -48 -10 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M46 -68 C74 -84 94 -58 84 -28 C78 -10 62 -2 48 -10 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-68 -56 C-76 -46 -74 -30 -64 -22 M68 -56 C76 -46 74 -30 64 -22" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
              <path d="M0 -84 C46 -84 63 -50 61 -8 C60 28 56 62 48 92 L-48 92 C-56 62 -60 28 -61 -8 C-63 -50 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-58 -22 L-64 10 M58 -22 L64 10" fill="none" stroke="${accent}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'neo-chinese', 'ming'] },
  },
  {
    id: 'hair-back-wavy-curtain',
    name: 'Soft Wavy Mid-Length',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -100, width: 200, height: 240 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'wavy-curtain-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Soft S-Wave Mid Silhouette',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C48 -84 68 -52 68 -8 C68 18 78 36 74 62 C70 84 62 102 44 104 C20 102 -20 102 -44 104 C-62 102 -70 84 -74 62 C-78 36 -68 18 -68 -8 C-68 -52 -48 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-58 14 C-64 34 -56 54 -62 76 C-64 86 -58 94 -50 96 M58 14 C64 34 56 54 62 76 C64 86 58 94 50 96" fill="none" stroke="${hi}" stroke-width="${(w * 0.68).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'modern', 'neo-chinese', 'wavy'] },
  },
  {
    id: 'hair-back-textured-quiff',
    name: 'Textured Quiff',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -115, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'quiff-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Elevated Quiff Crown',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M-12 -98 C24 -106 58 -84 62 -44 C64 -18 56 6 46 22 L-46 22 C-56 6 -62 -16 -58 -48 C-56 -76 -38 -92 -12 -98 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-24 -86 C0 -92 28 -84 44 -68" fill="none" stroke="${hi}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'modern', 'quiff'] },
  },
  {
    id: 'hair-back-ink-crop',
    name: 'Ink Scholar Crop',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -100, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: HAIR_PARAMS,
    fragments: [
      {
        id: 'ink-crop-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Refined Tapered Nape',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C44 -84 62 -52 60 -8 C58 18 52 38 40 48 L-40 48 C-52 38 -58 18 -60 -8 C-62 -52 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-48 16 C-46 30 -40 40 -34 44 M48 16 C46 30 40 40 34 44" fill="none" stroke="${hi}" stroke-width="${(w * 0.6).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'neo-chinese', 'short'] },
  },
];
