import type { VectorComponent } from '../../types/vector-core';
import { darkenHex } from '../../utils/color';
import { COMMON_VIEWBOX, num, str } from './svgPrimitives';

const GARMENT_PARAMS = [
  { key: 'inkWeight', label: 'Ink Weight', type: 'number' as const, defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
  { key: 'inkColor', label: 'Ink Color', type: 'color' as const, defaultValue: '#191920' },
  { key: 'garmentPrimary', label: 'Primary Fabric', type: 'color' as const, defaultValue: '#294B8E' },
  { key: 'garmentSecondary', label: 'Secondary Fabric', type: 'color' as const, defaultValue: '#E9E2D4' },
  { key: 'accentColor', label: 'Trim Accent', type: 'color' as const, defaultValue: '#D94426' },
];

/**
 * Extended Modern & Neo-Chinese garments (inspired by characterSvg's rich wardrobe catalog,
 * crafted natively for Portrait DNA's garment-base + garment-collar multi-slot architecture).
 */
export const EXTENDED_GARMENT_COMPONENTS: VectorComponent[] = [
  {
    id: 'garment-mandarin-shirt',
    name: 'Mandarin Collar Shirt',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'mandarin-shirt-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Tailored Mandarin Placket Shirt',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M128 286 C146 274 166 266 179 264 L221 264 C234 266 254 274 268 286 L256 452 L142 452 Z" fill="${primary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <line x1="200" y1="274" x2="200" y2="452" stroke="${ink}" stroke-width="${fw}" />
            <path d="M188 308 L212 308 M188 338 L212 338 M188 368 L212 368 M188 398 L212 398" stroke="${secondary}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            <circle cx="200" cy="308" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="200" cy="338" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="200" cy="368" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="200" cy="398" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
      {
        id: 'mandarin-shirt-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Crisp Stand Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M175 246 C188 253 212 253 225 246 L227 272 C214 279 186 279 173 272 Z" fill="${secondary}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linejoin="round" />
            <circle cx="200" cy="262" r="3" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'shirt'] },
  },
  {
    id: 'garment-mamian-set',
    name: 'Ming Jacket & Mamian Skirt',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'mamian-jacket-skirt',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Short Ao Jacket & Pleated Mamian Skirt',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const skirtShade = darkenHex(primary, 0.24);
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M138 416 L262 416 L284 628 L116 628 Z" fill="${primary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 416 L226 416 L232 628 L168 628 Z" fill="${skirtShade}" stroke="${ink}" stroke-width="${fw}" />
            <path d="M148 424 L132 624 M160 424 L150 624 M240 424 L250 624 M252 424 L268 624" stroke="${ink}" stroke-width="${fw}" opacity="0.45" />
            <rect x="118" y="608" width="164" height="12" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L260 426 L140 426 Z" fill="${secondary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M176 266 L228 318 L228 426" fill="none" stroke="${accent}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="222" cy="316" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="228" cy="356" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="228" cy="396" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
      {
        id: 'mamian-stand-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Piped Stand Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M176 248 C188 254 212 254 224 248 L226 272 C214 278 186 278 174 272 Z" fill="${primary}" stroke="${ink}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linejoin="round" />
            <circle cx="200" cy="262" r="3.2" fill="${accent}" stroke="${ink}" stroke-width="1.1" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'mamian'] },
  },
  {
    id: 'garment-song-blazer',
    name: 'Song Tailored Blazer',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'song-blazer-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Asymmetric Neo-Chinese Blazer',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = darkenHex(primary, 0.16);
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M126 286 C144 272 166 266 179 264 L221 264 C234 266 256 272 270 286 L260 472 L140 472 Z" fill="${primary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M178 265 L200 326 L222 265 Z" fill="${secondary}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
            <path d="M178 265 L234 328 L230 472" fill="none" stroke="${ink}" stroke-width="${fw}" />
            <path d="M214 334 L236 334 M218 370 L234 370" stroke="${accent}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
            <rect x="148" y="388" width="38" height="10" rx="2" fill="${shade}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'song-blazer-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Shawl Stand Lapel',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const lapel = darkenHex(primary, 0.18);
          return `
            <path d="M178 262 L162 290 L198 330 L186 276 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <path d="M222 262 L238 290 L202 330 L214 276 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'blazer'] },
  },
  {
    id: 'garment-zen-cross-top',
    name: 'Zen Cross-Collar Top',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'zen-top-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Linen Zen Wrap Shirt',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L258 456 L142 456 Z" fill="${secondary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 266 L246 372 L242 456" fill="none" stroke="${ink}" stroke-width="${fw}" />
            <path d="M236 376 C248 378 256 388 252 396 M236 376 C244 388 242 400 236 406" fill="none" stroke="${accent}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linecap="round" />
            <path d="M142 440 L258 440" stroke="${primary}" stroke-width="${(w * 1.4).toFixed(2)}" />
          `;
        },
      },
      {
        id: 'zen-cross-trim',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Contrast Cross-Collar Trim',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M174 264 L184 264 L232 346 L220 352 Z" fill="${primary}" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" stroke-linejoin="round" />
            <path d="M226 264 L216 264 L196 302 L206 308 Z" fill="${primary}" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'zen'] },
  },
  {
    id: 'garment-bomber-jacket',
    name: 'Studio Bomber Jacket',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'bomber-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Zippered Bomber Shell & Ribbed Hem',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const rib = darkenHex(primary, 0.28);
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M124 286 C142 272 166 266 179 264 L221 264 C234 266 258 272 272 286 L262 442 L138 442 Z" fill="${primary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M180 264 L220 264 L214 304 L186 304 Z" fill="${secondary}" stroke="${ink}" stroke-width="${fw}" />
            <line x1="200" y1="304" x2="200" y2="430" stroke="${ink}" stroke-width="${(w * 0.95).toFixed(2)}" />
            <rect x="196" y="314" width="8" height="12" rx="2" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <path d="M150 384 L178 364 M250 384 L222 364" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" />
            <rect x="138" y="428" width="124" height="16" rx="2" fill="${rib}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'bomber-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Ribbed Bomber Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const rib = darkenHex(primary, 0.28);
          return `
            <path d="M174 256 C186 268 214 268 226 256 L228 272 C214 284 186 284 172 272 Z" fill="${rib}" stroke="${ink}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'bomber'] },
  },
  {
    id: 'garment-knit-cardigan',
    name: 'Editorial Knit Cardigan',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: GARMENT_PARAMS,
    fragments: [
      {
        id: 'cardigan-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'V-Neck Button Cardigan & Inner Tee',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const secondary = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = darkenHex(primary, 0.18);
          const fw = (w * 0.68).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L258 456 L142 456 Z" fill="${primary}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M176 264 L200 358 L224 264 Z" fill="${secondary}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <line x1="200" y1="358" x2="200" y2="456" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="192" cy="374" r="3.6" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <circle cx="192" cy="404" r="3.6" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <circle cx="192" cy="434" r="3.6" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <rect x="148" y="388" width="32" height="36" rx="4" fill="${shade}" stroke="${ink}" stroke-width="${fw}" />
            <rect x="220" y="388" width="32" height="36" rx="4" fill="${shade}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'cardigan-placket',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Ribbed V-Placket Trim',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const primary = str(p, 'garmentPrimary', '#294B8E');
          const trim = darkenHex(primary, 0.22);
          return `
            <path d="M172 264 L180 264 L202 356 L193 360 Z" fill="${trim}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" stroke-linejoin="round" />
            <path d="M228 264 L220 264 L198 356 L207 360 Z" fill="${trim}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'cardigan'] },
  },
];
