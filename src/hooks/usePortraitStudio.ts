import { useCallback, useEffect, useState } from 'react';
import { CURATED_PORTRAIT_PRESETS } from '../data/portrait/presets';
import { getStylePack, type StyleQuickLook } from '../data/portrait/styles';
import {
  DEFAULT_ATELIER_PINS,
  generateCharacterInStyle,
  varyCharacterParameters,
} from '../features/portrait/portraitGenerator';
import type {
  AtelierPinConfig,
  CharacterSvgOverrides,
  ExternalTraitsMap,
  IdentityLockConfig,
  PortraitDnaRecord,
  PortraitPalette,
  PortraitParameters,
  PortraitSelections,
  PortraitStyleId,
} from '../types/portrait';

const STORAGE_KEY = 'portrait_dna_saved_editions_v2';

function normalizeRecord(record: PortraitDnaRecord): PortraitDnaRecord {
  return {
    ...record,
    seed: record.seed || record.id,
    lineage: record.lineage ?? 'modern',
    selections: {
      ...record.selections,
      footwearId: record.selections.footwearId || 'shoes-minimal-sneakers',
      neckwearId: record.selections.neckwearId || 'neckwear-none',
    },
    parameters: {
      ...record.parameters,
      renderMode: record.parameters.renderMode ?? 'archival-color',
      bodyBuild: record.parameters.bodyBuild ?? 'balanced',
    },
  };
}

export function usePortraitStudio() {
  const [savedWorks, setSavedWorks] = useState<PortraitDnaRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(normalizeRecord);
      }
    } catch {
      // ignore storage read errors
    }
    return [];
  });

  const [activePortrait, setActivePortrait] = useState<PortraitDnaRecord>(() => {
    const base = normalizeRecord(CURATED_PORTRAIT_PRESETS[0]);
    const pack = getStylePack('studio-oriental');
    const look = pack.quickLooks[0];
    const generated = generateCharacterInStyle(base, 'studio-oriental', look.seed);
    return {
      ...generated,
      characterSvgOverrides: look.characterSvgOverrides ? { ...look.characterSvgOverrides } : {},
      parameters: {
        ...generated.parameters,
        framing: look.framing,
        renderMode: look.renderMode,
      },
    };
  });

  // Opt-in Atelier working pins (starts completely unpinned, decoupled from Dossier AI locks)
  const [atelierPins, setAtelierPins] = useState<AtelierPinConfig>(DEFAULT_ATELIER_PINS);

  const [historyPast, setHistoryPast] = useState<PortraitDnaRecord[]>([]);
  const [historyFuture, setHistoryFuture] = useState<PortraitDnaRecord[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedWorks));
    } catch {
      // ignore storage write errors
    }
  }, [savedWorks]);

  const commitPortraitChange = useCallback(
    (updater: (prev: PortraitDnaRecord) => PortraitDnaRecord) => {
      setActivePortrait((prev) => {
        const next = {
          ...updater(prev),
          updatedAt: new Date().toISOString(),
        };
        setHistoryPast((past) => [...past.slice(-29), prev]);
        setHistoryFuture([]);
        return next;
      });
    },
    []
  );

  const updateSelections = useCallback(
    (patch: Partial<PortraitSelections>) => {
      commitPortraitChange((prev) => ({
        ...prev,
        selections: { ...prev.selections, ...patch },
      }));
    },
    [commitPortraitChange]
  );

  const updateParameters = useCallback(
    (patch: Partial<PortraitParameters>) => {
      commitPortraitChange((prev) => ({
        ...prev,
        parameters: { ...prev.parameters, ...patch },
      }));
    },
    [commitPortraitChange]
  );

  const updatePalette = useCallback(
    (palette: PortraitPalette) => {
      commitPortraitChange((prev) => ({
        ...prev,
        palette,
      }));
    },
    [commitPortraitChange]
  );

  const updateExternalTraits = useCallback(
    (patch: Record<string, ExternalTraitsMap[string] | undefined>) => {
      commitPortraitChange((prev) => {
        const next: ExternalTraitsMap = { ...(prev.externalTraits ?? {}) };
        for (const [key, val] of Object.entries(patch)) {
          if (val === undefined) {
            delete next[key];
          } else {
            next[key] = val;
          }
        }
        return {
          ...prev,
          externalTraits: next,
        };
      });
    },
    [commitPortraitChange]
  );

  const updateCharacterSvgOverrides = useCallback(
    (patch: Partial<CharacterSvgOverrides>) => {
      commitPortraitChange((prev) => {
        const next: CharacterSvgOverrides = { ...(prev.characterSvgOverrides ?? {}) };
        (Object.keys(patch) as Array<keyof CharacterSvgOverrides>).forEach((key) => {
          const val = patch[key];
          if (val === undefined) {
            delete next[key];
          } else {
            (next as Record<string, unknown>)[key] = val;
          }
        });
        return {
          ...prev,
          characterSvgOverrides: next,
        };
      });
    },
    [commitPortraitChange]
  );

  const resetCharacterSvgOverrides = useCallback(() => {
    commitPortraitChange((prev) => ({
      ...prev,
      characterSvgOverrides: {},
      externalTraits: prev.externalTraits ? {} : undefined,
      parameters: {
        ...prev.parameters,
        headTilt: 0,
      },
    }));
  }, [commitPortraitChange]);

  const applyQuickLook = useCallback(
    (styleId: PortraitStyleId, look: StyleQuickLook) => {
      setAtelierPins(DEFAULT_ATELIER_PINS);
      commitPortraitChange((prev) => {
        const generated = generateCharacterInStyle(prev, styleId, look.seed);
        return {
          ...generated,
          characterSvgOverrides: look.characterSvgOverrides
            ? { ...look.characterSvgOverrides }
            : generated.characterSvgOverrides,
          externalTraits: look.externalTraits
            ? { ...look.externalTraits }
            : generated.externalTraits,
          selections: look.selections
            ? { ...generated.selections, ...look.selections }
            : generated.selections,
          parameters: {
            ...generated.parameters,
            framing: look.framing,
            renderMode: look.renderMode,
          },
        };
      });
    },
    [commitPortraitChange]
  );

  const updateLocks = useCallback(
    (patch: Partial<IdentityLockConfig>) => {
      commitPortraitChange((prev) => ({
        ...prev,
        locks: { ...prev.locks, ...patch },
      }));
    },
    [commitPortraitChange]
  );

  const toggleAtelierPin = useCallback((key: keyof AtelierPinConfig) => {
    setAtelierPins((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const clearAtelierPins = useCallback(() => {
    setAtelierPins(DEFAULT_ATELIER_PINS);
  }, []);

  const updateMeta = useCallback(
    (patch: {
      name?: string;
      archetype?: string;
      editorialNote?: string;
      lineage?: PortraitStyleId;
    }) => {
      commitPortraitChange((prev) => ({
        ...prev,
        ...patch,
        personaKey:
          patch.name !== undefined || patch.archetype !== undefined ? undefined : prev.personaKey,
      }));
    },
    [commitPortraitChange]
  );

  const loadPortraitRecord = useCallback(
    (record: PortraitDnaRecord) => {
      setHistoryPast((past) => [...past.slice(-29), activePortrait]);
      setHistoryFuture([]);
      setAtelierPins(DEFAULT_ATELIER_PINS);
      setActivePortrait({ ...normalizeRecord(record), isCurated: false });
    },
    [activePortrait]
  );

  const undo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((future) => [activePortrait, ...future]);
      setActivePortrait(previous);
      return past.slice(0, -1);
    });
  }, [activePortrait]);

  const redo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((past) => [...past, activePortrait]);
      setActivePortrait(next);
      return future.slice(1);
    });
  }, [activePortrait]);

  /** Level 1: Switch active Style Pack and immediately compose a cohesive character in that Style */
  const switchStyle = useCallback(
    (styleId: PortraitStyleId) => {
      setAtelierPins(DEFAULT_ATELIER_PINS);
      commitPortraitChange((prev) => {
        if ((prev.lineage ?? 'modern') === styleId) return prev;
        return generateCharacterInStyle(prev, styleId);
      });
    },
    [commitPortraitChange]
  );

  /** Level 2: Generate or replay a deterministic Character (Seed) inside the active Style Pack */
  const rollCharacterInStyle = useCallback(
    (seed?: string) => {
      setAtelierPins(DEFAULT_ATELIER_PINS);
      commitPortraitChange((prev) =>
        generateCharacterInStyle(prev, prev.lineage ?? 'modern', seed)
      );
    },
    [commitPortraitChange]
  );

  /** Level 3: Fixed Person — Randomize mutable styling & appearance parameters (respecting opt-in pins) */
  const varyParameters = useCallback(() => {
    commitPortraitChange((prev) => varyCharacterParameters(prev, atelierPins));
  }, [commitPortraitChange, atelierPins]);

  const saveCurrentEdition = useCallback(
    (customName?: string) => {
      const now = new Date().toISOString();
      const edition: PortraitDnaRecord = {
        ...activePortrait,
        id: `edition-${Date.now()}`,
        seed: activePortrait.seed || activePortrait.id,
        name: customName?.trim() || activePortrait.name,
        isCurated: false,
        createdAt: now,
        updatedAt: now,
      };
      setSavedWorks((prev) => [edition, ...prev]);
      setActivePortrait(edition);
      return edition;
    },
    [activePortrait]
  );

  const deleteSavedEdition = useCallback((id: string) => {
    setSavedWorks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    activePortrait,
    savedWorks,
    atelierPins,
    canUndo: historyPast.length > 0,
    canRedo: historyFuture.length > 0,
    updateSelections,
    updateParameters,
    updatePalette,
    updateExternalTraits,
    updateCharacterSvgOverrides,
    resetCharacterSvgOverrides,
    applyQuickLook,
    updateLocks,
    toggleAtelierPin,
    clearAtelierPins,
    updateMeta,
    loadPortraitRecord,
    undo,
    redo,
    switchStyle,
    rollCharacterInStyle,
    varyParameters,
    saveCurrentEdition,
    deleteSavedEdition,
  };
}
