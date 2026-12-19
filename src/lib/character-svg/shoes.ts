import type { CharacterPalette, PoseRig, ShoeStyleId } from './types';

function renderCanonicalShoe(style: ShoeStyleId, palette: CharacterPalette): string {
  const sw = palette.strokeWidth;
  const dw = palette.detailStrokeWidth;
  const ink = palette.ink;
  const fill = palette.mode === 'lineSketch' ? '#ffffff' : palette.shoe;
  const sole = '#ffffff';

  switch (style) {
    case 'whiteSneakers':
      return `
        <path d="M-7.5 -2 L6.5 -2 C8.5 2.5, 13.5 4.8, 16.2 7.5 C17.4 8.8, 17.2 12, 14.2 12 L-8.2 12 C-9.4 12, -9.2 7, -7.5 -2 Z" fill="${sole}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M-8.6 9.2 L16.2 9.2 C16.4 11.4, 15.6 12.6, 13.6 12.6 L-8.6 12.6 Z" fill="${sole}" stroke="${ink}" stroke-width="${dw * 0.9}" stroke-linejoin="round"/>
        <line x1="2.5" y1="2.2" x2="7.5" y2="4.2" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>
      `;
    case 'boots':
      return `
        <path d="M-7.8 -10 L6.8 -10 L7.2 -1 C9.2 2.8, 13.8 5.2, 16.0 7.8 C17.0 9.0, 16.8 12.4, 13.8 12.4 L-8.4 12.4 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M-8.6 9.8 L15.6 9.8 L15.0 13.0 L-8.6 13.0 Z" fill="${ink}"/>
      `;
    case 'clothFlats':
      return `
        <path d="M-7.2 -1.8 C-2.2 2.6, 5.5 5.2, 15.2 7.8 C16.6 8.4, 16.6 12.0, 13.5 12.0 L-8.2 12.0 C-9.2 11.0, -8.8 5.8, -7.2 -1.8 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M-8.4 9.5 L15.0 9.5 L14.4 12.6 L-8.4 12.6 Z" fill="${sole}" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linejoin="round"/>
        <path d="M-4.2 0.8 L3.2 5.0" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>
      `;
    case 'silkMules':
      return `
        <path d="M-6.8 -2.0 L6.2 -2.0 L6.8 1.5 C9.2 4.2, 13.5 6.4, 15.8 8.6 C16.8 9.8, 16.4 12.2, 13.5 12.2 L-7.6 12.2 Z" fill="${palette.skin}" stroke="${ink}" stroke-width="${sw * 0.92}" stroke-linejoin="round"/>
        <path d="M-0.5 2.4 C4.8 4.8, 11.8 6.4, 15.8 8.6 C16.8 9.8, 16.4 12.2, 13.5 12.2 L-1.2 12.2 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      `;
    case 'bareMinimal':
      return `
        <path d="M-6.5 -2.0 L6.0 -2.0 C7.5 2.5, 12.4 6.2, 14.8 8.8 C15.6 10.2, 14.8 12.2, 12.2 12.2 L-7.4 12.2 Z" fill="${palette.skin}" stroke="${ink}" stroke-width="${sw * 0.92}" stroke-linejoin="round"/>
      `;
    case 'pennyLoafers':
    default:
      return `
        <path d="M-7.5 -2.0 L6.5 -2.0 C8.2 2.4, 13.2 4.8, 15.8 7.6 C16.8 9.0, 16.5 12.0, 13.6 12.0 L-8.2 12.0 C-9.2 11.4, -9.0 6.5, -7.5 -2.0 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M-8.5 9.8 L15.4 9.8 L14.8 12.8 L-8.5 12.8 Z" fill="${ink}"/>
        <path d="M2.2 3.2 L7.6 4.8" stroke="${ink}" stroke-opacity="0.45" stroke-width="${dw * 0.85}" stroke-linecap="round"/>
      `;
  }
}

export function renderShoes(
  style: ShoeStyleId,
  rig: PoseRig,
  palette: CharacterPalette
): string {
  const shape = renderCanonicalShoe(style, palette);
  return `
    <g transform="translate(${rig.ankleL.x.toFixed(1)}, ${rig.ankleL.y.toFixed(1)}) rotate(${rig.footAngleL.toFixed(1)}) scale(-1, 1)">
      ${shape}
    </g>
    <g transform="translate(${rig.ankleR.x.toFixed(1)}, ${rig.ankleR.y.toFixed(1)}) rotate(${rig.footAngleR.toFixed(1)})">
      ${shape}
    </g>
  `;
}
