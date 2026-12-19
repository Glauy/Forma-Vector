import {
  localizeComponentName,
  localizePaletteName,
  localizePresetMeta,
} from '../../lib/i18n/catalog';
import {
  ACCESSORY_LABELS,
  BODY_BUILD_LABELS,
  BROW_LABELS,
  CHEEK_LABELS,
  CLOTHING_LABELS,
  EYE_LABELS,
  FACE_LABELS,
  HAIR_LABELS,
  MOUTH_LABELS,
  NOSE_LABELS,
  POSE_LABELS,
  SHOE_LABELS,
  labelOf,
} from '../../lib/character-svg/labels';
import { getStylePack } from '../../data/portrait/styles';
import { resolveBodyMetrics } from '../../data/portrait/bodyMetrics';
import { getTranslationBundle } from '../../lib/i18n';
import type { Locale } from '../../types/i18n';
import type { PortraitDnaRecord } from '../../types/portrait';
import { resolvePortraitRender } from './engines/resolvePortraitRender';
import { PORTRAIT_REGISTRY, resolvePaletteForRenderMode } from './portraitRegistry';

export interface StructuredConstraintBrief {
  characterName: string;
  archetype: string;
  styleDirection: string;
  lockedInvariants: string[];
  adaptableVariables: string[];
  colorTokens: Array<{ key: string; role: string; hex: string }>;
  generationPrompt: string;
  negativeConstraints: string[];
  dnaJson: string;
}

function rawComponentName(id: string): string {
  return PORTRAIT_REGISTRY.get(id)?.name ?? id;
}

function localizedComponentName(id: string, locale: Locale): string {
  return localizeComponentName(id, rawComponentName(id), locale);
}

export function buildConstraintBrief(
  record: PortraitDnaRecord,
  locale: Locale = 'en'
): StructuredConstraintBrief {
  const { selections, palette, parameters, locks } = record;
  const stylePack = getStylePack(record.lineage ?? 'studio-oriental');
  const renderMode = parameters.renderMode ?? 'archival-color';
  const resolvedPalette = resolvePaletteForRenderMode(palette, renderMode);
  const bundle = getTranslationBundle(locale);
  const tokenLabels = bundle.dossier.colorTokenRoles;
  const { archetype } = localizePresetMeta(
    record.id,
    record.archetype,
    record.editorialNote,
    locale,
    record.personaKey
  );

  // Studio Ink Character-SVG Engine Branch ('studio-oriental' | 'studio-modern')
  if (stylePack.engine === 'character-svg') {
    const renderResult = resolvePortraitRender(record);
    if (renderResult.engine === 'character-svg') {
      const t = renderResult.output.resolvedTraits;
      const enLocked: string[] = [];
      const enAdaptable: string[] = [];
      const uiLocked: string[] = [];
      const uiAdaptable: string[] = [];

      const pushTrait = (locked: boolean, enText: string, zhText: string) => {
        if (locked) {
          enLocked.push(enText);
          uiLocked.push(locale === 'zh' ? zhText : enText);
        } else {
          enAdaptable.push(enText);
          uiAdaptable.push(locale === 'zh' ? zhText : enText);
        }
      };

      pushTrait(
        locks.lockHeadAndFace,
        `Facial structure: ${FACE_LABELS[t.face].en}, ${EYE_LABELS[t.eyes].en}, ${BROW_LABELS[t.brows].en}, ${NOSE_LABELS[t.nose].en}, ${MOUTH_LABELS[t.mouth].en}${t.cheek !== 'none' ? `, ${CHEEK_LABELS[t.cheek].en}` : ''}`,
        `面部结构：${labelOf(FACE_LABELS, t.face, 'zh')}、${labelOf(EYE_LABELS, t.eyes, 'zh')}、${labelOf(BROW_LABELS, t.brows, 'zh')}、${labelOf(NOSE_LABELS, t.nose, 'zh')}、${labelOf(MOUTH_LABELS, t.mouth, 'zh')}${t.cheek !== 'none' ? `、${labelOf(CHEEK_LABELS, t.cheek, 'zh')}` : ''}`
      );

      pushTrait(
        locks.lockHairSilhouette,
        `Hair silhouette: ${HAIR_LABELS[t.hair].en} (#${t.hairColor.toUpperCase()})`,
        `发型轮廓：${labelOf(HAIR_LABELS, t.hair, 'zh')}（#${t.hairColor.toUpperCase()}）`
      );

      if (t.accessories !== 'none') {
        pushTrait(
          locks.lockSignatureAccessory,
          `Signature accessory: ${ACCESSORY_LABELS[t.accessories].en}`,
          `标志性配饰与器物：${labelOf(ACCESSORY_LABELS, t.accessories, 'zh')}`
        );
      }

      pushTrait(
        locks.lockWardrobe,
        `Wardrobe (${BODY_BUILD_LABELS[t.bodyType].en} build): ${CLOTHING_LABELS[t.clothing].en} + ${SHOE_LABELS[t.shoes].en}`,
        `服饰形制（${labelOf(BODY_BUILD_LABELS, t.bodyType, 'zh')}）：${labelOf(CLOTHING_LABELS, t.clothing, 'zh')} + ${labelOf(SHOE_LABELS, t.shoes, 'zh')}`
      );

      pushTrait(
        locks.lockPoseAndProp,
        `Posture & framing: ${POSE_LABELS[t.pose].en} (${parameters.framing}, head tilt ${parameters.headTilt}deg)`,
        `姿态与景别：${labelOf(POSE_LABELS, t.pose, 'zh')}（${bundle.atelier.framing[parameters.framing]}，头倾 ${parameters.headTilt}°）`
      );

      pushTrait(
        locks.lockPalette,
        `Colorway: skin #${t.skinColor}, hair #${t.hairColor}, garment #${t.clothingColor}, accent #${t.accessoryColor}`,
        `色彩参数：肤色 #${t.skinColor}、发色 #${t.hairColor}、服饰 #${t.clothingColor}、配饰 #${t.accessoryColor}`
      );

      const styleDirection = `${stylePack.name.en} clean rounded-ink vector character illustration (${renderMode}), crisp flat color fills, consistent skeletal proportions, zero painterly blur.`;
      const generationPrompt = [
        `Editorial vector character illustration of ${record.name}, ${record.archetype}, in ${stylePack.name.en} style.`,
        styleDirection,
        ...enLocked.map((item) => `Preserve strictly: ${item}.`),
        enAdaptable.length > 0
          ? `Allow contextual variation for: ${enAdaptable.join('; ')}.`
          : 'Maintain complete visual sheet fidelity across all traits.',
      ].join(' ');

      const dnaSnapshot = {
        schemaVersion: 'portrait-dna/2.2',
        engine: 'character-svg',
        styleId: stylePack.id,
        id: record.id,
        seed: record.seed ?? record.id,
        name: record.name,
        archetype: record.archetype,
        framing: parameters.framing,
        renderMode,
        overrides: record.characterSvgOverrides ?? {},
        resolvedTraits: t,
        lockedInvariants: enLocked,
        adaptableVariables: enAdaptable,
        locks,
      };

      return {
        characterName: record.name,
        archetype,
        styleDirection,
        lockedInvariants: uiLocked,
        adaptableVariables: uiAdaptable,
        colorTokens: [
          { key: 'ink', role: tokenLabels.ink, hex: `#${t.inkColor.toUpperCase()}` },
          { key: 'skin', role: tokenLabels.skin, hex: `#${t.skinColor.toUpperCase()}` },
          { key: 'hair', role: tokenLabels.hair, hex: `#${t.hairColor.toUpperCase()}` },
          { key: 'garmentPrimary', role: tokenLabels.garmentPrimary, hex: `#${t.clothingColor.toUpperCase()}` },
          { key: 'shoe', role: tokenLabels.garmentSecondary, hex: `#${t.shoeColor.toUpperCase()}` },
          { key: 'accent', role: tokenLabels.accent, hex: `#${t.accessoryColor.toUpperCase()}` },
        ],
        generationPrompt,
        negativeConstraints: bundle.dossier.negativeItems,
        dnaJson: JSON.stringify(dnaSnapshot, null, 2),
      };
    }
  }

  // Isolated External Plugin Style Branch (Lorelei / Open Peeps)
  if (stylePack.engine === 'dicebear') {
    const renderResult = resolvePortraitRender(record);
    const resolvedTraits =
      renderResult.engine === 'dicebear' ? renderResult.output.resolvedTraits : {};

    const faceKeys = [
      'eyes',
      'eyebrows',
      'brows',
      'nose',
      'mouth',
      'lips',
      'cheek',
      'ears',
      'face',
      'freckles',
      'beard',
      'facialHair',
      'skinColor',
      'baseColor',
    ];
    const hairKeys = ['hair', 'head', 'hairColor', 'headContrastColor', 'hairAccessories'];
    const accKeys = ['glasses', 'earrings', 'accessories', 'gesture', 'mask'];
    const wardrobeKeys = ['clothing', 'clothingColor', 'body', 'bodyIcon', 'shirt', 'shirtColor'];

    const formatTraitList = (keys: string[]) =>
      keys
        .filter((k) => resolvedTraits[k])
        .map((k) => `${k}: ${resolvedTraits[k]}`)
        .join(', ');

    const enLocked: string[] = [];
    const enAdaptable: string[] = [];
    const uiLocked: string[] = [];
    const uiAdaptable: string[] = [];

    const faceSummary = formatTraitList(faceKeys);
    if (faceSummary) {
      const enText = `Facial identity (${stylePack.name.en} seed "${record.seed || record.id}"): ${faceSummary}`;
      const uiText =
        locale === 'zh'
          ? `面部特征（${stylePack.name.zh} · Seed "${record.seed || record.id}"）：${faceSummary}`
          : enText;
      if (locks.lockHeadAndFace) {
        enLocked.push(enText);
        uiLocked.push(uiText);
      } else {
        enAdaptable.push(enText);
        uiAdaptable.push(uiText);
      }
    }

    const hairSummary = formatTraitList(hairKeys);
    if (hairSummary) {
      const enText = `Hair & silhouette traits: ${hairSummary}`;
      const uiText = locale === 'zh' ? `发型与轮廓参数：${hairSummary}` : enText;
      if (locks.lockHairSilhouette) {
        enLocked.push(enText);
        uiLocked.push(uiText);
      } else {
        enAdaptable.push(enText);
        uiAdaptable.push(uiText);
      }
    }

    const accSummary = formatTraitList(accKeys);
    if (accSummary) {
      const enText = `Accessories: ${accSummary}`;
      const uiText = locale === 'zh' ? `配饰与眼镜：${accSummary}` : enText;
      if (locks.lockSignatureAccessory) {
        enLocked.push(enText);
        uiLocked.push(uiText);
      } else {
        enAdaptable.push(enText);
        uiAdaptable.push(uiText);
      }
    }

    const wardrobeSummary = formatTraitList(wardrobeKeys);
    if (wardrobeSummary) {
      const enText = `Wardrobe tone: ${wardrobeSummary}`;
      const uiText = locale === 'zh' ? `服饰色系：${wardrobeSummary}` : enText;
      if (locks.lockWardrobe) {
        enLocked.push(enText);
        uiLocked.push(uiText);
      } else {
        enAdaptable.push(enText);
        uiAdaptable.push(uiText);
      }
    }

    const styleDirection = `${stylePack.name.en} hand-inked editorial bust illustration (${stylePack.licenseNote.en}), render mode: ${renderMode}, clean vector contours, consistent character proportions.`;

    const generationPrompt = [
      `Editorial character bust illustration of ${record.name}, ${record.archetype}, in ${stylePack.name.en} vector style.`,
      styleDirection,
      ...enLocked.map((item) => `Preserve strictly: ${item}.`),
      enAdaptable.length > 0
        ? `Allow contextual variation for: ${enAdaptable.join('; ')}.`
        : 'Maintain complete visual sheet fidelity across all traits.',
    ].join(' ');

    const dnaSnapshot = {
      schemaVersion: 'portrait-dna/2.2',
      engine: 'dicebear',
      styleId: stylePack.id,
      licenseNote: stylePack.licenseNote.en,
      id: record.id,
      seed: record.seed ?? record.id,
      name: record.name,
      archetype: record.archetype,
      renderMode,
      headTilt: parameters.headTilt,
      paperStock: parameters.paperStock,
      externalTraits: record.externalTraits ?? {},
      resolvedTraits,
      lockedInvariants: enLocked,
      adaptableVariables: enAdaptable,
      locks,
    };

    const skinRaw = resolvedTraits.skinColor ?? resolvedTraits.baseColor;
    const skinHex = skinRaw ? `#${skinRaw.replace(/^#/, '')}` : resolvedPalette.skinBase;
    const hairRaw = resolvedTraits.hairColor ?? resolvedTraits.headContrastColor;
    const hairHex = hairRaw ? `#${hairRaw.replace(/^#/, '')}` : resolvedPalette.hairBase;
    const clothingRaw = resolvedTraits.clothingColor ?? resolvedTraits.shirtColor;
    const clothingHex = clothingRaw
      ? `#${clothingRaw.replace(/^#/, '')}`
      : resolvedPalette.garmentPrimary;

    return {
      characterName: record.name,
      archetype,
      styleDirection,
      lockedInvariants: uiLocked,
      adaptableVariables: uiAdaptable,
      colorTokens: [
        { key: 'ink', role: tokenLabels.ink, hex: resolvedPalette.inkColor },
        { key: 'skin', role: tokenLabels.skin, hex: skinHex },
        { key: 'hair', role: tokenLabels.hair, hex: hairHex },
        { key: 'garmentPrimary', role: tokenLabels.garmentPrimary, hex: clothingHex },
        { key: 'backdrop', role: tokenLabels.garmentSecondary, hex: resolvedPalette.backdropTint },
        { key: 'accent', role: tokenLabels.accent, hex: resolvedPalette.accentColor },
      ],
      generationPrompt,
      negativeConstraints: bundle.dossier.negativeItems,
      dnaJson: JSON.stringify(dnaSnapshot, null, 2),
    };
  }

  // Native VectorCore Engine Branch ('modern' | 'neo-chinese')
  const bodyBuild = resolveBodyMetrics(parameters.bodyBuild);
  const enLocked: string[] = [];
  const enAdaptable: string[] = [];

  const enFace = `Facial structure: ${rawComponentName(selections.headShapeId)}, ${rawComponentName(selections.eyesId)} eyes, ${rawComponentName(selections.browsId)} brows, ${rawComponentName(selections.noseId)} nose, ${rawComponentName(selections.mouthId)} expression${
    selections.blushId !== 'blush-none' ? `, ${rawComponentName(selections.blushId)}` : ''
  }`;
  if (locks.lockHeadAndFace) enLocked.push(enFace);
  else enAdaptable.push(enFace);

  const enHair = `Hair architecture: ${rawComponentName(selections.hairBackId)} back volume + ${rawComponentName(selections.hairFrontId)} front framing`;
  if (locks.lockHairSilhouette) enLocked.push(enHair);
  else enAdaptable.push(enHair);

  const enAccList = [
    selections.eyewearId !== 'eyewear-none' ? rawComponentName(selections.eyewearId) : null,
    selections.headwearId !== 'headwear-none' ? rawComponentName(selections.headwearId) : null,
    selections.earJewelryId !== 'ear-none' ? rawComponentName(selections.earJewelryId) : null,
    selections.neckwearId && selections.neckwearId !== 'neckwear-none'
      ? rawComponentName(selections.neckwearId)
      : null,
  ].filter(Boolean);
  if (enAccList.length > 0) {
    const enAcc = `Signature accessories: ${enAccList.join(', ')}`;
    if (locks.lockSignatureAccessory) enLocked.push(enAcc);
    else enAdaptable.push(enAcc);
  }

  const enWardrobe = `Wardrobe silhouette (${bodyBuild.label.en} build): ${rawComponentName(selections.garmentId)}${
    selections.footwearId ? ` + ${rawComponentName(selections.footwearId)}` : ''
  }`;
  if (locks.lockWardrobe) enLocked.push(enWardrobe);
  else enAdaptable.push(enWardrobe);

  const enPose = `Posture & prop: ${rawComponentName(selections.poseId)}${
    selections.handPropId !== 'prop-none' ? ` holding ${rawComponentName(selections.handPropId)}` : ''
  }`;
  if (locks.lockPoseAndProp) enLocked.push(enPose);
  else enAdaptable.push(enPose);

  const enPalette = `Color system (${resolvedPalette.name}, ${renderMode}): skin ${resolvedPalette.skinBase}, hair ${resolvedPalette.hairBase}, primary fabric ${resolvedPalette.garmentPrimary}, accent ${resolvedPalette.accentColor}`;
  if (locks.lockPalette) enLocked.push(enPalette);
  else enAdaptable.push(enPalette);

  const renderModeDescriptor =
    renderMode === 'clay-mono'
      ? 'monochromatic museum limestone clay relief aesthetic with warm neutral tonal planes'
      : renderMode === 'line-sketch'
        ? 'pure black-on-white architectural ink linework draft with zero color fills'
        : 'flat archival color fields with crisp stepped cel shading';

  const styleDirection = `Ligne Claire editorial vector illustration, uniform ink contour (${parameters.inkWeight.toFixed(1)}pt ${resolvedPalette.inkColor}), ${renderModeDescriptor}, zero painterly gradients or airbrush blur.`;

  const generationPrompt = [
    `Editorial Ligne Claire character illustration of ${record.name}, ${record.archetype}.`,
    styleDirection,
    ...enLocked.map((item) => `Preserve strictly: ${item}.`),
    enAdaptable.length > 0
      ? `Allow contextual variation for: ${enAdaptable.join('; ')}.`
      : 'Maintain complete visual sheet fidelity across all traits.',
  ].join(' ');

  // Display-localized summaries for the UI
  const uiLocked: string[] = [];
  const uiAdaptable: string[] = [];

  if (locale === 'en') {
    uiLocked.push(...enLocked);
    uiAdaptable.push(...enAdaptable);
  } else {
    const zhFace = `面部结构：${localizedComponentName(selections.headShapeId, 'zh')}、${localizedComponentName(selections.eyesId, 'zh')}、${localizedComponentName(selections.browsId, 'zh')}、${localizedComponentName(selections.noseId, 'zh')}、${localizedComponentName(selections.mouthId, 'zh')}${
      selections.blushId !== 'blush-none' ? `、${localizedComponentName(selections.blushId, 'zh')}` : ''
    }`;
    if (locks.lockHeadAndFace) uiLocked.push(zhFace);
    else uiAdaptable.push(zhFace);

    const zhHair = `发型架构：后发「${localizedComponentName(selections.hairBackId, 'zh')}」+ 前额「${localizedComponentName(selections.hairFrontId, 'zh')}」`;
    if (locks.lockHairSilhouette) uiLocked.push(zhHair);
    else uiAdaptable.push(zhHair);

    const zhAccList = [
      selections.eyewearId !== 'eyewear-none' ? localizedComponentName(selections.eyewearId, 'zh') : null,
      selections.headwearId !== 'headwear-none' ? localizedComponentName(selections.headwearId, 'zh') : null,
      selections.earJewelryId !== 'ear-none' ? localizedComponentName(selections.earJewelryId, 'zh') : null,
      selections.neckwearId && selections.neckwearId !== 'neckwear-none'
        ? localizedComponentName(selections.neckwearId, 'zh')
        : null,
    ].filter(Boolean);
    if (zhAccList.length > 0) {
      const zhAcc = `标志性配饰：${zhAccList.join('、')}`;
      if (locks.lockSignatureAccessory) uiLocked.push(zhAcc);
      else uiAdaptable.push(zhAcc);
    }

    const zhWardrobe = `服饰廓形（${bodyBuild.label.zh}体态）：${localizedComponentName(selections.garmentId, 'zh')}${
      selections.footwearId ? ` + ${localizedComponentName(selections.footwearId, 'zh')}` : ''
    }`;
    if (locks.lockWardrobe) uiLocked.push(zhWardrobe);
    else uiAdaptable.push(zhWardrobe);

    const zhPose = `姿态与道具：${localizedComponentName(selections.poseId, 'zh')}${
      selections.handPropId !== 'prop-none'
        ? ` · 手持「${localizedComponentName(selections.handPropId, 'zh')}」`
        : ''
    }`;
    if (locks.lockPoseAndProp) uiLocked.push(zhPose);
    else uiAdaptable.push(zhPose);

    const zhPalette = `色彩系统（${localizePaletteName(palette.id, palette.name, 'zh')} · ${bundle.atelier.renderMode[renderMode]}）：肤色 ${resolvedPalette.skinBase}、发色 ${resolvedPalette.hairBase}、主服饰 ${resolvedPalette.garmentPrimary}、点缀 ${resolvedPalette.accentColor}`;
    if (locks.lockPalette) uiLocked.push(zhPalette);
    else uiAdaptable.push(zhPalette);
  }

  const dnaSnapshot = {
    schemaVersion: 'portrait-dna/2.2',
    engine: 'vector-core',
    styleId: stylePack.id,
    id: record.id,
    seed: record.seed ?? record.id,
    lineage: stylePack.id,
    name: record.name,
    archetype: record.archetype,
    styleProfile: `ligne-claire-editorial/${renderMode}`,
    lockedInvariants: enLocked,
    adaptableVariables: enAdaptable,
    selections,
    palette: resolvedPalette,
    parameters: { ...parameters, bodyBuild: bodyBuild.id, renderMode },
    locks,
  };

  return {
    characterName: record.name,
    archetype,
    styleDirection,
    lockedInvariants: uiLocked,
    adaptableVariables: uiAdaptable,
    colorTokens: [
      { key: 'ink', role: tokenLabels.ink, hex: resolvedPalette.inkColor },
      { key: 'skin', role: tokenLabels.skin, hex: resolvedPalette.skinBase },
      { key: 'hair', role: tokenLabels.hair, hex: resolvedPalette.hairBase },
      { key: 'garmentPrimary', role: tokenLabels.garmentPrimary, hex: resolvedPalette.garmentPrimary },
      { key: 'garmentSecondary', role: tokenLabels.garmentSecondary, hex: resolvedPalette.garmentSecondary },
      { key: 'accent', role: tokenLabels.accent, hex: resolvedPalette.accentColor },
    ],
    generationPrompt,
    negativeConstraints: bundle.dossier.negativeItems,
    dnaJson: JSON.stringify(dnaSnapshot, null, 2),
  };
}
