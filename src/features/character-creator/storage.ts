import {
  CHINA_REGIONS,
  DEFAULT_REGION_GROUP,
  DEFAULT_REGION_ID,
  DEFAULT_STYLE_ID,
  REGION_GROUP_MAP,
  REGION_MAP,
  STARTER_CAST,
  STYLE_MAP,
  getFlagshipCharacterForEngine,
  resolveRegionGroupForSubRegion,
} from '../../packages/character-data';
import {
  ART_ENGINE_LIST,
  getArtEngineDescriptor,
  getEngineCapabilityContract,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  isStyleSupportedForEngine,
  resolveArtEngineId,
  resolveSafePoseForEngine,
  sanitizePoseDescriptor,
} from '../../packages/character-engine';
import type { ArtEngineId, FigureCharacter, RegionGroupId, RegionId, StyleId } from './types';

const CAST_STORAGE_KEY = 'character-creator:cast:v2';
const LEGACY_CAST_STORAGE_KEY = 'figure-creator:cast:v2';
const ACTIVE_ID_STORAGE_KEY = 'character-creator:active-id:v2';
const LEGACY_ACTIVE_ID_STORAGE_KEY = 'figure-creator:active-id:v2';
const ACTIVE_REGION_STORAGE_KEY = 'character-creator:active-region:v1';

const STARTER_STYLE_BY_ID = new Map(STARTER_CAST.map((c) => [c.id, c.styleId]));

function normalizeRegionId(candidate?: string | null): RegionId {
  if (candidate && candidate in REGION_MAP) {
    return candidate as RegionId;
  }
  return DEFAULT_REGION_ID;
}

function normalizeRegionGroup(
  groupCandidate?: string | null,
  subRegion?: RegionId
): RegionGroupId {
  if (subRegion) {
    return resolveRegionGroupForSubRegion(subRegion);
  }
  if (groupCandidate && groupCandidate in REGION_GROUP_MAP) {
    return groupCandidate as RegionGroupId;
  }
  return DEFAULT_REGION_GROUP;
}

function normalizeStyleId(
  candidate?: string | null,
  charId?: string,
  engineId?: ArtEngineId
): StyleId {
  let resolved: StyleId = DEFAULT_STYLE_ID;
  if (candidate === 'all' || (candidate && candidate in STYLE_MAP)) {
    resolved = candidate as StyleId;
  } else if (charId && STARTER_STYLE_BY_ID.has(charId)) {
    resolved = STARTER_STYLE_BY_ID.get(charId)!;
  }
  if (engineId && !isStyleSupportedForEngine(engineId, resolved)) {
    return 'all';
  }
  return resolved;
}

export function loadCastFromStorage(): FigureCharacter[] {
  try {
    const raw =
      window.localStorage.getItem(CAST_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_CAST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.parts && parsed[0]?.colors) {
        const loaded: FigureCharacter[] = (
          parsed as Array<
            Partial<FigureCharacter> &
              Pick<
                FigureCharacter,
                'id' | 'name' | 'role' | 'updatedAt' | 'headScale' | 'headTilt' | 'parts' | 'colors'
              >
          >
        ).map((item) => {
          const regionId = normalizeRegionId(item.regionId);
          const artEngine = resolveArtEngineId(item.artEngine);
          if (
            artEngine === 'ligne-claire' &&
            item.id === 'lc-mustard-director' &&
            item.seed === 'lc-mustard-director-v2'
          ) {
            return getFlagshipCharacterForEngine('ligne-claire');
          }
          const safePose = resolveSafePoseForEngine(
            artEngine,
            item.parts.pose,
            item.parts.prop !== 'none'
          );
          const safeCheek =
            isFacialHairPart(item.parts.cheek) && !isFacialHairAllowedForParts(item.parts)
              ? 'none'
              : item.parts.cheek;
          const contract = getEngineCapabilityContract(artEngine);
          return {
            id: item.id,
            artEngine,
            ...(item.seed ? { seed: item.seed } : {}),
            regionGroup: normalizeRegionGroup(item.regionGroup, regionId),
            regionId,
            styleId: normalizeStyleId(item.styleId, item.id, artEngine),
            name: item.name,
            role: item.role,
            updatedAt: item.updatedAt,
            headScale: item.headScale,
            headTilt: item.headTilt,
            parts: { ...item.parts, pose: safePose, cheek: safeCheek },
            customPose:
              contract.supportsCustomPoseRig && item.customPose
                ? sanitizePoseDescriptor(item.customPose, safePose)
                : null,
            colors: { ...item.colors },
          };
        });

        const presentEngines = new Set(loaded.map((c) => resolveArtEngineId(c.artEngine)));
        for (const engine of ART_ENGINE_LIST) {
          if (!presentEngines.has(engine.id)) {
            loaded.push(getFlagshipCharacterForEngine(engine.id));
          }
        }
        return loaded;
      }
    }
  } catch {
    // Fallback to starter cast
  }
  return STARTER_CAST.map((c) => ({
    ...c,
    parts: { ...c.parts },
    colors: { ...c.colors },
  }));
}

export function saveCastToStorage(cast: FigureCharacter[]): void {
  try {
    window.localStorage.setItem(CAST_STORAGE_KEY, JSON.stringify(cast));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadActiveCastId(cast: FigureCharacter[]): string {
  try {
    const id =
      window.localStorage.getItem(ACTIVE_ID_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_ACTIVE_ID_STORAGE_KEY);
    if (id && cast.some((c) => c.id === id)) return id;
  } catch {
    // Fallback
  }
  return cast[0].id;
}

export function saveActiveCastId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_ID_STORAGE_KEY, id);
  } catch {
    // Ignore
  }
}

export function loadActiveRegionId(fallback?: RegionId): RegionId {
  try {
    const raw = window.localStorage.getItem(ACTIVE_REGION_STORAGE_KEY);
    if (raw && raw in REGION_MAP) {
      return raw as RegionId;
    }
  } catch {
    // Ignore
  }
  return fallback ?? DEFAULT_REGION_ID;
}

export function saveActiveRegionId(regionId: RegionId): void {
  try {
    window.localStorage.setItem(ACTIVE_REGION_STORAGE_KEY, regionId);
  } catch {
    // Ignore
  }
}

/**
 * 声明式角色 JSON 规范导出（schema v6，含画风底层驱动架构与自定义语义姿态参数）。
 */
export function exportCharacterSpecJson(character: FigureCharacter): string {
  const engineId = resolveArtEngineId(character.artEngine);
  const engineSpec = getArtEngineDescriptor(engineId);
  const fallbackRegion = CHINA_REGIONS[0].id;
  return JSON.stringify(
    {
      schema: 'character-engine/v6',
      baseModel: engineId,
      renderArchitecture: engineSpec.renderArchitecture,
      ...(character.seed ? { seed: character.seed } : {}),
      regionGroup: character.regionGroup,
      regionId: character.regionId || fallbackRegion,
      styleId: character.styleId,
      name: character.name,
      role: character.role,
      headScale: character.headScale,
      headTilt: character.headTilt,
      parts: character.parts,
      ...(character.customPose ? { customPose: character.customPose } : {}),
      colors: character.colors,
    },
    null,
    2
  );
}
