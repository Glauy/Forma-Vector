import type { CharacterPalette, PoseRig, ResolvedHandGesture } from './types';

export interface HandGeometryParts {
  outlinePaths: string[];
  detailPaths: string[];
}

/**
 * Ensures the thumb consistently sits on the anatomically accurate inner side
 * whether the arm hangs downward or raises upward (forearm supination).
 */
export function resolveHandMirror(side: 'left' | 'right', angleDeg: number): boolean {
  const norm = ((angleDeg % 360) + 360) % 360;
  const pointingUp = norm > 95 && norm < 265;
  if (side === 'left') {
    return !pointingUp;
  }
  return pointingUp;
}

export function getHandGeometryParts(
  gesture: ResolvedHandGesture,
  palette: CharacterPalette
): HandGeometryParts {
  const dw = palette.detailStrokeWidth * 0.78;
  const ink = palette.ink;

  switch (gesture) {
    case 'pocketTucked':
      return { outlinePaths: [], detailPaths: [] };

    case 'openWave':
      return {
        outlinePaths: [
          'M-4.2 -2.0 C-6.8 0.2, -9.2 3.4, -7.6 6.2 C-6.8 7.5, -4.9 6.8, -4.2 5.0 L-4.5 13.8 C-4.6 15.8, -2.3 15.9, -2.1 13.8 L-1.7 8.4 L-1.3 15.8 C-1.2 17.8, 1.3 17.8, 1.4 15.6 L1.6 8.4 L2.6 14.8 C2.9 16.6, 5.1 16.3, 4.9 14.3 L4.3 7.8 L6.1 11.4 C6.7 12.8, 8.6 12.1, 8.0 10.4 L5.8 2.4 C5.0 -0.4, 3.1 -2.0, 0 -2.0 C-1.8 -2.0, -3.3 -2.0, -4.2 -2.0 Z',
        ],
        detailPaths: [],
      };

    case 'peaceSign':
      return {
        outlinePaths: [
          'M-4.1 -2.0 C-5.6 0.6, -6.0 5.4, -3.6 7.5 L-3.0 16.2 C-2.9 18.0, -0.7 17.9, -0.7 16.0 L-0.5 8.8 L1.6 16.2 C2.1 18.0, 4.3 17.4, 3.8 15.4 L2.0 8.2 C4.2 7.6, 5.5 5.8, 5.1 3.0 C4.7 0.2, 2.8 -2.0, 0 -2.0 C-1.8 -2.0, -3.3 -2.0, -4.1 -2.0 Z',
        ],
        detailPaths: [
          `<path d="M-4.2 4.2 C-2.6 5.6, -0.6 6.0, 1.8 5.4" fill="none" stroke="${ink}" stroke-width="${dw}" stroke-linecap="round"/>`,
        ],
      };

    case 'thumbsUp':
      return {
        outlinePaths: [
          'M-4.0 -1.8 L-8.4 4.4 C-9.6 6.0, -7.8 7.8, -6.0 6.4 L-3.8 4.4 C-4.2 7.4, -3.2 10.2, -0.6 10.6 L2.8 10.6 C5.0 10.0, 5.6 6.8, 4.8 2.4 C4.2 -0.4, 2.4 -1.8, 0 -1.8 Z',
        ],
        detailPaths: [
          `<line x1="-0.8" y1="5.6" x2="4.0" y2="5.6" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>`,
        ],
      };

    case 'pointing':
      return {
        outlinePaths: [
          'M-4.1 -2.0 C-5.8 0.6, -5.8 5.4, -3.8 7.2 L-3.0 16.6 C-2.9 18.4, -0.7 18.4, -0.6 16.4 L-0.4 8.4 C1.8 8.8, 4.8 7.8, 5.0 4.8 C5.2 1.2, 3.2 -2.0, 0 -2.0 Z',
        ],
        detailPaths: [
          `<path d="M-3.5 4.6 C-1.8 5.8, 0.8 6.0, 3.6 5.0" fill="none" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>`,
        ],
      };

    case 'holding':
      return {
        outlinePaths: [
          'M-4.2 -2.0 C-6.0 0.8, -6.2 5.8, -4.2 8.4 C-2.4 10.4, 2.6 10.4, 4.4 8.2 C5.8 6.0, 5.6 1.2, 4.0 -2.0 C2.4 -2.2, -2.6 -2.2, -4.2 -2.0 Z',
        ],
        detailPaths: [],
      };

    case 'fist':
      return {
        outlinePaths: [
          'M-4.1 -2.0 C-5.8 0.8, -5.8 6.4, -3.8 8.6 C-2.0 10.2, 2.2 10.2, 4.0 8.6 C5.6 6.4, 5.6 0.8, 4.1 -2.0 Z',
        ],
        detailPaths: [
          `<path d="M-3.6 3.6 C-1.8 5.0, 1.4 5.0, 3.4 3.6" fill="none" stroke="${ink}" stroke-width="${dw * 0.85}" stroke-linecap="round"/>`,
        ],
      };

    case 'relaxed':
    default:
      // Smooth tapered resting hand: subtle inner thumb contour, graceful unified fingers
      return {
        outlinePaths: [
          'M-4.0 -2.0 C-5.4 0.4, -6.2 3.8, -5.2 6.4 C-4.6 7.5, -3.6 7.2, -3.2 5.8 L-2.9 11.8 C-2.4 14.6, 1.8 14.8, 3.8 12.0 C5.2 9.4, 5.2 3.6, 4.0 -2.0 Z',
        ],
        detailPaths: [
          `<path d="M-1.0 8.8 L-0.8 12.8 M1.4 8.4 L1.6 12.4" fill="none" stroke="${ink}" stroke-opacity="0.38" stroke-width="${dw * 0.72}" stroke-linecap="round"/>`,
        ],
      };
  }
}

export function renderArticulatedHand(params: {
  x: number;
  y: number;
  angleDeg: number;
  gesture: ResolvedHandGesture;
  mirror?: boolean;
  palette: CharacterPalette;
}): string {
  if (params.gesture === 'pocketTucked') return '';
  const { outlinePaths, detailPaths } = getHandGeometryParts(params.gesture, params.palette);
  const sw = params.palette.strokeWidth * 0.92;
  const scaleX = params.mirror ? -1 : 1;
  return `
    <g transform="translate(${params.x.toFixed(1)}, ${params.y.toFixed(1)}) rotate(${params.angleDeg.toFixed(1)}) scale(${scaleX}, 1)">
      ${outlinePaths
        .map(
          (d) =>
            `<path d="${d}" fill="${params.palette.skin}" stroke="${params.palette.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`
        )
        .join('')}
      ${detailPaths.join('')}
    </g>
  `;
}

/**
 * Renders front gripping fingers & thumb OVER a held prop handle/cup/fan.
 */
export function renderPropGripOverlay(rig: PoseRig, palette: CharacterPalette): string {
  if (rig.propMode !== 'handheld') return '';
  const isLeft = rig.propHand === 'left';
  const gesture = isLeft ? rig.handGestureL : rig.handGestureR;
  if (gesture !== 'holding') return '';

  const wrist = isLeft ? rig.wristL : rig.wristR;
  const angle = isLeft ? rig.handAngleL : rig.handAngleR;
  const mirror = resolveHandMirror(isLeft ? 'left' : 'right', angle);
  const scaleX = mirror ? -1 : 1;
  const sw = palette.strokeWidth * 0.85;
  const dw = palette.detailStrokeWidth * 0.75;

  return `
    <g transform="translate(${wrist.x.toFixed(1)}, ${wrist.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scaleX}, 1)">
      <path d="M-4.4 3.4 C-3.0 2.2, -0.4 2.2, 2.2 3.6 C4.0 4.6, 4.4 7.6, 2.2 8.4 C-0.2 9.2, -3.0 8.6, -4.4 7.0 Z" fill="${palette.skin}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <line x1="-1.4" y1="4.8" x2="1.8" y2="4.8" stroke="${palette.ink}" stroke-opacity="0.45" stroke-width="${dw}" stroke-linecap="round"/>
      <line x1="-1.2" y1="6.8" x2="1.6" y2="6.8" stroke="${palette.ink}" stroke-opacity="0.45" stroke-width="${dw}" stroke-linecap="round"/>
    </g>
  `;
}

export function renderRigHands(rig: PoseRig, palette: CharacterPalette): string {
  return `
    ${renderArticulatedHand({
      x: rig.wristL.x,
      y: rig.wristL.y,
      angleDeg: rig.handAngleL,
      gesture: rig.handGestureL,
      mirror: resolveHandMirror('left', rig.handAngleL),
      palette,
    })}
    ${renderArticulatedHand({
      x: rig.wristR.x,
      y: rig.wristR.y,
      angleDeg: rig.handAngleR,
      gesture: rig.handGestureR,
      mirror: resolveHandMirror('right', rig.handAngleR),
      palette,
    })}
  `;
}
