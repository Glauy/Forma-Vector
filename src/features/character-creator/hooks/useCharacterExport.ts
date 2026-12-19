import { useCallback, useState } from 'react';
import { composeFigure } from '../../../packages/character-engine';
import type { ArtEngineDescriptor, FigureCharacter } from '../types';
import { exportCharacterSpecJson } from '../storage';
import { exportSvgStringToPng, triggerFileDownload } from '../../../utils/svgExport';

interface UseCharacterExportOptions {
  activeCharacter: FigureCharacter;
  activeEngineMeta: ArtEngineDescriptor;
  transparentBg: boolean;
}

/**
 * 角色成品导出与剪贴板复制 Hook
 * - 统一封装纯净 SVG 合成（无辅助参考线/无悬停高亮）、3x 高清 PNG 栅格化与 JSON 规格导出。
 */
export function useCharacterExport({
  activeCharacter,
  activeEngineMeta,
  transparentBg,
}: UseCharacterExportOptions) {
  const [exportingPng, setExportingPng] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'none' | 'svg' | 'json'>('none');

  const buildCleanExportSvg = useCallback(() => {
    const out = composeFigure(activeCharacter, {
      backdropColor: transparentBg ? null : activeEngineMeta.defaultBackdrop,
      showGuides: false,
      gaze: { dx: 0, dy: 0 },
      clipPrefix: 'export',
      interactive: false,
      highlightedCategory: null,
    });
    return out.svg;
  }, [activeCharacter, activeEngineMeta.defaultBackdrop, transparentBg]);

  const handleExportSvg = useCallback(() => {
    const svg = buildCleanExportSvg();
    const slug = (activeCharacter.name || 'character').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerFileDownload(`${slug}.svg`, svg, 'image/svg+xml;charset=utf-8');
  }, [activeCharacter.name, buildCleanExportSvg]);

  const handleExportPng = useCallback(async () => {
    setExportingPng(true);
    try {
      const svg = buildCleanExportSvg();
      const slug = (activeCharacter.name || 'character').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await exportSvgStringToPng(svg, `${slug}.png`, 960, 2040);
    } finally {
      setExportingPng(false);
    }
  }, [activeCharacter.name, buildCleanExportSvg]);

  const handleCopyText = useCallback(
    async (mode: 'svg' | 'json') => {
      const content =
        mode === 'svg' ? buildCleanExportSvg() : exportCharacterSpecJson(activeCharacter);
      try {
        await navigator.clipboard.writeText(content);
        setCopiedMode(mode);
        window.setTimeout(() => setCopiedMode('none'), 1800);
      } catch {
        // Ignore clipboard failure
      }
    },
    [activeCharacter, buildCleanExportSvg]
  );

  return {
    exportingPng,
    copiedMode,
    handleExportSvg,
    handleExportPng,
    handleCopyText,
  };
}
