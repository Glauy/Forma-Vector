import type { AnchorPoint, VectorComponent } from '../../types/vector-core';
import { darkenHex } from '../../utils/color';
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
 * BODY POSES (6 silhouettes with full-body legs and multi-slot arm interleaving)
 */
export const POSE_COMPONENTS: VectorComponent[] = [
  {
    id: 'pose-relaxed',
    name: 'Studio Poise',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(274, 356, -8),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle Base', render: renderNeckBase },
      { id: 'legs-poised', slot: 'body-legs', localOrder: 10, label: 'Tailored Trousers', render: (p) => renderStandingTrousers(p, 'poised') },
      {
        id: 'relaxed-left-arm',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Arm & Hand',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const sleeveShade = darkenHex(sleeve, 0.22);
          return `
            <path d="M126 286 C104 322 98 378 106 446 L142 446 C140 388 144 338 152 300 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M114 342 C112 374 114 406 118 438" fill="none" stroke="${sleeveShade}" stroke-width="${(w * 0.7).toFixed(2)}" stroke-linecap="round" />
            <path d="M112 446 C110 462 118 472 128 470 C136 468 139 456 138 446 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'relaxed-right-arm',
        slot: 'pose-front-arm',
        localOrder: 10,
        label: 'Right Arm & Hand',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          return `
            <path d="M266 286 C288 312 294 346 284 374 L256 364 C262 342 256 322 246 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M268 352 C280 348 289 354 288 364 C287 374 276 380 264 376 C256 373 255 362 260 356 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.88).toFixed(2)}" stroke-linejoin="round" />
            <path d="M270 364 C276 365 280 368 280 372" fill="none" stroke="${shadow}" stroke-width="${(w * 0.6).toFixed(2)}" stroke-linecap="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'relaxed'] },
  },
  {
    id: 'pose-holding-prop',
    name: 'Raised Hand & Prop',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(278, 326, -12),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-poised', slot: 'body-legs', localOrder: 10, label: 'Tailored Trousers', render: (p) => renderStandingTrousers(p, 'poised') },
      {
        id: 'raised-back-sleeve',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left & Raised Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M126 286 C106 328 102 382 110 446 L142 446 C140 386 144 334 152 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M114 446 C113 462 121 471 130 469 C137 467 139 456 138 446 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
            <path d="M262 288 C294 316 306 356 298 394 C293 414 272 418 258 400 L248 362 L272 346 C268 328 258 312 248 300 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'raised-front-fingers',
        slot: 'pose-front-arm',
        localOrder: 20,
        label: 'Clasping Fingers',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const shadow = str(p, 'skinShadow', '#DFAC8E');
          const fw = (w * 0.84).toFixed(2);
          return `
            <g>
              <path d="M262 344 C264 334 274 328 286 326 C294 325 297 331 292 335 L278 339" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M272 325 C282 323 292 325 292 331 C292 336 282 337 273 336 Z" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
              <path d="M273 336 C284 335 293 337 293 343 C293 348 283 349 273 347 Z" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
              <path d="M271 347 C282 347 290 349 289 354 C288 358 279 359 270 356 Z" fill="${shadow}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
            </g>
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'prop-grip'] },
  },
  {
    id: 'pose-thoughtful-chin',
    name: 'Thoughtful Rest',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(136, 356, 8),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-poised', slot: 'body-legs', localOrder: 10, label: 'Tailored Trousers', render: (p) => renderStandingTrousers(p, 'poised') },
      {
        id: 'crossed-arms-back',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M124 288 C100 328 100 380 128 408 C156 434 214 428 244 410 L236 378 C202 392 162 394 146 376 C134 362 138 330 150 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'thoughtful-raised-arm',
        slot: 'pose-front-arm',
        localOrder: 15,
        label: 'Raised Forearm & Chin Hand',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          const fw = (w * 0.85).toFixed(2);
          return `
            <path d="M268 286 C292 318 298 358 278 388 C264 408 232 406 218 378 L234 310 L252 314 L244 358 C258 344 260 320 250 300 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M226 308 C224 290 230 272 238 264 C244 258 248 264 244 276 L248 294 C252 302 246 312 236 314 Z" fill="${skin}" stroke="${ink}" stroke-width="${fw}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'thoughtful'] },
  },
  {
    id: 'pose-pocket-stroll',
    name: 'Pocket Stroll',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(288, 396, -6),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-stride', slot: 'body-legs', localOrder: 10, label: 'Walking Trousers', render: (p) => renderStandingTrousers(p, 'stride') },
      {
        id: 'stroll-left-pocket',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Pocket Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M126 286 C100 326 98 372 138 418 L156 404 C132 372 132 332 150 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'stroll-right-pocket',
        slot: 'pose-front-arm',
        localOrder: 10,
        label: 'Right Relaxed Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M268 286 C294 324 300 368 286 414 L256 406 C264 368 260 330 248 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M260 406 C260 416 268 424 276 422 C284 420 286 410 284 404 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'stroll'] },
  },
  {
    id: 'pose-graceful-greeting',
    name: 'Editorial Sleeve Poise',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(232, 372, -18),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-wide', slot: 'body-legs', localOrder: 10, label: 'Draped Trousers', render: (p) => renderStandingTrousers(p, 'wide') },
      {
        id: 'greeting-left-arm',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Left Draped Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M126 286 C104 324 106 376 154 398 L178 378 C148 358 142 326 152 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'greeting-right-arm',
        slot: 'pose-front-arm',
        localOrder: 15,
        label: 'Clasped Front Sleeves & Hands',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M268 286 C290 322 288 374 238 394 L214 374 C244 356 254 326 246 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M174 374 C188 366 212 366 226 374 C230 384 220 396 200 396 C180 396 170 384 174 374 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.85).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'greeting', 'neo-chinese'] },
  },
  {
    id: 'pose-crossed-poise',
    name: 'Folded Arms',
    category: 'pose',
    domain: 'portrait-dna',
    viewBox: COMMON_VIEWBOX,
    anchors: poseAnchors(266, 362, -10),
    parameters: POSE_SHARED_PARAMETERS,
    fragments: [
      { id: 'neck-and-shoulders', slot: 'body-torso', localOrder: 10, label: 'Neck & Clavicle', render: renderNeckBase },
      { id: 'legs-poised', slot: 'body-legs', localOrder: 10, label: 'Tailored Trousers', render: (p) => renderStandingTrousers(p, 'poised') },
      {
        id: 'crossed-left-upper',
        slot: 'pose-back-arm',
        localOrder: 10,
        label: 'Crossed Left Sleeve',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          return `
            <path d="M124 286 C102 324 104 374 146 392 L228 386 L224 358 L152 360 C142 342 142 320 152 302 Z" fill="${sleeve}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
          `;
        },
      },
      {
        id: 'crossed-right-upper',
        slot: 'pose-front-arm',
        localOrder: 15,
        label: 'Crossed Right Forearm',
        render: (p) => {
          const w = num(p, 'inkWeight', 2.4);
          const ink = str(p, 'inkColor', '#191920');
          const sleeve = str(p, 'garmentPrimary', '#294B8E');
          const shade = darkenHex(sleeve, 0.14);
          const skin = str(p, 'skinBase', '#F3D1B8');
          return `
            <path d="M270 286 C292 324 288 372 246 390 L166 382 L172 354 L244 358 C254 340 254 318 246 302 Z" fill="${shade}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" />
            <path d="M164 356 C154 358 148 368 154 376 C160 382 172 380 176 372 Z" fill="${skin}" stroke="${ink}" stroke-width="${(w * 0.84).toFixed(2)}" stroke-linejoin="round" />
          `;
        },
      },
    ],
    metadata: { version: '1.1.0', styleProfile: 'ligne-claire', tags: ['pose', 'confident'] },
  },
];
