import type {
  EmotionMacroId,
  LayerRenderContext,
  PartDefinition,
  PupilShapeId,
} from '../../types';

export interface EmotionMacroPreset {
  id: EmotionMacroId;
  eyes: string;
  brows: string;
  mouth: string;
}

/**
 * Coordinated Emotion Macros (inspired by ubik23/charactercreator's GetEmotionGetLayers):
 * Selecting an emotion simultaneously aligns eyes + brows + mouth, while still allowing
 * the user to override any single feature afterward.
 */
export const EMOTION_MACRO_MAP: Record<EmotionMacroId, EmotionMacroPreset> = {
  neutral: { id: 'neutral', eyes: 'almond', brows: 'natural', mouth: 'calm' },
  warmJoy: { id: 'warmJoy', eyes: 'warmSmile', brows: 'softLift', mouth: 'warmGrin' },
  confident: { id: 'confident', eyes: 'lidded', brows: 'sculpted', mouth: 'confidentSmirk' },
  focused: { id: 'focused', eyes: 'serene', brows: 'straight', mouth: 'calm' },
  surprised: { id: 'surprised', eyes: 'bright', brows: 'arched', mouth: 'softOh' },
  gentle: { id: 'gentle', eyes: 'phoenix', brows: 'willow', mouth: 'gentleSmile' },
};

export const EMOTION_PARTS: Array<PartDefinition & { id: EmotionMacroId }> = [
  { id: 'neutral', category: 'emotion', label: { en: 'Neutral Calm', zh: '沉静自然' }, slices: [] },
  { id: 'warmJoy', category: 'emotion', label: { en: 'Warm Joy', zh: '明朗欢愉' }, slices: [] },
  { id: 'confident', category: 'emotion', label: { en: 'Confident', zh: '从容自信' }, slices: [] },
  { id: 'focused', category: 'emotion', label: { en: 'Focused', zh: '专注沉思' }, slices: [] },
  { id: 'surprised', category: 'emotion', label: { en: 'Surprised', zh: '微讶好奇' }, slices: [] },
  { id: 'gentle', category: 'emotion', label: { en: 'Gentle', zh: '温润恬淡' }, slices: [] },
];

function buildHeadContour(shapeId: string, cx: number, cy: number): string {
  switch (shapeId) {
    case 'diamond':
      return `M ${cx} ${(cy - 37).toFixed(1)}
        C ${(cx + 25).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx + 26.5).toFixed(1)} ${(cy + 4).toFixed(1)}
        C ${(cx + 24).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(cx + 10).toFixed(1)} ${(cy + 36).toFixed(1)}, ${cx} ${(cy + 37.5).toFixed(1)}
        C ${(cx - 10).toFixed(1)} ${(cy + 36).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 20).toFixed(1)}, ${(cx - 26.5).toFixed(1)} ${(cy + 4).toFixed(1)}
        C ${(cx - 28).toFixed(1)} ${(cy - 12).toFixed(1)}, ${(cx - 25).toFixed(1)} ${(cy - 37).toFixed(1)}, ${cx} ${(cy - 37).toFixed(1)} Z`;
    case 'sculpted':
      return `M ${cx} ${(cy - 37).toFixed(1)}
        C ${(cx + 26).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 28).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx + 26).toFixed(1)} ${(cy + 14).toFixed(1)}
        C ${(cx + 24).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx + 14).toFixed(1)} ${(cy + 36.5).toFixed(1)}, ${cx} ${(cy + 37).toFixed(1)}
        C ${(cx - 14).toFixed(1)} ${(cy + 36.5).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 28).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy + 14).toFixed(1)}
        C ${(cx - 28).toFixed(1)} ${(cy - 10).toFixed(1)}, ${(cx - 26).toFixed(1)} ${(cy - 37).toFixed(1)}, ${cx} ${(cy - 37).toFixed(1)} Z`;
    case 'heart':
      return `M ${cx} ${(cy - 37).toFixed(1)}
        C ${(cx + 27).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 29).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx + 25.5).toFixed(1)} ${(cy + 6).toFixed(1)}
        C ${(cx + 21).toFixed(1)} ${(cy + 23).toFixed(1)}, ${(cx + 9).toFixed(1)} ${(cy + 35).toFixed(1)}, ${cx} ${(cy + 36.5).toFixed(1)}
        C ${(cx - 9).toFixed(1)} ${(cy + 35).toFixed(1)}, ${(cx - 21).toFixed(1)} ${(cy + 23).toFixed(1)}, ${(cx - 25.5).toFixed(1)} ${(cy + 6).toFixed(1)}
        C ${(cx - 29).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx - 27).toFixed(1)} ${(cy - 37).toFixed(1)}, ${cx} ${(cy - 37).toFixed(1)} Z`;
    case 'oval':
    default:
      return `M ${cx} ${(cy - 37).toFixed(1)}
        C ${(cx + 25.5).toFixed(1)} ${(cy - 37).toFixed(1)}, ${(cx + 27.5).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx + 25.5).toFixed(1)} ${(cy + 9).toFixed(1)}
        C ${(cx + 23).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx + 12).toFixed(1)} ${(cy + 36.5).toFixed(1)}, ${cx} ${(cy + 37).toFixed(1)}
        C ${(cx - 12).toFixed(1)} ${(cy + 36.5).toFixed(1)}, ${(cx - 23).toFixed(1)} ${(cy + 26).toFixed(1)}, ${(cx - 25.5).toFixed(1)} ${(cy + 9).toFixed(1)}
        C ${(cx - 27.5).toFixed(1)} ${(cy - 11).toFixed(1)}, ${(cx - 25.5).toFixed(1)} ${(cy - 37).toFixed(1)}, ${cx} ${(cy - 37).toFixed(1)} Z`;
  }
}

function makeHeadShapePart(id: string, label: { en: string; zh: string }): PartDefinition {
  return {
    id,
    category: 'headShape',
    label,
    slices: [
      {
        plane: 'headBase',
        headAttached: true,
        render: ({ rig, palette }) => {
          const { cx, headCenterY: cy } = rig;
          const sw = palette.strokeWidth;
          return `
            <g data-part="head-${id}">
              <!-- Ears -->
              <path d="M ${(cx - 25).toFixed(1)} ${(cy - 5).toFixed(1)} C ${(cx - 31).toFixed(1)} ${(cy - 5).toFixed(1)}, ${(cx - 31.5).toFixed(1)} ${(cy + 10).toFixed(1)}, ${(cx - 24).toFixed(1)} ${(cy + 11).toFixed(1)}" fill="${palette.skin.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
              <path d="M ${(cx + 25).toFixed(1)} ${(cy - 5).toFixed(1)} C ${(cx + 31).toFixed(1)} ${(cy - 5).toFixed(1)}, ${(cx + 31.5).toFixed(1)} ${(cy + 10).toFixed(1)}, ${(cx + 24).toFixed(1)} ${(cy + 11).toFixed(1)}" fill="${palette.skin.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linecap="round"/>
              <path d="M ${(cx - 26.5).toFixed(1)} ${(cy + 1).toFixed(1)} Q ${(cx - 28.5).toFixed(1)} ${(cy + 4).toFixed(1)} ${(cx - 26).toFixed(1)} ${(cy + 7).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="1.1" stroke-linecap="round"/>
              <path d="M ${(cx + 26.5).toFixed(1)} ${(cy + 1).toFixed(1)} Q ${(cx + 28.5).toFixed(1)} ${(cy + 4).toFixed(1)} ${(cx + 26).toFixed(1)} ${(cy + 7).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="1.1" stroke-linecap="round"/>
              <!-- Cranium & Jaw -->
              <path d="${buildHeadContour(id, cx, cy)}" fill="${palette.skin.base}" stroke="${palette.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
            </g>
          `;
        },
      },
    ],
  };
}

export const HEAD_SHAPE_PARTS: PartDefinition[] = [
  makeHeadShapePart('oval', { en: 'Classic Oval', zh: '标准鹅蛋脸' }),
  makeHeadShapePart('diamond', { en: 'Refined Taper', zh: '清秀瓜子脸' }),
  makeHeadShapePart('sculpted', { en: 'Sculpted Jaw', zh: '利落方颌' }),
  makeHeadShapePart('heart', { en: 'Soft Heart', zh: '柔和心形脸' }),
];

/**
 * Eye renderer with socket <clipPath> + moveable gaze iris/pupil (inspired by eyes.js + clippaths.js).
 */
function renderClippedEyes(
  eyeId: string,
  ctx: LayerRenderContext
): string {
  const { rig, palette, gaze, clipPrefix, character } = ctx;
  const cx = rig.cx;
  const eyeY = rig.headCenterY - 1;
  const lx = cx - 11;
  const rx = cx + 11;
  const pupilShape: PupilShapeId = character.parts.pupilShape ?? 'round';

  // Smiling arc eyes are closed-happy crescents (no eyeball socket needed)
  if (eyeId === 'warmSmile') {
    return `
      <g data-part="eyes-warmSmile">
        <path d="M ${(lx - 5.5).toFixed(1)} ${(eyeY + 1).toFixed(1)} Q ${lx.toFixed(1)} ${(eyeY - 4.5).toFixed(1)} ${(lx + 5.5).toFixed(1)} ${(eyeY + 1).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="2" stroke-linecap="round"/>
        <path d="M ${(rx - 5.5).toFixed(1)} ${(eyeY + 1).toFixed(1)} Q ${rx.toFixed(1)} ${(eyeY - 4.5).toFixed(1)} ${(rx + 5.5).toFixed(1)} ${(eyeY + 1).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;
  }

  // Socket shapes per eye style
  const socketDims =
    eyeId === 'bright'
      ? { w: 5.8, topH: 5.2, botH: 4.0, tilt: 0, lidDrop: 0 }
      : eyeId === 'phoenix'
        ? { w: 6.2, topH: 3.6, botH: 2.8, tilt: -1.6, lidDrop: 0 }
        : eyeId === 'lidded'
          ? { w: 5.8, topH: 2.5, botH: 3.1, tilt: 0.2, lidDrop: 1.4 }
          : eyeId === 'serene'
            ? { w: 5.6, topH: 3.5, botH: 3.0, tilt: 0, lidDrop: 0.4 }
            : { w: 5.8, topH: 4.2, botH: 3.3, tilt: -0.5, lidDrop: 0 };

  const buildSocketPath = (ex: number, side: -1 | 1) => {
    const outerLift = socketDims.tilt * side;
    const x1 = ex - socketDims.w;
    const x2 = ex + socketDims.w;
    const yOuter = eyeY + outerLift;
    const yInner = eyeY - outerLift * 0.35;
    const yLeft = side === -1 ? yOuter : yInner;
    const yRight = side === 1 ? yOuter : yInner;
    return `M ${x1.toFixed(1)} ${yLeft.toFixed(1)}
      Q ${ex.toFixed(1)} ${(eyeY - socketDims.topH).toFixed(1)} ${x2.toFixed(1)} ${yRight.toFixed(1)}
      Q ${ex.toFixed(1)} ${(eyeY + socketDims.botH).toFixed(1)} ${x1.toFixed(1)} ${yLeft.toFixed(1)} Z`;
  };

  const leftSocket = buildSocketPath(lx, -1);
  const rightSocket = buildSocketPath(rx, 1);
  const clipL = `${clipPrefix}-eye-l`;
  const clipR = `${clipPrefix}-eye-r`;

  const gx = Math.max(-2.2, Math.min(2.2, gaze.dx));
  const gy = Math.max(-1.4, Math.min(1.4, gaze.dy));

  const renderIrisAndPupil = (ex: number) => {
    const ix = ex + gx;
    const iy = eyeY + gy;
    const pupilMarkup =
      pupilShape === 'almond'
        ? `<ellipse cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" rx="1.2" ry="2.2" fill="#141418"/>`
        : pupilShape === 'sparkle'
          ? `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="1.7" fill="#141418"/>
             <circle cx="${(ix - 1.1).toFixed(1)}" cy="${(iy + 1.1).toFixed(1)}" r="0.65" fill="#FFFFFF" opacity="0.9"/>`
          : `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="1.65" fill="#141418"/>`;

    return `
      <circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="3.35" fill="${palette.iris.base}"/>
      <circle cx="${ix.toFixed(1)}" cy="${(iy + 0.6).toFixed(1)}" r="2.7" fill="${palette.iris.light}" opacity="0.28"/>
      ${pupilMarkup}
      <circle cx="${(ix + 1.1).toFixed(1)}" cy="${(iy - 1.1).toFixed(1)}" r="0.95" fill="#FFFFFF"/>
    `;
  };

  // Upper eyelid & lash line
  const lashL = `M ${(lx - socketDims.w - 0.8).toFixed(1)} ${(eyeY + socketDims.tilt * -1 + 0.2).toFixed(1)} Q ${lx.toFixed(1)} ${(eyeY - socketDims.topH - 0.4).toFixed(1)} ${(lx + socketDims.w + 0.4).toFixed(1)} ${(eyeY - socketDims.tilt * -0.35 + 0.2).toFixed(1)}`;
  const lashR = `M ${(rx - socketDims.w - 0.4).toFixed(1)} ${(eyeY - socketDims.tilt * 0.35 + 0.2).toFixed(1)} Q ${rx.toFixed(1)} ${(eyeY - socketDims.topH - 0.4).toFixed(1)} ${(rx + socketDims.w + 0.8).toFixed(1)} ${(eyeY + socketDims.tilt + 0.2).toFixed(1)}`;

  const creaseL = `M ${(lx - 4.8).toFixed(1)} ${(eyeY - socketDims.topH - 1.5).toFixed(1)} Q ${lx.toFixed(1)} ${(eyeY - socketDims.topH - 3.0).toFixed(1)} ${(lx + 4.5).toFixed(1)} ${(eyeY - socketDims.topH - 1.2).toFixed(1)}`;
  const creaseR = `M ${(rx - 4.5).toFixed(1)} ${(eyeY - socketDims.topH - 1.2).toFixed(1)} Q ${rx.toFixed(1)} ${(eyeY - socketDims.topH - 3.0).toFixed(1)} ${(rx + 4.8).toFixed(1)} ${(eyeY - socketDims.topH - 1.5).toFixed(1)}`;

  return `
    <g data-part="eyes-${eyeId}">
      <defs>
        <clipPath id="${clipL}"><path d="${leftSocket}"/></clipPath>
        <clipPath id="${clipR}"><path d="${rightSocket}"/></clipPath>
      </defs>
      <path d="${leftSocket}" fill="#FFFFFF"/>
      <path d="${rightSocket}" fill="#FFFFFF"/>
      <g clip-path="url(#${clipL})">${renderIrisAndPupil(lx)}</g>
      <g clip-path="url(#${clipR})">${renderIrisAndPupil(rx)}</g>
      <path d="${lashL}" fill="none" stroke="${palette.ink}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="${lashR}" fill="none" stroke="${palette.ink}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="${creaseL}" fill="none" stroke="${palette.skin.dark}" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
      <path d="${creaseR}" fill="none" stroke="${palette.skin.dark}" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
    </g>
  `;
}

function makeEyePart(id: string, label: { en: string; zh: string }): PartDefinition {
  return {
    id,
    category: 'eyes',
    label,
    slices: [
      {
        plane: 'faceFeatures',
        headAttached: true,
        render: (ctx) => renderClippedEyes(id, ctx),
      },
    ],
  };
}

export const EYE_PARTS: PartDefinition[] = [
  makeEyePart('almond', { en: 'Almond Natural', zh: '明眸杏眼' }),
  makeEyePart('serene', { en: 'Serene Gaze', zh: '沉静双眸' }),
  makeEyePart('bright', { en: 'Bright Open', zh: '清亮圆眸' }),
  makeEyePart('phoenix', { en: 'Phoenix Slant', zh: '东方丹凤' }),
  makeEyePart('lidded', { en: 'Editorial Lidded', zh: '松弛半阖' }),
  makeEyePart('warmSmile', { en: 'Smiling Arc', zh: '弯月笑眼' }),
];

function makeBrowPart(
  id: string,
  label: { en: string; zh: string },
  renderFn: (ctx: LayerRenderContext) => string
): PartDefinition {
  return {
    id,
    category: 'brows',
    label,
    slices: [{ plane: 'faceFeatures', headAttached: true, render: renderFn }],
  };
}

export const BROW_PARTS: PartDefinition[] = [
  makeBrowPart('natural', { en: 'Natural Arch', zh: '自然弯眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 9.5;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6.5).toFixed(1)} ${(y + 1.2).toFixed(1)} Q ${lx.toFixed(1)} ${(y - 2.3).toFixed(1)} ${(lx + 6).toFixed(1)} ${(y + 0.5).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M ${(rx - 6).toFixed(1)} ${(y + 0.5).toFixed(1)} Q ${rx.toFixed(1)} ${(y - 2.3).toFixed(1)} ${(rx + 6.5).toFixed(1)} ${(y + 1.2).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.85" stroke-linecap="round"/>
    `;
  }),
  makeBrowPart('straight', { en: 'Straight Flat', zh: '清朗平眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 9.2;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6.5).toFixed(1)} ${(y + 0.4).toFixed(1)} L ${(lx + 6.2).toFixed(1)} ${(y + 0.6).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M ${(rx - 6.2).toFixed(1)} ${(y + 0.6).toFixed(1)} L ${(rx + 6.5).toFixed(1)} ${(y + 0.4).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="2.1" stroke-linecap="round"/>
    `;
  }),
  makeBrowPart('willow', { en: 'Willow Leaf', zh: '柳叶细眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 9.8;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6.5).toFixed(1)} ${(y + 1.8).toFixed(1)} Q ${(lx - 1).toFixed(1)} ${(y - 2.2).toFixed(1)} ${(lx + 6).toFixed(1)} ${(y + 0.6).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M ${(rx - 6).toFixed(1)} ${(y + 0.6).toFixed(1)} Q ${(rx + 1).toFixed(1)} ${(y - 2.2).toFixed(1)} ${(rx + 6.5).toFixed(1)} ${(y + 1.8).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.35" stroke-linecap="round"/>
    `;
  }),
  makeBrowPart('sculpted', { en: 'Sculpted Peak', zh: '利落剑眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 9.5;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6.5).toFixed(1)} ${(y + 1.5).toFixed(1)} L ${(lx - 1.5).toFixed(1)} ${(y - 2.4).toFixed(1)} L ${(lx + 6.2).toFixed(1)} ${(y + 0.8).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${(rx - 6.2).toFixed(1)} ${(y + 0.8).toFixed(1)} L ${(rx + 1.5).toFixed(1)} ${(y - 2.4).toFixed(1)} L ${(rx + 6.5).toFixed(1)} ${(y + 1.5).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  }),
  makeBrowPart('softLift', { en: 'Gentle Lift', zh: '柔和扬眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 10.6;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6).toFixed(1)} ${(y + 1.4).toFixed(1)} Q ${lx.toFixed(1)} ${(y - 2.5).toFixed(1)} ${(lx + 5.8).toFixed(1)} ${(y + 0.4).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M ${(rx - 5.8).toFixed(1)} ${(y + 0.4).toFixed(1)} Q ${rx.toFixed(1)} ${(y - 2.5).toFixed(1)} ${(rx + 6).toFixed(1)} ${(y + 1.4).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.75" stroke-linecap="round"/>
    `;
  }),
  makeBrowPart('arched', { en: 'High Surprised', zh: '微惊挑眉' }, ({ rig, palette }) => {
    const y = rig.headCenterY - 12.2;
    const lx = rig.cx - 11;
    const rx = rig.cx + 11;
    return `
      <path d="M ${(lx - 6).toFixed(1)} ${(y + 2.2).toFixed(1)} Q ${lx.toFixed(1)} ${(y - 3.2).toFixed(1)} ${(lx + 5.5).toFixed(1)} ${(y + 1.4).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M ${(rx - 5.5).toFixed(1)} ${(y + 1.4).toFixed(1)} Q ${rx.toFixed(1)} ${(y - 3.2).toFixed(1)} ${(rx + 6).toFixed(1)} ${(y + 2.2).toFixed(1)}" fill="none" stroke="${palette.hair.darker}" stroke-width="1.75" stroke-linecap="round"/>
    `;
  }),
];

function makeNosePart(
  id: string,
  label: { en: string; zh: string },
  renderFn: (ctx: LayerRenderContext) => string
): PartDefinition {
  return {
    id,
    category: 'nose',
    label,
    slices: [{ plane: 'faceFeatures', headAttached: true, render: renderFn }],
  };
}

export const NOSE_PARTS: PartDefinition[] = [
  makeNosePart('refined', { en: 'Refined Bridge', zh: '秀气直鼻' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 6;
    return `
      <path d="M ${(cx + 0.6).toFixed(1)} ${(y - 6.5).toFixed(1)} L ${(cx + 1.5).toFixed(1)} ${(y + 3.2).toFixed(1)} Q ${cx} ${(y + 5.2).toFixed(1)} ${(cx - 2.4).toFixed(1)} ${(y + 3.6).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
      <path d="M ${(cx - 2).toFixed(1)} ${(y + 4.8).toFixed(1)} Q ${cx} ${(y + 6.4).toFixed(1)} ${(cx + 2.2).toFixed(1)} ${(y + 4.8).toFixed(1)}" fill="none" stroke="${palette.skin.dark}" stroke-width="1.1" stroke-linecap="round"/>
    `;
  }),
  makeNosePart('straight', { en: 'Architectural', zh: '立体鼻梁' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 6;
    return `
      <path d="M ${(cx + 0.4).toFixed(1)} ${(y - 8).toFixed(1)} L ${(cx + 2.2).toFixed(1)} ${(y + 3.6).toFixed(1)} L ${(cx - 2.6).toFixed(1)} ${(y + 4.2).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>
    `;
  }),
  makeNosePart('soft', { en: 'Soft Minimal', zh: '柔和轻鼻' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 6.5;
    return `
      <path d="M ${(cx - 2.4).toFixed(1)} ${(y + 2.8).toFixed(1)} Q ${cx} ${(y + 5.2).toFixed(1)} ${(cx + 2.4).toFixed(1)} ${(y + 2.8).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
    `;
  }),
  makeNosePart('sculpted', { en: 'Shaded Bridge', zh: '光影立鼻' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 6;
    return `
      <path d="M ${(cx + 0.5).toFixed(1)} ${(y - 7).toFixed(1)} L ${(cx + 2.8).toFixed(1)} ${(y + 3.5).toFixed(1)} L ${(cx - 1.5).toFixed(1)} ${(y + 4.8).toFixed(1)} Z" fill="${palette.skin.dark}" opacity="0.45"/>
      <path d="M ${(cx - 2.2).toFixed(1)} ${(y + 3.6).toFixed(1)} Q ${cx} ${(y + 5.4).toFixed(1)} ${(cx + 2.5).toFixed(1)} ${(y + 3.4).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
    `;
  }),
];

function makeMouthPart(
  id: string,
  label: { en: string; zh: string },
  renderFn: (ctx: LayerRenderContext) => string
): PartDefinition {
  return {
    id,
    category: 'mouth',
    label,
    slices: [{ plane: 'faceFeatures', headAttached: true, render: renderFn }],
  };
}

export const MOUTH_PARTS: PartDefinition[] = [
  makeMouthPart('gentleSmile', { en: 'Gentle Smile', zh: '温润浅笑' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 20.5;
    return `
      <path d="M ${(cx - 6.8).toFixed(1)} ${(y - 0.3).toFixed(1)} Q ${cx} ${(y + 4.8).toFixed(1)} ${(cx + 6.8).toFixed(1)} ${(y - 0.3).toFixed(1)} Q ${cx} ${(y + 1.8).toFixed(1)} ${(cx - 6.8).toFixed(1)} ${(y - 0.3).toFixed(1)} Z" fill="${palette.lips.base}" opacity="0.88"/>
      <path d="M ${(cx - 7.2).toFixed(1)} ${(y - 0.5).toFixed(1)} Q ${cx} ${(y + 4.4).toFixed(1)} ${(cx + 7.2).toFixed(1)} ${(y - 0.5).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.5" stroke-linecap="round"/>
    `;
  }),
  makeMouthPart('calm', { en: 'Calm Neutral', zh: '沉静平唇' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 21;
    return `
      <path d="M ${(cx - 6).toFixed(1)} ${y.toFixed(1)} Q ${cx} ${(y - 2).toFixed(1)} ${(cx + 6).toFixed(1)} ${y.toFixed(1)} Z" fill="${palette.lips.dark}" opacity="0.75"/>
      <path d="M ${(cx - 5.5).toFixed(1)} ${y.toFixed(1)} Q ${cx} ${(y + 3.4).toFixed(1)} ${(cx + 5.5).toFixed(1)} ${y.toFixed(1)} Z" fill="${palette.lips.base}" opacity="0.82"/>
      <path d="M ${(cx - 6.5).toFixed(1)} ${y.toFixed(1)} Q ${cx} ${(y + 1.1).toFixed(1)} ${(cx + 6.5).toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.45" stroke-linecap="round"/>
    `;
  }),
  makeMouthPart('warmGrin', { en: 'Warm Grin', zh: '明朗微笑' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 19.5;
    return `
      <path d="M ${(cx - 8).toFixed(1)} ${(y - 0.6).toFixed(1)} Q ${cx} ${(y + 1.4).toFixed(1)} ${(cx + 8).toFixed(1)} ${(y - 0.6).toFixed(1)} Q ${cx} ${(y + 7.4).toFixed(1)} ${(cx - 8).toFixed(1)} ${(y - 0.6).toFixed(1)} Z" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M ${(cx - 5).toFixed(1)} ${(y + 5.2).toFixed(1)} Q ${cx} ${(y + 7.4).toFixed(1)} ${(cx + 5).toFixed(1)} ${(y + 5.2).toFixed(1)}" fill="none" stroke="${palette.lips.base}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }),
  makeMouthPart('confidentSmirk', { en: 'Confident Smirk', zh: '从容挑笑' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 21;
    return `
      <path d="M ${(cx - 6).toFixed(1)} ${(y + 0.8).toFixed(1)} Q ${(cx + 1.5).toFixed(1)} ${(y + 1.8).toFixed(1)} ${(cx + 7.5).toFixed(1)} ${(y - 2.2).toFixed(1)}" fill="none" stroke="${palette.ink}" stroke-width="1.55" stroke-linecap="round"/>
      <path d="M ${(cx - 3.2).toFixed(1)} ${(y + 2.4).toFixed(1)} Q ${(cx + 1).toFixed(1)} ${(y + 3.6).toFixed(1)} ${(cx + 4.5).toFixed(1)} ${(y + 1.2).toFixed(1)}" fill="none" stroke="${palette.lips.base}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    `;
  }),
  makeMouthPart('softPetal', { en: 'Petal Lip', zh: '点绛花瓣唇' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 20.5;
    return `
      <path d="M ${(cx - 5.5).toFixed(1)} ${y.toFixed(1)} Q ${(cx - 2).toFixed(1)} ${(y - 2.8).toFixed(1)} ${cx} ${(y - 1.2).toFixed(1)} Q ${(cx + 2).toFixed(1)} ${(y - 2.8).toFixed(1)} ${(cx + 5.5).toFixed(1)} ${y.toFixed(1)} Q ${cx} ${(y + 4.5).toFixed(1)} ${(cx - 5.5).toFixed(1)} ${y.toFixed(1)} Z" fill="${palette.lips.base}" stroke="${palette.ink}" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M ${(cx - 4.2).toFixed(1)} ${(y + 0.1).toFixed(1)} Q ${cx} ${(y + 0.9).toFixed(1)} ${(cx + 4.2).toFixed(1)} ${(y + 0.1).toFixed(1)}" fill="none" stroke="${palette.lips.darker}" stroke-width="0.9"/>
    `;
  }),
  makeMouthPart('softOh', { en: 'Surprised Oh', zh: '微张轻讶' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 21;
    return `
      <ellipse cx="${cx}" cy="${y.toFixed(1)}" rx="3.8" ry="4.4" fill="${palette.lips.darker}" stroke="${palette.ink}" stroke-width="1.4"/>
      <ellipse cx="${cx}" cy="${(y + 1.8).toFixed(1)}" rx="2.4" ry="1.4" fill="${palette.lips.light}" opacity="0.55"/>
    `;
  }),
];

function makeCheekPart(
  id: string,
  label: { en: string; zh: string },
  renderFn: (ctx: LayerRenderContext) => string,
  isNone = false
): PartDefinition {
  return {
    id,
    category: 'cheek',
    label,
    isNone,
    slices: isNone ? [] : [{ plane: 'faceFeatures', headAttached: true, render: renderFn }],
  };
}

export const CHEEK_PARTS: PartDefinition[] = [
  makeCheekPart('none', { en: 'Clean Skin', zh: '素净面庞' }, () => '', true),
  makeCheekPart('warmBlush', { en: 'Warm Apricot', zh: '暖杏颊彩' }, ({ rig }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 9;
    return `
      <ellipse cx="${(cx - 15.5).toFixed(1)}" cy="${y.toFixed(1)}" rx="5.8" ry="3.1" fill="#E3977D" opacity="0.34"/>
      <ellipse cx="${(cx + 15.5).toFixed(1)}" cy="${y.toFixed(1)}" rx="5.8" ry="3.1" fill="#E3977D" opacity="0.34"/>
    `;
  }),
  makeCheekPart('rosy', { en: 'Soft Rosy', zh: '粉润腮红' }, ({ rig }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 9;
    return `
      <ellipse cx="${(cx - 15.5).toFixed(1)}" cy="${y.toFixed(1)}" rx="5.6" ry="3.2" fill="#DC7A83" opacity="0.32"/>
      <ellipse cx="${(cx + 15.5).toFixed(1)}" cy="${y.toFixed(1)}" rx="5.6" ry="3.2" fill="#DC7A83" opacity="0.32"/>
    `;
  }),
  makeCheekPart('freckles', { en: 'Sun Freckles', zh: '自然雀斑' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const y = rig.headCenterY + 8.5;
    return `
      <g fill="${palette.skin.darker}" opacity="0.58">
        <circle cx="${(cx - 16).toFixed(1)}" cy="${y.toFixed(1)}" r="0.9"/>
        <circle cx="${(cx - 12.5).toFixed(1)}" cy="${(y + 1.8).toFixed(1)}" r="0.85"/>
        <circle cx="${(cx - 17.5).toFixed(1)}" cy="${(y + 2.8).toFixed(1)}" r="0.8"/>
        <circle cx="${(cx + 16).toFixed(1)}" cy="${y.toFixed(1)}" r="0.9"/>
        <circle cx="${(cx + 12.5).toFixed(1)}" cy="${(y + 1.8).toFixed(1)}" r="0.85"/>
        <circle cx="${(cx + 17.5).toFixed(1)}" cy="${(y + 2.8).toFixed(1)}" r="0.8"/>
      </g>
    `;
  }),
  makeCheekPart('subtleMustache', { en: 'Fine Mustache', zh: '雅痞八字胡' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const my = rig.headCenterY + 17.0;
    return `
      <g data-part="face-mustache">
        <path d="M ${(cx - 8.4).toFixed(1)} ${(my + 1.4).toFixed(1)}
          C ${(cx - 5.2).toFixed(1)} ${(my - 1.2).toFixed(1)}, ${(cx - 1.8).toFixed(1)} ${(my - 1.0).toFixed(1)}, ${cx.toFixed(1)} ${(my + 0.3).toFixed(1)}
          C ${(cx + 1.8).toFixed(1)} ${(my - 1.0).toFixed(1)}, ${(cx + 5.2).toFixed(1)} ${(my - 1.2).toFixed(1)}, ${(cx + 8.4).toFixed(1)} ${(my + 1.4).toFixed(1)}
          C ${(cx + 5.0).toFixed(1)} ${(my + 1.2).toFixed(1)}, ${(cx + 2.2).toFixed(1)} ${(my + 1.1).toFixed(1)}, ${cx.toFixed(1)} ${(my + 1.8).toFixed(1)}
          C ${(cx - 2.2).toFixed(1)} ${(my + 1.1).toFixed(1)}, ${(cx - 5.0).toFixed(1)} ${(my + 1.2).toFixed(1)}, ${(cx - 8.4).toFixed(1)} ${(my + 1.4).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="0.75" stroke-linejoin="round"/>
      </g>
    `;
  }),
  makeCheekPart('neatGoatee', { en: 'Neat Chin Beard', zh: '利落下巴胡' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const cy = rig.headCenterY;
    return `
      <g data-part="face-goatee">
        <path d="M ${(cx - 10.6).toFixed(1)} ${(cy + 26.8).toFixed(1)}
          Q ${cx.toFixed(1)} ${(cy + 29.8).toFixed(1)} ${(cx + 10.6).toFixed(1)} ${(cy + 26.8).toFixed(1)}
          C ${(cx + 9.2).toFixed(1)} ${(cy + 33.4).toFixed(1)}, ${(cx + 4.8).toFixed(1)} ${(cy + 36.8).toFixed(1)}, ${cx.toFixed(1)} ${(cy + 37.2).toFixed(1)}
          C ${(cx - 4.8).toFixed(1)} ${(cy + 36.8).toFixed(1)}, ${(cx - 9.2).toFixed(1)} ${(cy + 33.4).toFixed(1)}, ${(cx - 10.6).toFixed(1)} ${(cy + 26.8).toFixed(1)} Z"
          fill="${palette.hair.base}" stroke="${palette.ink}" stroke-width="0.9" stroke-linejoin="round"/>
      </g>
    `;
  }),
  makeCheekPart('fullTrimBeard', { en: 'Trimmed Full Beard', zh: '复古络腮短须' }, ({ rig, palette }) => {
    const cx = rig.cx;
    const cy = rig.headCenterY;
    // 采用 evenodd 镂空口部曲线：贴合下颌骨骼轮廓并完整让出嘴唇区域，彻底消除「黑色厚块贴下巴」感
    const outerJawPath = `M ${(cx - 24.4).toFixed(1)} ${(cy + 8.5).toFixed(1)}
      C ${(cx - 22.8).toFixed(1)} ${(cy + 25.2).toFixed(1)}, ${(cx - 12.2).toFixed(1)} ${(cy + 36.6).toFixed(1)}, ${cx.toFixed(1)} ${(cy + 37.6).toFixed(1)}
      C ${(cx + 12.2).toFixed(1)} ${(cy + 36.6).toFixed(1)}, ${(cx + 22.8).toFixed(1)} ${(cy + 25.2).toFixed(1)}, ${(cx + 24.4).toFixed(1)} ${(cy + 8.5).toFixed(1)}
      C ${(cx + 22.4).toFixed(1)} ${(cy + 14.2).toFixed(1)}, ${(cx + 18.8).toFixed(1)} ${(cy + 19.6).toFixed(1)}, ${(cx + 12.6).toFixed(1)} ${(cy + 20.4).toFixed(1)}
      C ${(cx + 9.4).toFixed(1)} ${(cy + 16.6).toFixed(1)}, ${(cx + 4.4).toFixed(1)} ${(cy + 15.8).toFixed(1)}, ${cx.toFixed(1)} ${(cy + 16.8).toFixed(1)}
      C ${(cx - 4.4).toFixed(1)} ${(cy + 15.8).toFixed(1)}, ${(cx - 9.4).toFixed(1)} ${(cy + 16.6).toFixed(1)}, ${(cx - 12.6).toFixed(1)} ${(cy + 20.4).toFixed(1)}
      C ${(cx - 18.8).toFixed(1)} ${(cy + 19.6).toFixed(1)}, ${(cx - 22.4).toFixed(1)} ${(cy + 14.2).toFixed(1)}, ${(cx - 24.4).toFixed(1)} ${(cy + 8.5).toFixed(1)} Z`;
    const mouthCutoutPath = `M ${(cx - 8.2).toFixed(1)} ${(cy + 21.8).toFixed(1)}
      C ${(cx - 5.4).toFixed(1)} ${(cy + 18.4).toFixed(1)}, ${(cx + 5.4).toFixed(1)} ${(cy + 18.4).toFixed(1)}, ${(cx + 8.2).toFixed(1)} ${(cy + 21.8).toFixed(1)}
      C ${(cx + 5.8).toFixed(1)} ${(cy + 26.2).toFixed(1)}, ${(cx - 5.8).toFixed(1)} ${(cy + 26.2).toFixed(1)}, ${(cx - 8.2).toFixed(1)} ${(cy + 21.8).toFixed(1)} Z`;
    return `
      <g data-part="face-full-beard">
        <path d="${outerJawPath} ${mouthCutoutPath}" fill="${palette.hair.base}" fill-rule="evenodd" stroke="${palette.ink}" stroke-width="0.95" stroke-linejoin="round"/>
        <path d="M ${(cx - 16.5).toFixed(1)} ${(cy + 23.5).toFixed(1)} Q ${(cx - 12).toFixed(1)} ${(cy + 30.5).toFixed(1)} ${(cx - 6).toFixed(1)} ${(cy + 33.5).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="0.85" stroke-linecap="round" opacity="0.32"/>
        <path d="M ${(cx + 16.5).toFixed(1)} ${(cy + 23.5).toFixed(1)} Q ${(cx + 12).toFixed(1)} ${(cy + 30.5).toFixed(1)} ${(cx + 6).toFixed(1)} ${(cy + 33.5).toFixed(1)}" fill="none" stroke="${palette.hair.light}" stroke-width="0.85" stroke-linecap="round" opacity="0.32"/>
      </g>
    `;
  }),
];
