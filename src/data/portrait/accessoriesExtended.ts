import type { VectorComponent } from '../../types/vector-core';
import { num, str } from './svgPrimitives';

export const EXTENDED_EYEWEAR_COMPONENTS: VectorComponent[] = [
  {
    id: 'eyewear-round-sunglasses',
    name: 'Vintage Round Shades',
    category: 'eyewear',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -20, width: 110, height: 40 },
    anchors: [{ id: 'bridge', label: 'Eye Bridge', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Frame Ink', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Lens Tint', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'round-shades',
        slot: 'accessory-eyewear',
        localOrder: 10,
        label: 'Tinted Vintage Round Sunglasses',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const tint = str(p, 'accentColor', '#D94426');
          const op = p.renderMode === 'line-sketch' ? '0.08' : '0.42';
          return `
            <circle cx="-21" cy="1" r="14.5" fill="${tint}" fill-opacity="${op}" stroke="${ink}" stroke-width="${(w * 1.1).toFixed(2)}" />
            <circle cx="21" cy="1" r="14.5" fill="${tint}" fill-opacity="${op}" stroke="${ink}" stroke-width="${(w * 1.1).toFixed(2)}" />
            <path d="M-6.5 -1 Q0 -5 6.5 -1" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <line x1="-35.5" y1="-2" x2="-49" y2="-4" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" />
            <line x1="35.5" y1="-2" x2="49" y2="-4" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" />
            <path d="M-28 -5 L-22 3 M14 -5 L20 3" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.7" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['eyewear', 'sunglasses', 'modern'] },
  },
];

export const EXTENDED_HAND_PROP_COMPONENTS: VectorComponent[] = [
  {
    id: 'prop-scroll',
    name: 'Calligraphy Scroll',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -50, minY: -80, width: 100, height: 150 },
    anchors: [{ id: 'grip', label: 'Hand Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Paper Tone', type: 'color', defaultValue: '#F4EFE4' },
      { key: 'accentColor', label: 'Silk Ribbon', type: 'color', defaultValue: '#C94736' },
    ],
    fragments: [
      {
        id: 'scroll-tube',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Rolled Xuan Paper Scroll',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const paper = str(p, 'garmentSecondary', '#F4EFE4');
          const accent = str(p, 'accentColor', '#C94736');
          return `
            <g transform="rotate(-14)">
              <rect x="-11" y="-66" width="22" height="106" rx="4" fill="${paper}" stroke="${ink}" stroke-width="${(w * 0.88).toFixed(2)}" />
              <rect x="-13" y="-71" width="26" height="8" rx="3" fill="${ink}" />
              <rect x="-13" y="36" width="26" height="8" rx="3" fill="${ink}" />
              <rect x="-12" y="-12" width="24" height="10" rx="2" fill="${accent}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'neo-chinese', 'scroll'] },
  },
  {
    id: 'prop-bamboo-tote',
    name: 'Woven Bamboo Basket',
    category: 'hand-prop',
    domain: 'portrait-dna',
    viewBox: { minX: -55, minY: -40, width: 110, height: 135 },
    anchors: [{ id: 'grip', label: 'Hand Grip', x: 0, y: 0 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Bamboo Tone', type: 'color', defaultValue: '#E6D6BA' },
      { key: 'accentColor', label: 'Linen Accent', type: 'color', defaultValue: '#C94736' },
    ],
    fragments: [
      {
        id: 'bamboo-basket',
        slot: 'hand-prop-back',
        localOrder: 10,
        label: 'Artisanal Bamboo Tote',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const bamboo = str(p, 'garmentSecondary', '#E6D6BA');
          const accent = str(p, 'accentColor', '#C94736');
          const fw = (w * 0.6).toFixed(2);
          return `
            <path d="M-16 0 C-16 -24 16 -24 16 0" fill="none" stroke="${ink}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <path d="M-28 18 L28 18 L22 76 C21 82 14 86 0 86 C-14 86 -21 82 -22 76 Z" fill="${bamboo}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linejoin="round" />
            <path d="M-24 36 L24 36 M-23 54 L23 54 M-22 70 L22 70 M-10 18 L-8 84 M10 18 L8 84" stroke="${ink}" stroke-width="${fw}" opacity="0.4" />
            <path d="M-26 18 C-14 10 14 10 26 18 Z" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['prop', 'neo-chinese', 'modern', 'basket'] },
  },
];
