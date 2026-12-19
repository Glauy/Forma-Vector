import type { VectorComponent } from '../../types/vector-core';
import { darkenHex } from '../../utils/color';
import { HEAD_ANCHORS, HEAD_SHARED_PARAMETERS, num, str } from './svgPrimitives';

/**
 * Helper to avoid stark colorful blush/pigment pops in clay-mono / line-sketch modes
 */
function isSketchMode(p: Record<string, string | number | boolean>): boolean {
  return p.renderMode === 'line-sketch';
}

function isClayMode(p: Record<string, string | number | boolean>): boolean {
  return p.renderMode === 'clay-mono';
}

/**
 * 1. HEAD SHAPES (5 balanced, harmonious head contours with zero pinch/distortion)
 */
export const HEAD_SHAPE_COMPONENTS: VectorComponent[] = [
  {
    id: 'head-editorial-oval',
    name: 'Editorial Oval',
    category: 'head',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -90, width: 160, height: 170 },
    anchors: HEAD_ANCHORS,
    parameters: HEAD_SHARED_PARAMETERS,
    fragments: [
      {
        id: 'ears-and-contour',
        slot: 'head-base',
        localOrder: 10,
        label: 'Skull, Jaw & Ears',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const op = num(p, 'shadeContrast', 0.85);
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M-50 -8 C-62 -10 -65 14 -51 20 Z" fill="${shadow}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-55 0 C-58 4 -55 11 -52 12" fill="none" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M50 -8 C62 -10 65 14 51 20 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M55 0 C58 4 55 11 52 12" fill="none" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M0 -72 C36 -72 52 -46 51 -10 C50 24 38 46 18 56 C7 61 -7 61 -18 56 C-38 46 -50 24 -51 -10 C-52 -46 -36 -72 0 -72 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-49 -10 C-48 22 -36 44 -17 54 C-8 58 2 58 9 57 C-16 49 -35 28 -39 -12 C-41 -36 -33 -55 -20 -65 C-39 -56 -50 -36 -49 -10 Z" fill="${shadow}" opacity="${(op * 0.55).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['head', 'oval'] },
  },
  {
    id: 'head-sculpted-jaw',
    name: 'Sculpted Square',
    category: 'head',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -90, width: 160, height: 170 },
    anchors: HEAD_ANCHORS,
    parameters: HEAD_SHARED_PARAMETERS,
    fragments: [
      {
        id: 'ears-and-contour',
        slot: 'head-base',
        localOrder: 10,
        label: 'Sculpted Jaw & Ears',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const op = num(p, 'shadeContrast', 0.85);
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M-51 -8 C-63 -8 -65 15 -50 21 Z" fill="${shadow}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M51 -8 C63 -8 65 15 50 21 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M0 -72 C38 -72 53 -48 52 -10 L49 26 C46 39 32 50 14 57 C5 60 -5 60 -14 57 C-32 50 -46 39 -49 26 L-52 -10 C-53 -48 -38 -72 0 -72 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-49 25 L-44 -14 C-42 -40 -34 -56 -22 -65 C-40 -56 -51 -37 -50 -10 L-47 25 C-44 38 -31 48 -14 55 L-3 57 C-24 51 -42 39 -49 25 Z" fill="${shadow}" opacity="${(op * 0.6).toFixed(2)}" />
            <path d="M-24 38 C-16 44 -8 47 0 47" fill="none" stroke="${shadow}" stroke-width="${fw}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['head', 'square'] },
  },
  {
    id: 'head-heart-taper',
    name: 'Delicate Heart',
    category: 'head',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -90, width: 160, height: 170 },
    anchors: HEAD_ANCHORS,
    parameters: HEAD_SHARED_PARAMETERS,
    fragments: [
      {
        id: 'ears-and-contour',
        slot: 'head-base',
        localOrder: 10,
        label: 'Tapered Chin & Cheekbones',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const op = num(p, 'shadeContrast', 0.85);
          return `
            <path d="M-50 -8 C-62 -9 -64 13 -49 18 Z" fill="${shadow}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M50 -8 C62 -9 64 13 49 18 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M0 -72 C37 -72 54 -44 52 -12 C50 14 33 41 11 56 C4 61 -4 61 -11 56 C-33 41 -50 14 -52 -12 C-54 -44 -37 -72 0 -72 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-50 -12 C-48 14 -32 39 -11 54 L-1 58 C-21 44 -38 22 -41 -12 C-43 -36 -34 -56 -20 -66 C-39 -56 -52 -37 -50 -12 Z" fill="${shadow}" opacity="${(op * 0.55).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['head', 'heart'] },
  },
  {
    id: 'head-jade-oval',
    name: 'Jade Melon-Seed',
    category: 'head',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -90, width: 160, height: 170 },
    anchors: HEAD_ANCHORS,
    parameters: HEAD_SHARED_PARAMETERS,
    fragments: [
      {
        id: 'ears-and-contour',
        slot: 'head-base',
        localOrder: 10,
        label: 'Harmonious Jade Oval',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const op = num(p, 'shadeContrast', 0.85);
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M-49 -8 C-60 -9 -62 13 -49 18 Z" fill="${shadow}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-54 0 C-56 4 -54 10 -51 12" fill="none" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M49 -8 C60 -9 62 13 49 18 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M54 0 C56 4 54 10 51 12" fill="none" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M0 -72 C36 -72 51 -46 50 -10 C49 20 35 45 14 56 C5 60 -5 60 -14 56 C-35 45 -49 20 -50 -10 C-51 -46 -36 -72 0 -72 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-48 -10 C-47 19 -33 43 -13 54 C-5 58 2 58 7 57 C-15 49 -34 26 -38 -12 C-40 -36 -32 -55 -19 -65 C-38 -56 -49 -36 -48 -10 Z" fill="${shadow}" opacity="${(op * 0.42).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['head', 'neo-chinese'] },
  },
  {
    id: 'head-gentle-round',
    name: 'Warm Soft Round',
    category: 'head',
    domain: 'portrait-dna',
    viewBox: { minX: -80, minY: -90, width: 160, height: 170 },
    anchors: HEAD_ANCHORS,
    parameters: HEAD_SHARED_PARAMETERS,
    fragments: [
      {
        id: 'ears-and-contour',
        slot: 'head-base',
        localOrder: 10,
        label: 'Soft Rounded Cheeks',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const op = num(p, 'shadeContrast', 0.85);
          return `
            <path d="M-52 -7 C-64 -7 -65 15 -51 20 Z" fill="${shadow}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M52 -7 C64 -7 65 15 51 20 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M0 -72 C38 -72 54 -46 54 -8 C54 26 40 48 18 57 C7 61 -7 61 -18 57 C-40 48 -54 26 -54 -8 C-54 -46 -38 -72 0 -72 Z" fill="${skin}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M-52 -8 C-52 24 -38 45 -17 55 L-3 58 C-23 48 -40 24 -42 -10 C-44 -34 -35 -54 -21 -65 C-40 -55 -52 -35 -52 -8 Z" fill="${shadow}" opacity="${(op * 0.48).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['head', 'round'] },
  },
];

/**
 * 2. EYES (8 luminous, balanced eye silhouettes — zero caricature or distortion)
 */
export const EYES_COMPONENTS: VectorComponent[] = [
  {
    id: 'eyes-calm-almond',
    name: 'Calm Almond',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Almond Eyes',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          const fw = (w * 0.55).toFixed(2);
          return `
            <path d="M-31 -4 C-24 -9 -14 -8 -10 -3" fill="none" stroke="${lid}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M10 -3 C14 -8 24 -9 31 -4" fill="none" stroke="${lid}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M-32 0 C-26 -5 -15 -5 -9 0 C-14 4 -26 4 -32 0 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linejoin="round" />
            <path d="M9 0 C15 -5 26 -5 32 0 C26 4 14 4 9 0 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linejoin="round" />
            <circle cx="-20" cy="0" r="3.8" fill="${ink}" />
            <circle cx="20" cy="0" r="3.8" fill="${ink}" />
            <circle cx="-18.7" cy="-1.3" r="1.2" fill="#FFFFFF" />
            <circle cx="21.3" cy="-1.3" r="1.2" fill="#FFFFFF" />
            <path d="M-34 -1 C-27 -6 -15 -6 -8 0" fill="none" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            <path d="M8 0 C15 -6 27 -6 34 -1" fill="none" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyes', 'calm'] },
  },
  {
    id: 'eyes-lidded-studio',
    name: 'Lidded Editorial',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Half-Lidded Eyes',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          const fw = (w * 0.6).toFixed(2);
          return `
            <path d="M-32 -2 C-24 -6 -14 -5 -9 -1 L-9 2 C-15 4 -26 4 -32 1 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <path d="M9 -1 C14 -5 24 -6 32 -2 L32 1 C26 4 15 4 9 2 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <circle cx="-19" cy="0.6" r="3.4" fill="${ink}" />
            <circle cx="21" cy="0.6" r="3.4" fill="${ink}" />
            <circle cx="-18" cy="-0.4" r="1" fill="#FFFFFF" />
            <circle cx="22" cy="-0.4" r="1" fill="#FFFFFF" />
            <path d="M-34 -2 L-9 -1" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M9 -1 L34 -2" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M-30 -6 C-23 -8 -16 -8 -11 -5" fill="none" stroke="${lid}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M11 -5 C16 -8 23 -8 30 -6" fill="none" stroke="${lid}" stroke-width="${fw}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyes', 'editorial'] },
  },
  {
    id: 'eyes-bright-curious',
    name: 'Bright Curious',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Wide Expressive Eyes',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          return `
            <ellipse cx="-21" cy="0" rx="10.5" ry="6.5" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <ellipse cx="21" cy="0" rx="10.5" ry="6.5" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <circle cx="-21" cy="0" r="4.8" fill="${ink}" />
            <circle cx="21" cy="0" r="4.8" fill="${ink}" />
            <circle cx="-19.2" cy="-1.8" r="1.6" fill="#FFFFFF" />
            <circle cx="22.8" cy="-1.8" r="1.6" fill="#FFFFFF" />
            <path d="M-33 -2 C-27 -8 -15 -8 -10 -2" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M10 -2 C15 -8 27 -8 33 -2" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M-29 -9 C-23 -12 -16 -12 -12 -9" fill="none" stroke="${lid}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linecap="round" />
            <path d="M12 -9 C16 -12 23 -12 29 -9" fill="none" stroke="${lid}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyes', 'curious'] },
  },
  {
    id: 'eyes-warm-crescent',
    name: 'Warm Crescent',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Smiling Crescent Eyes',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `
            <path d="M-31 1 C-25 -6 -15 -6 -10 1" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M10 1 C15 -6 25 -6 31 1" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M-32 1 L-35 -1" fill="none" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" stroke-linecap="round" />
            <path d="M32 1 L35 -1" fill="none" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyes', 'crescent'] },
  },
  {
    id: 'eyes-phoenix-slant',
    name: 'Luminous Phoenix Almond',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Refined Graceful Phoenix Almond Eyes',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          const sketch = isSketchMode(p);
          return `
            <path d="M-31 -5.5 C-24 -9 -15 -8 -10 -4.5" fill="none" stroke="${lid}" stroke-width="${(w * 0.52).toFixed(2)}" stroke-linecap="round" />
            <path d="M10 -4.5 C15 -8 24 -9 31 -5.5" fill="none" stroke="${lid}" stroke-width="${(w * 0.52).toFixed(2)}" stroke-linecap="round" />
            <path d="M-33 -0.5 C-26 -5 -15 -5 -9 -0.2 C-14 3.8 -25 3.6 -31 0.5 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linejoin="round" />
            <path d="M33 -0.5 C26 -5 15 -5 9 -0.2 C14 3.8 25 3.6 31 0.5 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linejoin="round" />
            <circle cx="-20.5" cy="-0.2" r="3.9" fill="${ink}" />
            <circle cx="20.5" cy="-0.2" r="3.9" fill="${ink}" />
            ${!sketch ? `<circle cx="-19.1" cy="-1.6" r="1.35" fill="#FFFFFF" /><circle cx="21.9" cy="-1.6" r="1.35" fill="#FFFFFF" />` : ''}
            <path d="M-35 -1.4 C-27 -5.5 -15.5 -5.2 -9 -0.2" fill="none" stroke="${ink}" stroke-width="${(w * 1.02).toFixed(2)}" stroke-linecap="round" />
            <path d="M35 -1.4 C27 -5.5 15.5 -5.2 9 -0.2" fill="none" stroke="${ink}" stroke-width="${(w * 1.02).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['eyes', 'neo-chinese'] },
  },
  {
    id: 'eyes-clear-gaze',
    name: 'Clear Poised Gaze',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Warm Crisp Ink Pupils & Lash Arc',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          const sketch = isSketchMode(p);
          return `
            <path d="M-31 -4.2 Q-20 -7.5 -10 -3.5" fill="none" stroke="${ink}" stroke-width="${(w * 0.96).toFixed(2)}" stroke-linecap="round" />
            <path d="M31 -4.2 Q20 -7.5 10 -3.5" fill="none" stroke="${ink}" stroke-width="${(w * 0.96).toFixed(2)}" stroke-linecap="round" />
            <circle cx="-20" cy="0.2" r="4.4" fill="${ink}" />
            <circle cx="20" cy="0.2" r="4.4" fill="${ink}" />
            ${!sketch ? `<circle cx="-18.4" cy="-1.5" r="1.45" fill="#FFFFFF" /><circle cx="21.6" cy="-1.5" r="1.45" fill="#FFFFFF" />` : ''}
            <path d="M-28 -8.5 C-23 -11 -16 -11 -12 -8.5" fill="none" stroke="${lid}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linecap="round" />
            <path d="M12 -8.5 C16 -11 23 -11 28 -8.5" fill="none" stroke="${lid}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['eyes', 'minimal', 'neo-chinese'] },
  },
  {
    id: 'eyes-soft-dusk',
    name: 'Soft Dusk Gaze',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Eyelid Shade', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Soft Dusk Upper Lash & Lower Aegyo Shade',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lid = str(p, 'skinShadow', '#DFAC8E');
          const sketch = isSketchMode(p);
          return `
            <path d="M-32 -2 C-25 -7 -15 -7 -9 -2" fill="none" stroke="${ink}" stroke-width="${(w * 0.96).toFixed(2)}" stroke-linecap="round" />
            <path d="M9 -2 C15 -7 25 -7 32 -2" fill="none" stroke="${ink}" stroke-width="${(w * 0.96).toFixed(2)}" stroke-linecap="round" />
            <circle cx="-20.5" cy="0.2" r="4.2" fill="${ink}" />
            <circle cx="20.5" cy="0.2" r="4.2" fill="${ink}" />
            ${!sketch ? `<circle cx="-19" cy="-1.4" r="1.35" fill="#FFFFFF" /><circle cx="22" cy="-1.4" r="1.35" fill="#FFFFFF" />` : ''}
            <path d="M-26 6.2 Q-20 8.2 -14 6.2" fill="none" stroke="${lid}" stroke-width="${(w * 0.55).toFixed(2)}" stroke-linecap="round" />
            <path d="M14 6.2 Q20 8.2 26 6.2" fill="none" stroke="${lid}" stroke-width="${(w * 0.55).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['eyes', 'dusk', 'neo-chinese'] },
  },
  {
    id: 'eyes-serene-gaze',
    name: 'Serene Scholar Gaze',
    category: 'eyes',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -20, width: 100, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'eye-pair',
        slot: 'face-features',
        localOrder: 20,
        label: 'Poised Gentle Ink Pupils',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sketch = isSketchMode(p);
          return `
            <path d="M-31 -3 Q-20 -6.8 -10 -3" fill="none" stroke="${ink}" stroke-width="${(w * 0.94).toFixed(2)}" stroke-linecap="round" />
            <path d="M10 -3 Q20 -6.8 31 -3" fill="none" stroke="${ink}" stroke-width="${(w * 0.94).toFixed(2)}" stroke-linecap="round" />
            <circle cx="-20" cy="0.3" r="3.9" fill="${ink}" />
            <circle cx="20" cy="0.3" r="3.9" fill="${ink}" />
            ${!sketch ? `<circle cx="-18.7" cy="-1.1" r="1.2" fill="#FFFFFF" /><circle cx="21.3" cy="-1.1" r="1.2" fill="#FFFFFF" />` : ''}
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['eyes', 'scholar', 'neo-chinese'] },
  },
];

/**
 * 3. BROWS (5 graphic eyebrow styles)
 */
export const BROWS_COMPONENTS: VectorComponent[] = [
  {
    id: 'brows-natural-arch',
    name: 'Natural Arch',
    category: 'brows',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -28, width: 100, height: 24 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'hairBase', label: 'Brow Color', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'brows',
        slot: 'face-features',
        localOrder: 25,
        label: 'Arched Eyebrows',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const color = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-34 -14 C-26 -19 -15 -18 -9 -14" fill="none" stroke="${color}" stroke-width="${(w * 1.15).toFixed(2)}" stroke-linecap="round" />
            <path d="M9 -14 C15 -18 26 -19 34 -14" fill="none" stroke="${color}" stroke-width="${(w * 1.15).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['brows'] },
  },
  {
    id: 'brows-thick-straight',
    name: 'Thick Graphic',
    category: 'brows',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -28, width: 100, height: 24 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [{ key: 'hairBase', label: 'Brow Color', type: 'color', defaultValue: '#27242A' }],
    fragments: [
      {
        id: 'brows',
        slot: 'face-features',
        localOrder: 25,
        label: 'Graphic Straight Brows',
        render: (p) => {
          const color = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-35 -14 L-9 -17 L-8 -13 L-34 -11 Z" fill="${color}" />
            <path d="M35 -14 L9 -17 L8 -13 L34 -11 Z" fill="${color}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['brows', 'graphic'] },
  },
  {
    id: 'brows-inquisitive',
    name: 'Asymmetric Raised',
    category: 'brows',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -28, width: 100, height: 24 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'hairBase', label: 'Brow Color', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'brows',
        slot: 'face-features',
        localOrder: 25,
        label: 'Asymmetric Brows',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const color = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-34 -14 C-25 -16 -16 -16 -9 -14" fill="none" stroke="${color}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
            <path d="M9 -16 C16 -22 26 -22 34 -17" fill="none" stroke="${color}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['brows', 'asymmetric'] },
  },
  {
    id: 'brows-willow-leaf',
    name: 'Willow Leaf',
    category: 'brows',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -28, width: 100, height: 24 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'hairBase', label: 'Brow Color', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'brows',
        slot: 'face-features',
        localOrder: 25,
        label: 'Graceful Willow Brows',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const color = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-34 -13.5 C-25 -18.2 -15.5 -17.8 -9 -14" fill="none" stroke="${color}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linecap="round" />
            <path d="M9 -14 C15.5 -17.8 25 -18.2 34 -13.5" fill="none" stroke="${color}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['brows', 'neo-chinese'] },
  },
  {
    id: 'brows-scholar-straight',
    name: 'Scholar Poised Brow',
    category: 'brows',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -28, width: 100, height: 24 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'hairBase', label: 'Brow Color', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'brows',
        slot: 'face-features',
        localOrder: 25,
        label: 'Poised Straight Sword Brows',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const color = str(p, 'hairBase', '#27242A');
          return `
            <path d="M-34 -15.5 Q-22 -15.5 -9 -13.8" fill="none" stroke="${color}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M34 -15.5 Q22 -15.5 9 -13.8" fill="none" stroke="${color}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['brows', 'scholar', 'neo-chinese'] },
  },
];

/**
 * 4. NOSES (4 architectural nose lines)
 */
export const NOSE_COMPONENTS: VectorComponent[] = [
  {
    id: 'nose-ligne-angle',
    name: 'Crisp Ligne Angle',
    category: 'nose',
    domain: 'portrait-dna',
    viewBox: { minX: -20, minY: -15, width: 40, height: 40 },
    anchors: [{ id: 'bridge', label: 'Nose Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Nose Shadow', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'nose',
        slot: 'face-features',
        localOrder: 22,
        label: 'Angled Nose',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          return `
            <path d="M-1 -6 L-6 12 C-6 15 -1 16 4 14" fill="${shadow}" opacity="0.7" />
            <path d="M0 -6 L-5 11 C-5 14 -1 15 4 14" fill="none" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['nose'] },
  },
  {
    id: 'nose-soft-tip',
    name: 'Delicate Tip',
    category: 'nose',
    domain: 'portrait-dna',
    viewBox: { minX: -20, minY: -15, width: 40, height: 40 },
    anchors: [{ id: 'bridge', label: 'Nose Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Nose Shadow', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'nose',
        slot: 'face-features',
        localOrder: 22,
        label: 'Soft Tip Nose',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          return `
            <ellipse cx="0" cy="12" rx="6" ry="3.5" fill="${shadow}" opacity="0.65" />
            <path d="M-5 11 C-2 15 2 15 5 11" fill="none" stroke="${ink}" stroke-width="${(w * 0.74).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['nose'] },
  },
  {
    id: 'nose-sculpted-bridge',
    name: 'Architectural Bridge',
    category: 'nose',
    domain: 'portrait-dna',
    viewBox: { minX: -20, minY: -15, width: 40, height: 40 },
    anchors: [{ id: 'bridge', label: 'Nose Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'skinShadow', label: 'Nose Shadow', type: 'color', defaultValue: '#DFAC8E' },
    ],
    fragments: [
      {
        id: 'nose',
        slot: 'face-features',
        localOrder: 22,
        label: 'Architectural Nose',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          return `
            <path d="M1 -8 L-1 14 L7 13 Z" fill="${shadow}" opacity="0.65" />
            <path d="M1 -8 L-1 14 C2 16 5 15 7 13" fill="none" stroke="${ink}" stroke-width="${(w * 0.76).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['nose'] },
  },
  {
    id: 'nose-minimal-curve',
    name: 'Minimalist Ink Curve',
    category: 'nose',
    domain: 'portrait-dna',
    viewBox: { minX: -20, minY: -15, width: 40, height: 40 },
    anchors: [{ id: 'bridge', label: 'Nose Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
    ],
    fragments: [
      {
        id: 'nose',
        slot: 'face-features',
        localOrder: 22,
        label: 'Minimal Curve Nose',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          return `
            <path d="M-1 -2 C-3 5 -3 11 2 13" fill="none" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['nose', 'minimal'] },
  },
];

/**
 * 5. MOUTHS (6 balanced expression & lip color profiles)
 */
export const MOUTH_COMPONENTS: VectorComponent[] = [
  {
    id: 'mouth-serene-smirk',
    name: 'Serene Smirk',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'expressionWarmth', label: 'Smile Lift', type: 'number', defaultValue: 0.5, min: 0, max: 1, step: 0.05 },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Smirk Line',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lift = num(p, 'expressionWarmth', 0.5) * 4;
          return `
            <path d="M-12 ${(-lift * 0.3).toFixed(1)} C-4 3 6 3 13 ${(-lift).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linecap="round" />
            <path d="M-4 6 Q0 8 4 6" fill="none" stroke="${ink}" stroke-width="${(w * 0.45).toFixed(2)}" stroke-linecap="round" opacity="0.55" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['mouth'] },
  },
  {
    id: 'mouth-warm-smile',
    name: 'Warm Smile',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'expressionWarmth', label: 'Smile Lift', type: 'number', defaultValue: 0.6, min: 0, max: 1, step: 0.05 },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Open Warm Smile',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const curve = 5 + num(p, 'expressionWarmth', 0.6) * 5;
          return `
            <path d="M-15 -2 Q0 1 15 -2 C13 ${curve.toFixed(1)} -13 ${curve.toFixed(1)} -15 -2 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['mouth', 'smile'] },
  },
  {
    id: 'mouth-thoughtful-line',
    name: 'Poised Neutral',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Lip Tint', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Neutral Tinted Lip',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const accent = str(p, 'accentColor', '#D94426');
          const lipOp = isSketchMode(p) ? '0' : '0.26';
          return `
            <path d="M-11 0 Q-5 -3 0 -1.5 Q5 -3 11 0 Q6 4 0 4 Q-6 4 -11 0 Z" fill="${accent}" opacity="${lipOp}" />
            <path d="M-12 0 Q0 2 12 0" fill="none" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['mouth', 'neutral'] },
  },
  {
    id: 'mouth-editorial-rouge',
    name: 'Editorial Lip',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Lip Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Bold Editorial Lip',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const accent = isSketchMode(p) ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          return `
            <path d="M-13 0 C-7 -4 -2 -3 0 -1.5 C2 -3 7 -4 13 0 C9 5 4 6 0 6 C-4 6 -9 5 -13 0 Z" fill="${accent}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" stroke-linejoin="round" />
            <path d="M-12 0 Q0 1.5 12 0" fill="none" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['mouth', 'editorial'] },
  },
  {
    id: 'mouth-petal-tint',
    name: 'Soft Rose Lip',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Lip Stain', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Soft Natural Tinted Lip',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const accent = str(p, 'accentColor', '#D94426');
          const tintOp = isSketchMode(p) || isClayMode(p) ? '0.12' : '0.45';
          return `
            <path d="M-11.5 -0.2 C-6 -3.5 -2 -2.6 0 -1 C2 -2.6 6 -3.5 11.5 -0.2 C8 4.4 4 5.2 0 5.2 C-4 5.2 -8 4.4 -11.5 -0.2 Z" fill="${accent}" opacity="${tintOp}" />
            <path d="M-12 -0.5 Q0 2.5 12 -0.5" fill="none" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['mouth', 'neo-chinese'] },
  },
  {
    id: 'mouth-gentle-calm',
    name: 'Gentle Calm Smile',
    category: 'mouth',
    domain: 'portrait-dna',
    viewBox: { minX: -30, minY: -15, width: 60, height: 30 },
    anchors: [{ id: 'center', label: 'Mouth Anchor', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'expressionWarmth', label: 'Smile Lift', type: 'number', defaultValue: 0.55, min: 0, max: 1, step: 0.05 },
    ],
    fragments: [
      {
        id: 'mouth',
        slot: 'face-features',
        localOrder: 24,
        label: 'Poised Gentle Smile',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const lift = 1 + num(p, 'expressionWarmth', 0.55) * 2.5;
          return `
            <path d="M-12 ${(-lift * 0.5).toFixed(1)} Q0 4.5 12 ${(-lift * 0.5).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(w * 0.86).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['mouth', 'calm', 'neo-chinese'] },
  },
];

/**
 * 6. MAKEUP & CHEEK DETAILS (6 refined options with delicate natural rendering)
 */
export const BLUSH_COMPONENTS: VectorComponent[] = [
  {
    id: 'blush-none',
    name: 'Clean Skin',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 60 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [],
    fragments: [{ id: 'none', slot: 'face-features', localOrder: 15, render: () => '' }],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['skin'] },
  },
  {
    id: 'blush-hatch',
    name: 'Ink Hatch Cheek',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 60 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [{ key: 'accentColor', label: 'Cheek Tint', type: 'color', defaultValue: '#D94426' }],
    fragments: [
      {
        id: 'cheek-hatch',
        slot: 'face-features',
        localOrder: 15,
        label: 'Ligne Claire Cheek Hatch',
        render: (p) => {
          const accent = str(p, 'accentColor', '#D94426');
          const fillOp = isSketchMode(p) || isClayMode(p) ? '0.08' : '0.18';
          return `
            <ellipse cx="-29" cy="14" rx="9" ry="5" fill="${accent}" opacity="${fillOp}" />
            <ellipse cx="29" cy="14" rx="9" ry="5" fill="${accent}" opacity="${fillOp}" />
            <path d="M-33 12 L-30 16 M-28 12 L-25 16 M25 12 L28 16 M30 12 L33 16" stroke="${accent}" stroke-width="1.2" stroke-linecap="round" opacity="0.5" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['blush', 'hatch'] },
  },
  {
    id: 'blush-freckles',
    name: 'Editorial Freckles',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 60 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [{ key: 'skinShadow', label: 'Freckle Tone', type: 'color', defaultValue: '#DFAC8E' }],
    fragments: [
      {
        id: 'freckles',
        slot: 'face-features',
        localOrder: 15,
        label: 'Cheek Freckles',
        render: (p) => {
          const tone = darkenHex(str(p, 'skinShadow', '#DFAC8E'), 0.25);
          return `
            <g fill="${tone}" opacity="0.78">
              <circle cx="-27" cy="12" r="1.15" /><circle cx="-33" cy="14" r="1.05" /><circle cx="-23" cy="16" r="1" />
              <circle cx="-30" cy="18" r="1.15" /><circle cx="27" cy="12" r="1.15" /><circle cx="33" cy="14" r="1.05" />
              <circle cx="23" cy="16" r="1" /><circle cx="30" cy="18" r="1.15" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['freckles'] },
  },
  {
    id: 'blush-peach-glow',
    name: 'Peach Mist Blush',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 60 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [{ key: 'accentColor', label: 'Peach Blush', type: 'color', defaultValue: '#D94426' }],
    fragments: [
      {
        id: 'peach-glow',
        slot: 'face-features',
        localOrder: 15,
        label: 'Soft Cheek Mist',
        render: (p) => {
          if (isSketchMode(p)) return '';
          const accent = str(p, 'accentColor', '#D94426');
          const op = isClayMode(p) ? '0.09' : '0.16';
          return `
            <ellipse cx="-29" cy="13.5" rx="10.5" ry="5.5" fill="${accent}" opacity="${op}" />
            <ellipse cx="29" cy="13.5" rx="10.5" ry="5.5" fill="${accent}" opacity="${op}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['makeup', 'blush'] },
  },
  {
    id: 'blush-tear-mole',
    name: 'Beauty Mark & Rouge',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -30, width: 120, height: 60 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [
      { key: 'inkColor', label: 'Mole Ink', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Rouge', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'tear-mole',
        slot: 'face-features',
        localOrder: 26,
        label: 'Subtle Beauty Mark & Soft Tint',
        render: (p) => {
          const ink = str(p, 'inkColor', '#191920');
          const accent = str(p, 'accentColor', '#D94426');
          const op = isSketchMode(p) ? '0' : isClayMode(p) ? '0.08' : '0.14';
          return `
            <ellipse cx="-29" cy="13.5" rx="9" ry="4.8" fill="${accent}" opacity="${op}" />
            <ellipse cx="29" cy="13.5" rx="9" ry="4.8" fill="${accent}" opacity="${op}" />
            <circle cx="25.5" cy="5.5" r="1.25" fill="${ink}" opacity="0.88" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['makeup', 'mole'] },
  },
  {
    id: 'blush-cinnabar-mark',
    name: 'Delicate Plum Huadian',
    category: 'blush',
    domain: 'portrait-dna',
    viewBox: { minX: -60, minY: -40, width: 120, height: 80 },
    anchors: [{ id: 'center', label: 'Head Center', x: 0, y: 0 }],
    parameters: [{ key: 'accentColor', label: 'Huadian Pigment', type: 'color', defaultValue: '#D94426' }],
    fragments: [
      {
        id: 'cinnabar-mark',
        slot: 'face-features',
        localOrder: 26,
        label: 'Fine Plum Blossom Brow Pearl & Mist',
        render: (p) => {
          const accent = isSketchMode(p) ? str(p, 'inkColor', '#191920') : str(p, 'accentColor', '#D94426');
          const blushOp = isSketchMode(p) ? '0' : isClayMode(p) ? '0.08' : '0.14';
          return `
            <g opacity="${isClayMode(p) ? '0.65' : '0.88'}">
              <circle cx="0" cy="-19.5" r="1.2" fill="${accent}" />
              <circle cx="0" cy="-22.2" r="1.1" fill="${accent}" />
              <circle cx="-2.4" cy="-19.5" r="1.1" fill="${accent}" />
              <circle cx="2.4" cy="-19.5" r="1.1" fill="${accent}" />
            </g>
            <ellipse cx="-29" cy="13.5" rx="9.5" ry="5" fill="${accent}" opacity="${blushOp}" />
            <ellipse cx="29" cy="13.5" rx="9.5" ry="5" fill="${accent}" opacity="${blushOp}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['makeup', 'neo-chinese'] },
  },
];
