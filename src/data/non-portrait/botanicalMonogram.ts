import type { AssemblyBlueprint, ParameterValues, VectorComponent } from '../../types/vector-core';
import { VectorRegistry } from '../../lib/vector-core/assembler';

const num = (p: ParameterValues, key: string, fallback: number): number => {
  const v = p[key];
  return typeof v === 'number' ? v : fallback;
};

const str = (p: ParameterValues, key: string, fallback: string): string => {
  const v = p[key];
  return typeof v === 'string' ? v : fallback;
};

/**
 * Non-Portrait Case Study: Botanical & Architectural Press Monogram
 * Validates that the Vector Core engine (multi-fragment slots, anchor mounting,
 * and parameter propagation) works identically for non-character vector systems.
 */
export const MONOGRAM_COMPONENTS: VectorComponent[] = [
  {
    id: 'mono-arch-frame',
    name: 'Archival Arch Frame',
    category: 'structure',
    domain: 'editorial-monogram',
    viewBox: { minX: 0, minY: 0, width: 320, height: 320 },
    anchors: [
      { id: 'focal-center', label: 'Plinth Focal Center', x: 160, y: 158 },
      { id: 'keystone', label: 'Arch Keystone', x: 160, y: 52 },
    ],
    parameters: [
      { key: 'strokeWidth', label: 'Rule Weight', type: 'number', defaultValue: 2.2, min: 1, max: 4, step: 0.2 },
      { key: 'ink', label: 'Ink Color', type: 'color', defaultValue: '#141417' },
      { key: 'fieldColor', label: 'Paper Field', type: 'color', defaultValue: '#EFEAE0' },
    ],
    fragments: [
      {
        id: 'arch-backdrop',
        slot: 'plate-base',
        localOrder: 10,
        label: 'Arch Backdrop Plate',
        render: (p) => {
          const w = num(p, 'strokeWidth', 2.2);
          const ink = str(p, 'ink', '#141417');
          const field = str(p, 'fieldColor', '#EFEAE0');
          return `
            <path d="M56 276 L56 144 C56 78 102 36 160 36 C218 36 264 78 264 144 L264 276 Z" fill="${field}" stroke="${ink}" stroke-width="${w}" />
            <path d="M68 264 L68 144 C68 86 108 48 160 48 C212 48 252 86 252 144 L252 264 Z" fill="none" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-dasharray="4 4" />
          `;
        },
      },
      {
        id: 'arch-plinth-bar',
        slot: 'plate-foreground',
        localOrder: 30,
        label: 'Foreground Plinth Step',
        render: (p) => {
          const w = num(p, 'strokeWidth', 2.2);
          const ink = str(p, 'ink', '#141417');
          return `
            <rect x="40" y="264" width="240" height="18" fill="#FFFFFF" stroke="${ink}" stroke-width="${w}" />
            <line x1="56" y1="273" x2="264" y2="273" stroke="${ink}" stroke-width="${(w * 0.5).toFixed(2)}" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'architectural-print', tags: ['monogram', 'arch'] },
  },
  {
    id: 'mono-botanical-foliage',
    name: 'Botanical Laurel',
    category: 'ornament',
    domain: 'editorial-monogram',
    viewBox: { minX: -90, minY: -90, width: 180, height: 180 },
    anchors: [{ id: 'center', label: 'Center Pivot', x: 0, y: 0 }],
    parameters: [
      { key: 'strokeWidth', label: 'Rule Weight', type: 'number', defaultValue: 2.2, min: 1, max: 4, step: 0.2 },
      { key: 'ink', label: 'Ink Color', type: 'color', defaultValue: '#141417' },
      { key: 'foliageColor', label: 'Sage Pigment', type: 'color', defaultValue: '#3D634D' },
      { key: 'leafSpread', label: 'Leaf Spread', type: 'number', defaultValue: 1, min: 0.75, max: 1.25, step: 0.05 },
    ],
    fragments: [
      {
        id: 'laurel-arc',
        slot: 'emblem-mid',
        localOrder: 10,
        label: 'Symmetrical Leaves',
        render: (p) => {
          const w = num(p, 'strokeWidth', 2.2);
          const ink = str(p, 'ink', '#141417');
          const sage = str(p, 'foliageColor', '#3D634D');
          const s = num(p, 'leafSpread', 1);
          return `
            <g transform="scale(${s.toFixed(2)})">
              <path d="M-8 84 C-64 58 -82 -14 -48 -66" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" />
              <path d="M8 84 C64 58 82 -14 48 -66" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" />
              <path d="M-46 52 C-72 48 -80 28 -58 24 C-46 30 -42 42 -46 52 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
              <path d="M-64 14 C-88 4 -88 -18 -64 -16 C-54 -8 -54 4 -64 14 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
              <path d="M-62 -28 C-82 -44 -74 -64 -52 -54 C-46 -44 -50 -34 -62 -28 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
              <path d="M46 52 C72 48 80 28 58 24 C46 30 42 42 46 52 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
              <path d="M64 14 C88 4 88 -18 64 -16 C54 -8 54 4 64 14 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
              <path d="M62 -28 C82 -44 74 -64 52 -54 C46 -44 50 -34 62 -28 Z" fill="${sage}" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'architectural-print', tags: ['botanical', 'laurel'] },
  },
  {
    id: 'mono-sun-crest',
    name: 'Geometric Seal & Sun',
    category: 'focal',
    domain: 'editorial-monogram',
    viewBox: { minX: -60, minY: -60, width: 120, height: 120 },
    anchors: [{ id: 'center', label: 'Seal Center', x: 0, y: 0 }],
    parameters: [
      { key: 'strokeWidth', label: 'Rule Weight', type: 'number', defaultValue: 2.2, min: 1, max: 4, step: 0.2 },
      { key: 'ink', label: 'Ink Color', type: 'color', defaultValue: '#141417' },
      { key: 'sealColor', label: 'Seal Accent', type: 'color', defaultValue: '#D94426' },
      { key: 'sunScale', label: 'Sun Radius', type: 'number', defaultValue: 1, min: 0.7, max: 1.3, step: 0.05 },
    ],
    fragments: [
      {
        id: 'focal-diamond',
        slot: 'emblem-front',
        localOrder: 20,
        label: 'Compass & Sun Seal',
        render: (p) => {
          const w = num(p, 'strokeWidth', 2.2);
          const ink = str(p, 'ink', '#141417');
          const seal = str(p, 'sealColor', '#D94426');
          const sc = num(p, 'sunScale', 1);
          return `
            <g transform="scale(${sc.toFixed(2)})">
              <polygon points="0,-46 38,0 0,46 -38,0" fill="#FFFFFF" stroke="${ink}" stroke-width="${w}" />
              <circle cx="0" cy="-10" r="16" fill="${seal}" stroke="${ink}" stroke-width="${(w * 0.8).toFixed(2)}" />
              <path d="M-24 14 L24 14 M-18 22 L18 22" stroke="${ink}" stroke-width="${(w * 0.75).toFixed(2)}" stroke-linecap="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'architectural-print', tags: ['seal', 'geometric'] },
  },
];

export const MONOGRAM_REGISTRY = new VectorRegistry().registerMany(MONOGRAM_COMPONENTS);

export function createMonogramBlueprint(params: {
  strokeWidth: number;
  leafSpread: number;
  sunScale: number;
  sealColor: string;
  foliageColor: string;
}): AssemblyBlueprint {
  return {
    id: 'blueprint-editorial-monogram',
    title: 'Editorial Print Monogram',
    domain: 'editorial-monogram',
    viewBox: { minX: 0, minY: 0, width: 320, height: 320 },
    slotOrder: ['plate-base', 'emblem-mid', 'emblem-front', 'plate-foreground'],
    backgroundColor: '#FBF9F5',
    globalParameters: {
      strokeWidth: params.strokeWidth,
      leafSpread: params.leafSpread,
      sunScale: params.sunScale,
      sealColor: params.sealColor,
      foliageColor: params.foliageColor,
      ink: '#141417',
    },
    instances: [
      {
        instanceId: 'arch-root',
        componentId: 'mono-arch-frame',
        label: 'Arch Frame',
        visible: true,
      },
      {
        instanceId: 'laurel-ring',
        componentId: 'mono-botanical-foliage',
        label: 'Botanical Laurel',
        visible: true,
        parentInstanceId: 'arch-root',
        parentAnchorId: 'focal-center',
        selfAnchorId: 'center',
      },
      {
        instanceId: 'sun-crest',
        componentId: 'mono-sun-crest',
        label: 'Sun Seal',
        visible: true,
        parentInstanceId: 'arch-root',
        parentAnchorId: 'focal-center',
        selfAnchorId: 'center',
      },
    ],
  };
}
