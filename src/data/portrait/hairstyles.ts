import type { VectorComponent } from '../../types/vector-core';
import { num, str } from './svgPrimitives';

/**
 * HAIR BACK SILHOUETTES (13 Modern & Neo-Chinese hairstyles)
 */
export const HAIR_BACK_COMPONENTS: VectorComponent[] = [
  {
    id: 'hair-back-crop',
    name: 'Tailored Crop',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -100, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'back-crown',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Short Nape Silhouette',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C44 -84 61 -54 58 -12 C56 4 50 18 44 26 L-44 26 C-50 18 -56 4 -58 -12 C-61 -54 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'crop'] },
  },
  {
    id: 'hair-back-french-bob',
    name: 'French Bob',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -100, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'back-bob',
        slot: 'hair-back',
        localOrder: 10,
        label: 'French Bob Back Mass',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C48 -84 67 -50 67 -6 C68 30 62 58 48 70 C28 66 -28 66 -48 70 C-62 58 -68 30 -67 -6 C-67 -50 -48 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-56 12 C-58 34 -54 52 -46 62 M56 12 C58 34 54 52 46 62" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'bob'] },
  },
  {
    id: 'hair-back-long-waves',
    name: 'Long Editorial Waves',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -100, width: 200, height: 260 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'back-waves',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Long Flowing Back Hair',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C48 -84 68 -52 70 -4 C72 42 84 82 72 136 C56 146 34 148 20 140 L-20 140 C-34 148 -56 146 -72 136 C-84 82 -72 42 -70 -4 C-68 -52 -48 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-58 26 C-62 66 -66 98 -58 128 M58 26 C62 66 66 98 58 128" fill="none" stroke="${hi}" stroke-width="${(w * 0.7).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'waves'] },
  },
  {
    id: 'hair-back-atelier-bun',
    name: 'Sculpted Top Bun',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -130, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'accentColor', label: 'Hairpin Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'top-bun',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Chignon & Hair Tie',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M-24 -78 C-32 -106 -14 -120 0 -118 C18 -120 34 -104 24 -78 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-12 -104 C-4 -110 8 -110 14 -102" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            <path d="M-20 -80 Q0 -75 20 -80" fill="none" stroke="${accent}" stroke-width="${(w * 1.4).toFixed(2)}" stroke-linecap="round" />
            <path d="M0 -84 C44 -84 58 -52 55 -10 L-55 -10 C-58 -52 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['hair', 'bun'] },
  },
  {
    id: 'hair-back-curly-halo',
    name: 'Curly Halo',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -115, width: 200, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'halo-curls',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Cloud Curl Halo',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M-46 38 C-68 38 -78 18 -72 0 C-84 -16 -78 -42 -60 -52 C-62 -74 -40 -92 -20 -88 C-8 -102 18 -102 28 -86 C50 -90 68 -70 64 -48 C82 -36 84 -10 72 4 C76 22 66 38 46 38 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-56 -38 C-48 -44 -42 -42 -40 -34 M42 -58 C50 -62 56 -56 54 -48" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['hair', 'curly'] },
  },
  {
    id: 'hair-back-cloud-chignon',
    name: 'Cloud Low Chignon',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -100, width: 200, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'accentColor', label: 'Tie Silk', type: 'color', defaultValue: '#D94426' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'cloud-chignon',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Continuous Nape & Low Side Cloud Chignon',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <!-- Continuous nape contour flowing into an upper-nape sculpted side chignon -->
              <path d="M0 -84 C46 -84 61 -50 58 -10 C57 4 56 14 68 18 C79 22 81 42 66 48 C54 53 43 44 38 36 L-34 38 C-50 26 -58 4 -58 -10 C-61 -50 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M54 22 C63 23 68 30 64 38" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
              <path d="M46 18 Q52 30 46 42" fill="none" stroke="${accent}" stroke-width="${(w * 1.4).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'neo-chinese'] },
  },
  {
    id: 'hair-back-hime-long',
    name: 'Silk Hime Long',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -100, width: 200, height: 260 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'hime-back',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Straight Silk Hime Layers',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C46 -84 64 -52 65 -6 L66 138 L44 142 L34 68 L-34 68 L-44 142 L-66 138 L-65 -6 C-64 -52 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-56 32 L-56 128 M56 32 L56 128" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['hair', 'hime', 'neo-chinese'] },
  },
  {
    id: 'hair-back-half-up',
    name: 'Bamboo Half-Up',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -120, width: 200, height: 270 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'accentColor', label: 'Ribbon Tie', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'half-up',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Half-Up Crown Knot & Flowing Tail',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M-18 -80 C-22 -102 -10 -110 0 -108 C12 -110 22 -100 18 -78 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-15 -83 L15 -83" stroke="${accent}" stroke-width="${(w * 1.4).toFixed(2)}" stroke-linecap="round" />
            <path d="M0 -84 C46 -84 62 -50 62 -6 C62 48 64 98 54 128 C30 134 -30 134 -54 128 C-64 98 -62 48 -62 -6 C-62 -50 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['hair', 'half-up', 'neo-chinese'] },
  },
  {
    id: 'hair-back-osmanthus-buns',
    name: 'Osmanthus Double Buns',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -105, minY: -120, width: 210, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'accentColor', label: 'Ribbon Tie', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'osmanthus-buns',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Twin Crown Cloud Buns',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M-42 -58 C-62 -62 -76 -78 -64 -94 C-52 -108 -30 -96 -28 -74 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M42 -58 C62 -62 76 -78 64 -94 C52 -108 30 -96 28 -74 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-56 -84 C-50 -90 -42 -90 -38 -82 M56 -84 C50 -90 42 -90 38 -82" fill="none" stroke="${hi}" stroke-width="${(w * 0.62).toFixed(2)}" stroke-linecap="round" />
            <path d="M-44 -58 L-28 -74 M44 -58 L28 -74" stroke="${accent}" stroke-width="${(w * 1.4).toFixed(2)}" stroke-linecap="round" />
            <path d="M0 -84 C44 -84 58 -52 56 -10 C54 12 48 26 42 32 L-42 32 C-48 26 -54 12 -56 -10 C-58 -52 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'buns', 'neo-chinese'] },
  },
  {
    id: 'hair-back-high-ponytail',
    name: 'High Sword Ponytail',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -100, minY: -125, width: 220, height: 260 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'accentColor', label: 'Ponytail Tie', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'high-ponytail',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Sweeping High Ponytail',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M10 -82 C20 -106 54 -106 68 -74 C82 -42 84 22 68 78 C58 58 52 28 50 -6 C48 -38 34 -68 10 -82 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M36 -84 C54 -60 66 -12 63 48" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            <path d="M8 -84 L26 -74" stroke="${accent}" stroke-width="${(w * 1.5).toFixed(2)}" stroke-linecap="round" />
            <path d="M0 -84 C44 -84 58 -52 55 -10 L-55 -10 C-58 -52 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'ponytail', 'neo-chinese'] },
  },
  {
    id: 'hair-back-republican-wave',
    name: 'Soft Retro Wave Bob',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -95, minY: -100, width: 190, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
      { key: 'hairVolume', label: 'Hair Volume', type: 'number', defaultValue: 1, min: 0.9, max: 1.15, step: 0.02 },
    ],
    fragments: [
      {
        id: 'retro-wave',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Sculpted Retro Wave Bob',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          const vol = num(p, 'hairVolume', 1);
          return `
            <g transform="scale(${vol.toFixed(2)})">
              <path d="M0 -84 C48 -84 68 -50 64 -10 C61 8 71 24 64 42 C58 58 46 66 34 66 L-34 66 C-46 66 -58 58 -64 42 C-71 24 -61 8 -64 -10 C-68 -50 -48 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
              <path d="M-56 16 C-62 30 -56 46 -46 56 M56 16 C62 30 56 46 46 56" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'retro', 'neo-chinese'] },
  },
  {
    id: 'hair-back-scholar-topknot',
    name: 'Scholar Topknot',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -90, minY: -125, width: 180, height: 220 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'accentColor', label: 'Crown Tie', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'scholar-topknot',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Dignified Crown Topknot',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M-15 -78 C-17 -99 -8 -108 0 -108 C8 -108 17 -99 15 -78 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-13 -82 L13 -82" stroke="${accent}" stroke-width="${(w * 1.25).toFixed(2)}" stroke-linecap="round" />
            <path d="M0 -84 C44 -84 59 -54 57 -12 C56 4 50 18 44 26 L-44 26 C-50 18 -56 4 -57 -12 C-59 -54 -44 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'scholar', 'neo-chinese'] },
  },
  {
    id: 'hair-back-side-braid',
    name: 'Woven Side Braid',
    category: 'hair-back',
    domain: 'portrait-dna',
    viewBox: { minX: -95, minY: -100, width: 190, height: 240 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'accentColor', label: 'Braid Tie', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'braid-nape',
        slot: 'hair-back',
        localOrder: 10,
        label: 'Soft Nape Silhouette',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          return `
            <path d="M0 -84 C46 -84 63 -50 61 -8 C60 22 54 44 44 54 L-44 54 C-54 44 -60 22 -61 -8 C-63 -50 -46 -84 0 -84 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'braid-front-tail',
        slot: 'hair-front',
        localOrder: 6,
        label: 'Shoulder Woven Braid',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.88).toFixed(2);
          return `
            <g>
              <ellipse cx="-48" cy="40" rx="8" ry="9" transform="rotate(-8 -48 40)" fill="${hair}" stroke="${ink}" stroke-width="${fw}" />
              <ellipse cx="-45" cy="54" rx="7.6" ry="8.8" transform="rotate(8 -45 54)" fill="${hair}" stroke="${ink}" stroke-width="${fw}" />
              <ellipse cx="-47" cy="68" rx="7.2" ry="8.4" transform="rotate(-8 -47 68)" fill="${hair}" stroke="${ink}" stroke-width="${fw}" />
              <ellipse cx="-44" cy="82" rx="6.6" ry="7.8" transform="rotate(8 -44 82)" fill="${hair}" stroke="${ink}" stroke-width="${fw}" />
              <path d="M-50 92 C-47 104 -39 109 -38 103 C-37 96 -38 91 -41 89 Z" fill="${hair}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
              <line x1="-51" y1="90" x2="-38" y2="89" stroke="${accent}" stroke-width="${(w * 1.15).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['hair', 'braid', 'neo-chinese'] },
  },
];

/**
 * HAIR FRONT FRINGES (8 Modern & Neo-Chinese front silhouettes)
 */
export const HAIR_FRONT_COMPONENTS: VectorComponent[] = [
  {
    id: 'hair-front-swept-part',
    name: 'Side-Swept Part',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-part',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Swept Fringe',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-53 -16 C-54 -56 -30 -78 2 -78 C34 -78 55 -54 53 -14 C47 -32 34 -46 14 -48 C-4 -36 -28 -30 -44 -20 C-48 -14 -50 -8 -53 -16 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-24 -64 C-6 -68 16 -64 30 -52" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['fringe', 'part'] },
  },
  {
    id: 'hair-front-blunt-bangs',
    name: 'Architectural Bangs',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-bangs',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Blunt Fringe & Temple Strands',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-54 -10 C-56 -56 -34 -78 0 -78 C34 -78 56 -56 54 -10 L46 -8 L42 -30 C16 -27 -16 -27 -42 -30 L-46 -8 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-16 -52 C-4 -54 8 -54 18 -51 M-22 -30 L-20 -42 M14 -30 L13 -41" fill="none" stroke="${hi}" stroke-width="${(w * 0.58).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['fringe', 'bangs'] },
  },
  {
    id: 'hair-front-curtain-locks',
    name: 'Curtain Framing',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-curtain',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Middle-Part Curtain Strands',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M0 -78 C-34 -78 -56 -52 -54 -6 C-52 8 -46 18 -42 20 C-44 0 -38 -26 -2 -56 C-10 -34 -18 -20 -4 0 C-28 -26 -46 -40 0 -78 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M0 -78 C34 -78 56 -52 54 -6 C52 8 46 18 42 20 C44 0 38 -26 2 -56 C10 -34 18 -20 4 0 C28 -26 46 -40 0 -78 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-28 -58 C-38 -44 -44 -28 -44 -14 M28 -58 C38 -44 44 -28 44 -14" fill="none" stroke="${hi}" stroke-width="${(w * 0.6).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['fringe', 'curtain'] },
  },
  {
    id: 'hair-front-messy-wisps',
    name: 'Messy Studio Wisps',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-wisps',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Artistic Loose Strands',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-52 -16 C-54 -56 -32 -78 0 -78 C32 -78 54 -56 52 -16 C44 -34 32 -44 22 -30 C16 -44 6 -48 -4 -26 C-12 -42 -22 -46 -32 -28 C-38 -36 -46 -32 -52 -16 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-18 -58 C-4 -64 12 -62 24 -52" fill="none" stroke="${hi}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['fringe', 'wisps'] },
  },
  {
    id: 'hair-front-air-bangs',
    name: 'Airy Wispy Fringe',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'front-air-bangs',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Feathered Airy Fringe',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-53 -12 C-54 -56 -32 -78 0 -78 C32 -78 54 -56 53 -12 C48 -28 42 -42 32 -48 C24 -36 16 -28 8 -48 C2 -30 -4 -26 -10 -48 C-18 -30 -24 -28 -32 -48 C-42 -42 -48 -28 -53 -12 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['fringe', 'airy'] },
  },
  {
    id: 'hair-front-jade-locks',
    name: 'Sculpted Cheek Locks',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 170 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-jade-locks',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Soft Center Part & Temple Wisps',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-54 -12 C-56 -54 -34 -78 0 -78 C34 -78 56 -54 54 -12 C48 -36 30 -50 6 -48 Q0 -44 -6 -48 C-30 -50 -48 -36 -54 -12 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-47 -12 C-49 6 -48 22 -42 32" fill="none" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linecap="round" />
            <path d="M47 -12 C49 6 48 22 42 32" fill="none" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linecap="round" />
            <path d="M-18 -60 C-6 -64 6 -64 18 -60" fill="none" stroke="${hi}" stroke-width="${(w * 0.6).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['fringe', 'neo-chinese'] },
  },
  {
    id: 'hair-front-scholar-part',
    name: 'Scholar 3/7 Part',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-scholar-part',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Dignified Side Part',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-54 -10 C-54 -54 -30 -78 4 -78 C34 -78 54 -54 54 -10 C48 -32 34 -46 10 -48 C-6 -49 -18 -39 -26 -46 C-38 -36 -48 -24 -54 -10 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-24 -62 C-8 -66 10 -65 24 -56" fill="none" stroke="${hi}" stroke-width="${(w * 0.62).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['fringe', 'scholar', 'neo-chinese'] },
  },
  {
    id: 'hair-front-republican-wave',
    name: 'Retro S-Wave Fringe',
    category: 'hair-front',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -95, width: 160, height: 150 },
    anchors: [{ id: 'head-center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Hair Base', type: 'color', defaultValue: '#27242A' },
      { key: 'hairHighlight', label: 'Hair Highlight', type: 'color', defaultValue: '#4E4956' },
    ],
    fragments: [
      {
        id: 'front-retro-wave',
        slot: 'hair-front',
        localOrder: 10,
        label: 'Vintage Finger-Wave Forehead Fringe',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const hair = str(p, 'hairBase', '#27242A');
          const hi = str(p, 'hairHighlight', '#4E4956');
          return `
            <path d="M-54 -10 C-56 -52 -32 -78 2 -78 C36 -78 56 -52 54 -10 C46 -34 32 -48 10 -46 C-4 -45 -16 -34 -32 -32 C-42 -30 -49 -20 -54 -10 Z" fill="${hair}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-28 -44 C-12 -52 4 -54 18 -60" fill="none" stroke="${hi}" stroke-width="${(w * 0.62).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['fringe', 'retro', 'neo-chinese'] },
  },
];
