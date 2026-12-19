import {
  isCharacterSvgStyleId,
  renderCharacterSvgPortrait,
} from '../../../lib/character-svg/adapter';
import {
  isDiceBearStyleId,
  renderDiceBearPortrait,
} from '../../../lib/dicebear/adapter';
import { serializeAssembledDocumentToSvg } from '../../../utils/svgExport';
import type {
  PortraitDnaRecord,
  PortraitFraming,
  PortraitRenderMode,
} from '../../../types/portrait';
import {
  assemblePortraitDocument,
  getPaperBackgroundHex,
  resolvePaletteForRenderMode,
} from '../portraitRegistry';
import type { PortraitRenderResult } from './types';

export interface ResolvePortraitRenderOptions {
  showGuides?: boolean;
  overrideFraming?: PortraitFraming;
  overrideRenderMode?: PortraitRenderMode;
}

/**
 * Unified 3-Engine Render Facade.
 * Routes:
 * 1. 'character-svg' ('studio-modern' | 'studio-oriental') -> Studio Ink pure parametric character engine
 * 2. 'vector-core'   ('modern' | 'neo-chinese')            -> Native 19-slot Ligne Claire anchor assembler
 * 3. 'dicebear'      ('lorelei' | 'open-peeps')            -> Strictly isolated CC0 plugin adapter
 */
export function resolvePortraitRender(
  record: PortraitDnaRecord,
  options: ResolvePortraitRenderOptions = {}
): PortraitRenderResult {
  const styleId = record.lineage ?? 'studio-oriental';
  const framing = options.overrideFraming ?? record.parameters.framing;
  const renderMode: PortraitRenderMode =
    options.overrideRenderMode ?? record.parameters.renderMode ?? 'archival-color';

  if (isCharacterSvgStyleId(styleId)) {
    const resolvedPalette = resolvePaletteForRenderMode(record.palette, renderMode);
    const backgroundColor = getPaperBackgroundHex(
      record.parameters.paperStock,
      resolvedPalette.backdropTint
    );
    const output = renderCharacterSvgPortrait({
      styleId,
      seed: record.seed || record.id,
      framing,
      renderMode,
      headTilt: record.parameters.headTilt,
      showGuides: Boolean(options.showGuides),
      backgroundColor,
      overrides: record.characterSvgOverrides,
    });

    return {
      engine: 'character-svg',
      styleId,
      output,
      backgroundColor,
      fragmentCount: output.audit.pathCount || output.audit.elementCount,
      anchorCount: framing === 'full-body' || framing === 'three-quarter' ? 14 : 6,
      exportSvg: () => output.svg,
    };
  }

  if (isDiceBearStyleId(styleId)) {
    const resolvedPalette = resolvePaletteForRenderMode(record.palette, renderMode);
    const backgroundColor = getPaperBackgroundHex(
      record.parameters.paperStock,
      resolvedPalette.backdropTint
    );
    const output = renderDiceBearPortrait({
      styleId,
      seed: record.seed || record.id,
      traits: record.externalTraits,
      backgroundColor,
      headTilt: record.parameters.headTilt,
      renderMode,
    });

    return {
      engine: 'dicebear',
      styleId,
      output,
      backgroundColor,
      fragmentCount: output.audit.pathCount || output.audit.elementCount,
      anchorCount: 0,
      exportSvg: () => output.svg,
    };
  }

  const effectiveRecord =
    options.overrideFraming || options.overrideRenderMode
      ? {
          ...record,
          parameters: {
            ...record.parameters,
            framing,
            renderMode,
          },
        }
      : record;

  const document = assemblePortraitDocument(effectiveRecord);
  return {
    engine: 'vector-core',
    document,
    fragmentCount: document.layers.length,
    anchorCount: document.anchors.length,
    exportSvg: () => serializeAssembledDocumentToSvg(document),
  };
}
