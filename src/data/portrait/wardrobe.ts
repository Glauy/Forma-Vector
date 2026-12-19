import type { VectorComponent } from '../../types/vector-core';
import { darkenHex } from '../../utils/color';
import { COMMON_VIEWBOX, num, str } from './svgPrimitives';

function modeFlag(p: Record<string, string | number | boolean>): 'color' | 'clay' | 'sketch' {
  if (p.renderMode === 'line-sketch') return 'sketch';
  if (p.renderMode === 'clay-mono') return 'clay';
  return 'color';
}

/**
 * GARMENTS (12 Modern & Neo-Chinese garments with multi-fragment garment-base + garment-collar)
 */
export const GARMENT_COMPONENTS: VectorComponent[] = [
  {
    id: 'garment-studio-trench',
    name: 'Studio Trench Coat',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Coat Fabric', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Inner Shirt', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Button Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'trench-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Long Trench Body & Belted Waist',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const coat = str(p, 'garmentPrimary', '#294B8E');
          const coatShade = darkenHex(coat, 0.22);
          const shirt = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L258 438 L270 572 L130 572 L142 438 Z" fill="${coat}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 265 L200 338 L226 265 Z" fill="${shirt}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <rect x="140" y="426" width="120" height="14" rx="2" fill="${coatShade}" stroke="${ink}" stroke-width="${fw}" />
            <rect x="192" y="424" width="16" height="18" rx="2" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <path d="M150 318 C156 356 154 480 148 564 M200 440 L200 572" fill="none" stroke="${coatShade}" stroke-width="${fw}" stroke-linecap="round" />
            <circle cx="184" cy="364" r="4.2" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="184" cy="398" r="4.2" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="216" cy="364" r="4.2" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="216" cy="398" r="4.2" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'trench-lapels',
        slot: 'garment-collar',
        localOrder: 10,
        label: 'Notched Lapels',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const coat = str(p, 'garmentPrimary', '#294B8E');
          const lapel = darkenHex(coat, 0.14);
          return `
            <path d="M178 263 L152 288 L170 302 L162 316 L198 342 L182 280 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linejoin="round" />
            <path d="M222 263 L248 288 L230 302 L238 316 L202 342 L218 280 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'trench'] },
  },
  {
    id: 'garment-ribbed-turtleneck',
    name: 'Ribbed Turtleneck',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Knit Tone', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Trim Tone', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Belt Buckle', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'knit-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Knit Torso & Belt Hem',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const knit = str(p, 'garmentPrimary', '#294B8E');
          const accent = str(p, 'accentColor', '#D94426');
          const rib = darkenHex(knit, 0.24);
          const fw = (w * 0.52).toFixed(2);
          return `
            <path d="M126 286 C144 272 164 266 177 264 L223 264 C236 266 256 272 270 286 L256 446 L142 446 Z" fill="${knit}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M164 282 L162 444 M182 284 L182 444 M200 286 L200 444 M218 284 L218 444 M236 282 L238 444" fill="none" stroke="${rib}" stroke-width="${fw}" opacity="0.55" />
            <rect x="142" y="436" width="114" height="12" fill="${ink}" />
            <rect x="194" y="435" width="12" height="14" rx="2" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
          `;
        },
      },
      {
        id: 'turtleneck-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Folded Knit Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const knit = str(p, 'garmentPrimary', '#294B8E');
          const rib = darkenHex(knit, 0.28);
          return `
            <path d="M174 238 C184 244 216 244 226 238 L228 268 C214 276 186 276 172 268 Z" fill="${knit}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M186 243 L185 270 M200 245 L200 272 M214 243 L215 270" fill="none" stroke="${rib}" stroke-width="${(w * 0.55).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'turtleneck'] },
  },
  {
    id: 'garment-chore-jacket',
    name: 'Artist Chore Jacket',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Jacket Canvas', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Tee Underlayer', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Pocket Stitch', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'chore-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Chore Jacket & Pockets',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const jacket = str(p, 'garmentPrimary', '#294B8E');
          const tee = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L258 456 L140 456 Z" fill="${jacket}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M180 264 C190 286 210 286 220 264 L214 316 L186 316 Z" fill="${tee}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linejoin="round" />
            <line x1="200" y1="316" x2="200" y2="456" stroke="${ink}" stroke-width="${fw}" />
            <rect x="150" y="346" width="34" height="38" rx="3" fill="${jacket}" stroke="${ink}" stroke-width="${fw}" />
            <rect x="216" y="346" width="34" height="38" rx="3" fill="${jacket}" stroke="${ink}" stroke-width="${fw}" />
            <line x1="150" y1="354" x2="184" y2="354" stroke="${accent}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'chore-collar',
        slot: 'garment-collar',
        localOrder: 10,
        label: 'Workwear Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const jacket = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M178 262 L158 282 L178 296 L186 274 Z" fill="${jacket}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <path d="M222 262 L242 282 L222 296 L214 274 Z" fill="${jacket}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'chore'] },
  },
  {
    id: 'garment-pleated-blazer',
    name: 'Editorial Blazer & Pleats',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Blazer Wool', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Crisp Shirt', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Pocket Trim', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'blazer-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Tailored Blazer & Midi Skirt',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const blazer = str(p, 'garmentPrimary', '#294B8E');
          const shirt = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = modeFlag(p) === 'sketch' ? '#FFFFFF' : darkenHex(blazer, 0.22);
          const fw = (w * 0.62).toFixed(2);
          return `
            <path d="M142 444 L258 444 L274 584 L126 584 Z" fill="${shade}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M164 446 L154 580 M188 446 L184 580 M212 446 L216 580 M236 446 L246 580" fill="none" stroke="${ink}" stroke-width="${fw}" opacity="0.35" />
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 448 L144 448 Z" fill="${blazer}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M178 265 L200 348 L222 265 Z" fill="${shirt}" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" stroke-linejoin="round" />
            <rect x="218" y="328" width="22" height="7" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="200" cy="382" r="4" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
          `;
        },
      },
      {
        id: 'blazer-lapels',
        slot: 'garment-collar',
        localOrder: 10,
        label: 'Peak Lapels',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const blazer = str(p, 'garmentPrimary', '#294B8E');
          const lapel = modeFlag(p) === 'sketch' ? '#FFFFFF' : darkenHex(blazer, 0.14);
          return `
            <path d="M178 264 L160 294 L198 350 L182 284 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
            <path d="M222 264 L240 294 L202 350 L218 284 Z" fill="${lapel}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'modern', 'blazer'] },
  },
  {
    id: 'garment-kimono-wrap',
    name: 'Asymmetric Wrap Coat',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Outer Wrap', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Collar Band', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Tie Accent', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'wrap-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Long Cross-Collar Wrap & Sash',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const wrap = str(p, 'garmentPrimary', '#294B8E');
          const band = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L258 438 L272 596 L128 596 L142 438 Z" fill="${wrap}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 264 L224 358 L244 438 L228 438 L208 360 L166 276 Z" fill="${band}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <path d="M226 264 L198 318 L208 334 L236 276 Z" fill="${band}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
            <line x1="234" y1="406" x2="238" y2="594" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" opacity="0.45" />
            <rect x="142" y="388" width="114" height="16" fill="${accent}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'wrap'] },
  },
  {
    id: 'garment-frog-coat',
    name: 'Frog-Button Long Coat',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Coat Silk', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Piping Trim', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Frog Knots', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'frog-coat-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Stand-Collar Long Changshan',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const coat = str(p, 'garmentPrimary', '#294B8E');
          const trim = modeFlag(p) === 'sketch' ? ink : str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = darkenHex(coat, 0.2);
          const fw = (w * 0.75).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L260 442 L268 604 L132 604 L140 442 Z" fill="${coat}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M200 280 C216 284 240 298 240 322 L240 604" fill="none" stroke="${trim}" stroke-width="${(w * 0.92).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M150 326 C152 406 148 510 144 594" fill="none" stroke="${shade}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M196 294 L216 294 M214 320 L236 320 M222 350 L240 350 M222 380 L240 380" stroke="${accent}" stroke-width="${(w * 1.1).toFixed(2)}" stroke-linecap="round" />
            <circle cx="216" cy="294" r="2.6" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="236" cy="320" r="2.6" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="240" cy="350" r="2.6" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="240" cy="380" r="2.6" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
      {
        id: 'frog-stand-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Mandarin Stand Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const coat = str(p, 'garmentPrimary', '#294B8E');
          const trim = modeFlag(p) === 'sketch' ? ink : str(p, 'garmentSecondary', '#E9E2D4');
          return `
            <path d="M176 246 C188 252 212 252 224 246 L225 268 C210 274 190 274 175 268 Z" fill="${coat}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M178 249 C190 255 210 255 222 249" fill="none" stroke="${trim}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <line x1="200" y1="252" x2="200" y2="271" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'frog-coat'] },
  },
  {
    id: 'garment-cloud-vest',
    name: 'Cloud-Collar Vest & Skirt',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Brocade Vest', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Inner Silk', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Cloud Trim', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'cloud-vest-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Sculpted Neo-Chinese Vest & Mamian Skirt',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const vest = str(p, 'garmentPrimary', '#294B8E');
          const inner = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const skirtShade = modeFlag(p) === 'sketch' ? '#FFFFFF' : darkenHex(vest, 0.24);
          const fw = (w * 0.65).toFixed(2);
          return `
            <path d="M140 434 L260 434 L284 606 L116 606 Z" fill="${skirtShade}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <rect x="180" y="436" width="40" height="170" fill="${vest}" stroke="${ink}" stroke-width="${fw}" />
            <path d="M148 446 L134 602 M164 446 L154 602 M236 446 L246 602 M252 446 L266 602" fill="none" stroke="${ink}" stroke-width="${fw}" opacity="0.38" />
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 440 L144 440 Z" fill="${inner}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M144 278 C154 270 168 266 179 264 L221 264 C232 266 246 270 256 278 C252 308 250 356 254 438 L146 438 C150 356 148 308 144 278 Z" fill="${vest}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M154 274 C168 300 186 296 200 288 C214 296 232 300 246 274" fill="none" stroke="${accent}" stroke-width="${(w * 0.95).toFixed(2)}" stroke-linecap="round" />
            <line x1="200" y1="268" x2="200" y2="438" stroke="${ink}" stroke-width="${fw}" />
            <circle cx="200" cy="314" r="3.4" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <circle cx="200" cy="348" r="3.4" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
            <circle cx="200" cy="382" r="3.4" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
          `;
        },
      },
      {
        id: 'cloud-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Stand Piping Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const inner = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M176 248 C188 254 212 254 224 248 L224 268 C210 274 190 274 176 268 Z" fill="${inner}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <circle cx="200" cy="260" r="3" fill="${accent}" stroke="${ink}" stroke-width="1.2" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'vest'] },
  },
  {
    id: 'garment-song-collar-robe',
    name: 'Song Cross-Collar Top',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Linen Tunic', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Collar Lining', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Tie Cord', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'song-top-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Song Tunic & Side Ties',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const tunic = str(p, 'garmentPrimary', '#294B8E');
          const lining = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 462 L144 462 Z" fill="${tunic}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 265 L220 356 L210 364 L166 274 Z" fill="${lining}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linejoin="round" />
            <path d="M226 265 L196 318 L206 326 L234 274 Z" fill="${lining}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" stroke-linejoin="round" />
            <path d="M226 358 L244 374 M226 358 L232 384" stroke="${accent}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linecap="round" />
            <circle cx="226" cy="358" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'song'] },
  },
  {
    id: 'garment-song-beizi',
    name: 'Song Beizi Long Coat',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Silk Beizi', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Inner Camisole', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Collar Binding', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'song-beizi-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Open Front Silk Beizi & Waist Ribbon',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const coat = str(p, 'garmentPrimary', '#294B8E');
          const inner = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = modeFlag(p) === 'sketch' ? '#FFFFFF' : darkenHex(coat, 0.18);
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 440 L270 608 L130 608 L144 440 Z" fill="${inner}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <rect x="142" y="424" width="116" height="14" fill="${accent}" stroke="${ink}" stroke-width="${fw}" />
            <path d="M126 286 C144 274 164 266 177 264 L184 266 L184 608 L130 608 L144 440 Z" fill="${coat}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M270 286 C256 274 236 266 223 264 L216 266 L216 608 L270 608 L256 440 Z" fill="${coat}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M178 265 L178 608 M222 265 L222 608" fill="none" stroke="${shade}" stroke-width="${(w * 1.15).toFixed(2)}" />
            <path d="M184 316 Q200 322 216 316" fill="none" stroke="${accent}" stroke-width="${(w * 0.9).toFixed(2)}" stroke-linecap="round" />
            <circle cx="184" cy="316" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="216" cy="316" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'beizi'] },
  },
  {
    id: 'garment-cloud-shawl',
    name: 'Cloud-Shoulder Tunic',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Silk Tunic', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Cloud Shawl', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Embroidery', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'cloud-shawl-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Scalloped Yunjian Cloud Shawl & Tunic',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const tunic = str(p, 'garmentPrimary', '#294B8E');
          const shawl = str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const fw = (w * 0.7).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 462 L144 462 Z" fill="${tunic}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M142 276 C158 268 172 264 179 264 L221 264 C228 264 242 268 258 276 C262 296 244 306 232 302 C226 324 212 332 200 326 C188 332 174 324 168 302 C156 306 138 296 142 276 Z" fill="${shawl}" stroke="${ink}" stroke-width="${(w * 0.92).toFixed(2)}" stroke-linejoin="round" />
            <path d="M150 282 C164 294 172 292 176 286 M250 282 C236 294 228 292 224 286 M182 314 Q200 320 218 314" fill="none" stroke="${accent}" stroke-width="${fw}" stroke-linecap="round" />
            <line x1="200" y1="328" x2="200" y2="462" stroke="${ink}" stroke-width="${fw}" opacity="0.45" />
            <circle cx="200" cy="356" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="200" cy="388" r="3" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
      {
        id: 'cloud-shawl-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Piped Mandarin Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const tunic = str(p, 'garmentPrimary', '#294B8E');
          const accent = str(p, 'accentColor', '#D94426');
          return `
            <path d="M176 248 C188 254 212 254 224 248 L224 268 C210 274 190 274 176 268 Z" fill="${tunic}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <circle cx="200" cy="260" r="2.8" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'shawl'] },
  },
  {
    id: 'garment-qipao-modern',
    name: 'Modern Mandarin Qipao',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Dress Silk', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Piping Trim', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Frog Knot', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'qipao-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Tailored Mandarin Qipao Dress',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const silk = str(p, 'garmentPrimary', '#294B8E');
          const trim = modeFlag(p) === 'sketch' ? ink : str(p, 'garmentSecondary', '#E9E2D4');
          const accent = str(p, 'accentColor', '#D94426');
          const shade = modeFlag(p) === 'sketch' ? '#FFFFFF' : darkenHex(silk, 0.16);
          const fw = (w * 0.72).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L252 414 L264 584 L136 584 L148 414 Z" fill="${silk}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M200 268 C218 278 238 292 238 314 L238 414" fill="none" stroke="${trim}" stroke-width="${(w * 0.86).toFixed(2)}" stroke-linecap="round" />
            <path d="M156 320 C160 364 156 410 148 576" fill="none" stroke="${shade}" stroke-width="${fw}" stroke-linecap="round" />
            <path d="M214 286 L228 286 M226 306 L239 306 M228 328 L240 328" stroke="${accent}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linecap="round" />
            <circle cx="228" cy="286" r="2.5" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="239" cy="306" r="2.5" fill="${accent}" stroke="${ink}" stroke-width="1" />
            <circle cx="240" cy="328" r="2.5" fill="${accent}" stroke="${ink}" stroke-width="1" />
          `;
        },
      },
      {
        id: 'qipao-collar',
        slot: 'garment-collar',
        localOrder: 12,
        label: 'Slim Stand Collar',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const silk = str(p, 'garmentPrimary', '#294B8E');
          const trim = modeFlag(p) === 'sketch' ? ink : str(p, 'garmentSecondary', '#E9E2D4');
          return `
            <path d="M176 247 C188 253 212 253 224 247 L224 268 C210 274 190 274 176 268 Z" fill="${silk}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M179 250 C190 255 210 255 221 250" fill="none" stroke="${trim}" stroke-width="${(w * 0.62).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'qipao'] },
  },
  {
    id: 'garment-scholar-robe',
    name: 'Scholar Cross-Collar Robe',
    category: 'garment',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Torso Center', x: 200, y: 340 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Scholar Robe', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Linen Collar', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Jade Sash', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'scholar-robe-body',
        slot: 'garment-base',
        localOrder: 10,
        label: 'Full-Length Jiaoling Scholar Robe',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const robe = str(p, 'garmentPrimary', '#294B8E');
          const band = str(p, 'garmentSecondary', '#E9E2D4');
          const sash = str(p, 'accentColor', '#D94426');
          const shade = darkenHex(robe, 0.2);
          const fw = (w * 0.7).toFixed(2);
          return `
            <path d="M126 286 C144 274 166 266 179 264 L221 264 C234 266 256 274 270 286 L256 420 L272 612 L128 612 L144 420 Z" fill="${robe}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 264 L222 356 L210 364 L165 276 Z" fill="${band}" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" stroke-linejoin="round" />
            <path d="M226 264 L196 318 L206 326 L234 276 Z" fill="${band}" stroke="${ink}" stroke-width="${(w * 0.82).toFixed(2)}" stroke-linejoin="round" />
            <rect x="142" y="408" width="116" height="16" fill="${sash}" stroke="${ink}" stroke-width="${(w * 0.78).toFixed(2)}" />
            <path d="M214 424 L222 496 L208 498 L204 424 Z" fill="${sash}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <path d="M156 436 L146 604 M244 436 L254 604" fill="none" stroke="${shade}" stroke-width="${fw}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.2.0', styleProfile: 'ligne-claire', tags: ['garment', 'neo-chinese', 'scholar'] },
  },
];

/**
 * FOOTWEAR (5 styles aligned to ankle anchors at x=169 / x=231, y=644..674)
 */
export const FOOTWEAR_COMPONENTS: VectorComponent[] = [
  {
    id: 'shoes-minimal-sneakers',
    name: 'Minimalist Sneakers',
    category: 'footwear',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Ground Anchor', x: 200, y: 650 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentSecondary', label: 'Canvas Upper', type: 'color', defaultValue: '#E9E2D4' },
      { key: 'accentColor', label: 'Heel Tab', type: 'color', defaultValue: '#D94426' },
    ],
    fragments: [
      {
        id: 'sneakers',
        slot: 'footwear',
        localOrder: 10,
        label: 'Low-Top Sneakers',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const upper = str(p, 'garmentSecondary', '#E9E2D4');
          const sole = m === 'clay' ? '#F3F0EA' : '#FFFFFF';
          const accent = m === 'sketch' ? '#F4F4F5' : str(p, 'accentColor', '#D94426');
          const fw = (w * 0.85).toFixed(2);
          return `
            <path d="M148 640 L186 640 L188 666 L132 666 C128 656 138 646 148 640 Z" fill="${upper}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <rect x="131" y="660" width="58" height="8" rx="3" fill="${sole}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <rect x="174" y="644" width="10" height="8" fill="${accent}" />
            <path d="M214 640 L252 640 C262 646 272 656 268 666 L212 666 Z" fill="${upper}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <rect x="211" y="660" width="58" height="8" rx="3" fill="${sole}" stroke="${ink}" stroke-width="${(w * 0.72).toFixed(2)}" />
            <rect x="216" y="644" width="10" height="8" fill="${accent}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['shoes', 'modern'] },
  },
  {
    id: 'shoes-chelsea-boots',
    name: 'Chelsea Boots',
    category: 'footwear',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Ground Anchor', x: 200, y: 650 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'hairBase', label: 'Leather Tone', type: 'color', defaultValue: '#27242A' },
    ],
    fragments: [
      {
        id: 'chelsea-boots',
        slot: 'footwear',
        localOrder: 10,
        label: 'Ankle Chelsea Boots',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const leather = str(p, 'hairBase', '#27242A');
          const fw = (w * 0.85).toFixed(2);
          return `
            <path d="M148 626 L186 626 L188 668 L130 668 C128 656 138 644 148 638 Z" fill="${leather}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <path d="M214 626 L252 626 L252 638 C262 644 272 656 270 668 L212 668 Z" fill="${leather}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <rect x="130" y="663" width="58" height="6" fill="${ink}" />
            <rect x="212" y="663" width="58" height="6" fill="${ink}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['shoes', 'boots'] },
  },
  {
    id: 'shoes-penny-loafers',
    name: 'Penny Loafers',
    category: 'footwear',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Ground Anchor', x: 200, y: 650 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Loafer Leather', type: 'color', defaultValue: '#D94426' },
      { key: 'skinBase', label: 'Ankle Skin', type: 'color', defaultValue: '#F3D1B8' },
    ],
    fragments: [
      {
        id: 'loafers',
        slot: 'footwear',
        localOrder: 10,
        label: 'Studio Loafers',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const leather = m === 'sketch' ? '#FFFFFF' : darkenHex(str(p, 'accentColor', '#D94426'), 0.4);
          const skin = str(p, 'skinBase', '#F3D1B8');
          const fw = (w * 0.85).toFixed(2);
          return `
            <rect x="154" y="638" width="28" height="14" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <rect x="218" y="638" width="28" height="14" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <path d="M150 648 L186 648 L188 668 L134 668 C132 658 140 650 150 648 Z" fill="${leather}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <path d="M214 648 L250 648 C260 650 268 658 266 668 L212 668 Z" fill="${leather}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <line x1="154" y1="655" x2="176" y2="655" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <line x1="224" y1="655" x2="246" y2="655" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['shoes', 'loafers'] },
  },
  {
    id: 'shoes-embroidered-flats',
    name: 'Neo-Chinese Cloth Flats',
    category: 'footwear',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Ground Anchor', x: 200, y: 650 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'garmentPrimary', label: 'Cloth Tone', type: 'color', defaultValue: '#294B8E' },
      { key: 'garmentSecondary', label: 'Sole Piping', type: 'color', defaultValue: '#E9E2D4' },
    ],
    fragments: [
      {
        id: 'cloth-flats',
        slot: 'footwear',
        localOrder: 10,
        label: 'Traditional Cloth Slippers',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const m = modeFlag(p);
          const cloth = m === 'sketch' ? '#FFFFFF' : darkenHex(str(p, 'garmentPrimary', '#294B8E'), 0.28);
          const sole = str(p, 'garmentSecondary', '#E9E2D4');
          const fw = (w * 0.84).toFixed(2);
          return `
            <path d="M150 644 C162 652 174 652 186 644 L188 668 L134 668 C130 658 138 648 150 644 Z" fill="${cloth}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <rect x="134" y="662" width="54" height="6" rx="2" fill="${sole}" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" />
            <path d="M214 644 C226 652 238 652 250 644 C262 648 270 658 266 668 L212 668 Z" fill="${cloth}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <rect x="212" y="662" width="54" height="6" rx="2" fill="${sole}" stroke="${ink}" stroke-width="${(w * 0.7).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['shoes', 'neo-chinese'] },
  },
  {
    id: 'shoes-silk-mules',
    name: 'Silk Pointed Mules',
    category: 'footwear',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: [{ id: 'torso-center', label: 'Ground Anchor', x: 200, y: 650 }],
    parameters: [
      { key: 'inkWeight', label: 'Ink Weight', type: 'number', defaultValue: 2.4, min: 1.5, max: 3.6, step: 0.1 },
      { key: 'inkColor', label: 'Ink Color', type: 'color', defaultValue: '#191920' },
      { key: 'accentColor', label: 'Silk Tone', type: 'color', defaultValue: '#D94426' },
      { key: 'skinBase', label: 'Ankle Skin', type: 'color', defaultValue: '#F3D1B8' },
    ],
    fragments: [
      {
        id: 'silk-mules',
        slot: 'footwear',
        localOrder: 10,
        label: 'Pointed Editorial Mules',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const silk = modeFlag(p) === 'sketch' ? '#FFFFFF' : str(p, 'accentColor', '#D94426');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const fw = (w * 0.84).toFixed(2);
          return `
            <rect x="156" y="638" width="24" height="16" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <rect x="220" y="638" width="24" height="16" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.65).toFixed(2)}" />
            <path d="M154 648 L184 648 L186 668 L132 668 C126 662 138 652 154 648 Z" fill="${silk}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            <path d="M216 648 L246 648 C262 652 274 662 268 668 L214 668 Z" fill="${silk}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['shoes', 'mules', 'neo-chinese'] },
  },
];
