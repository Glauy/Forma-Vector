import type { AnchorPoint, VectorComponent } from '../../types/vector-core';
import {
  COMMON_VIEWBOX,
  num,
  POSE_SHARED_PARAMETERS,
  renderNeckBase,
  renderStandingTrousers,
  str,
} from './svgPrimitives';

function poseAnchors(handX: number, handY: number, handRot: number): AnchorPoint[] {
  return [
    { id: 'neck-pivot', label: 'Neck Pivot', x: 200, y: 232, inheritRotation: true, inheritScale: false },
    { id: 'torso-center', label: 'Torso Center', x: 200, y: 340 },
    { id: 'neck-collar', label: 'Collar Mount', x: 200, y: 274 },
    { id: 'hand-grip', label: 'Hand Grip', x: handX, y: handY, rotation: handRot },
  ];
}

/**
 * Extended full-body poses (Hand-on-Hip, Friendly Wave, Editorial Presenting)
 */
export const EXTENDED_POSE_COMPONENTS: VectorComponent[] = [
  {
    id: 'pose-hand-on-hip',
    name: 'Hand-on-Hip Poise',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(282, 366, -6),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-poised', slot: 'body-legs', localOrder: 10, label: 'Tailored Trousers', render: (p) => renderStandingTrousers(p, 'poised') },
      {
        id: 'hip-left-arm',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Akimbo Arm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M128 286 C96 312 88 352 104 388 L142 420 L154 398 L124 368 C118 346 126 322 148 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M138 402 C148 398 158 404 156 414 C154 424 142 426 134 418 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'hip-right-arm',
        slot: 'pose-front-arm',
        localOrder: 10,
        label: 'Right Relaxed Arm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M268 286 C290 326 294 380 286 446 L254 446 C258 386 256 334 246 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M258 446 C257 462 265 470 274 468 C282 466 284 456 282 446 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['pose', 'confident', 'hip'] },
  },
  {
    id: 'pose-friendly-wave',
    name: 'Friendly Wave',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(306, 252, -24),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-stride', slot: 'body-legs', localOrder: 10, label: 'Walking Trousers', render: (p) => renderStandingTrousers(p, 'stride') },
      {
        id: 'wave-left-arm',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Relaxed Arm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M126 286 C106 328 102 382 110 446 L142 446 C140 386 144 334 152 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M114 446 C113 462 121 471 130 469 C137 467 139 456 138 446 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'wave-right-arm',
        slot: 'pose-front-arm',
        localOrder: 15,
        label: 'Raised Waving Forearm & Hand',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const fw = (w * 0.82).toFixed(2);
          return `
            <path d="M264 288 C294 314 316 322 324 274 L298 264 C290 296 276 296 250 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M300 264 C296 246 300 226 308 224 C314 222 315 234 316 242 C320 226 326 226 326 240 C330 232 336 238 332 252 C328 264 316 272 304 268 Z" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['pose', 'wave', 'friendly'] },
  },
  {
    id: 'pose-presenting',
    name: 'Editorial Presenting',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(302, 336, -10),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-wide', slot: 'body-legs', localOrder: 10, label: 'Draped Trousers', render: (p) => renderStandingTrousers(p, 'wide') },
      {
        id: 'present-left-arm',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Resting Arm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M126 286 C104 324 102 374 114 434 L144 430 C138 380 142 334 152 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M116 432 C116 446 124 454 134 452 C142 450 144 440 142 430 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'present-right-arm',
        slot: 'pose-front-arm',
        localOrder: 15,
        label: 'Open Presenting Forearm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const fw = (w * 0.84).toFixed(2);
          return `
            <path d="M266 288 C292 316 304 342 320 356 L306 378 C280 364 264 334 248 304 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M312 356 C324 352 338 358 338 368 C338 376 324 382 308 376 Z" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.0.0', styleProfile: 'ligne-claire', tags: ['pose', 'presenting', 'editorial'] },
  },
];
