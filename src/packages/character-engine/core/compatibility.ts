import type {
  BodyPoseId,
  CategoryId,
  CharacterPartsSelection,
  FigureCharacter,
} from '../types';
import { resolveArtEngineId } from '../registry/engineRegistry';
import {
  getEngineCapabilityContract,
  isFacialHairAllowedForParts,
  isFacialHairPart,
  isPoseSupportedForEngine,
  resolveSafePoseForEngine,
} from './capabilities';
import type { CompatibilityIssue, CompatibilityReport } from './types';

/** 右手被动作占用、无法自然握持手持道具的姿势集合 */
const RIGHT_HAND_OCCUPIED_POSES: ReadonlySet<BodyPoseId> = new Set([
  'crossedArms',
  'handOnHip',
  'hairTouchHip',
  'neckTouchThigh',
  'hairTouchKick',
]);

/** 会大面积遮挡袜筒的全长下装集合 */
const FULL_LENGTH_BOTTOMS: ReadonlySet<string> = new Set([
  'tailoredTrousers',
  'wideJeans',
  'cargoPants',
  'songKuWidePants',
  'lanternCuffPants',
  'pleatedTrouserSuspenders',
  'mingMamianLong',
]);

/**
 * 集中式组合兼容性检查器（Compatibility Engine）：
 * 按当前画风的底层驱动能力边界与 2.5D 遮挡规则，给出可一键修正的提示。
 */
export function evaluateCharacterCompatibility(
  character: FigureCharacter
): CompatibilityReport {
  const issues: CompatibilityIssue[] = [];
  const { parts } = character;
  const engineId = resolveArtEngineId(character.artEngine);
  const contract = getEngineCapabilityContract(engineId);

  // 规则 0：画风姿势能力边界校验（仅在允许自由骨骼实验室的画风下才豁免 customPose）
  if (!(contract.supportsCustomPoseRig && character.customPose) && !isPoseSupportedForEngine(engineId, parts.pose)) {
    const safePose = resolveSafePoseForEngine(engineId, parts.pose, parts.prop !== 'none');
    const poseCount = contract.supportedPoses.length;
    issues.push({
      id: 'pose-outside-engine-capability',
      severity: 'warning',
      category: 'pose',
      relatedCategory: 'silhouette',
      message: {
        zh: `当前画风仅由设计师锁定 ${poseCount} 个零穿模招牌站姿，已自动对齐至最匹配站姿。`,
        en: `This style is scoped to ${poseCount} curated signature poses for zero-clipping tailoring.`,
      },
      quickFixLabel: {
        zh: '对齐招牌站姿',
        en: 'Align Signature Pose',
      },
      quickFixPatch: {
        pose: safePose,
      },
    });
  }

  // 规则 1：手持物需要空闲右手（单手叉腰 / 抱臂均占用右手）
  if (parts.prop !== 'none' && RIGHT_HAND_OCCUPIED_POSES.has(parts.pose)) {
    issues.push({
      id: 'prop-pose-conflict',
      severity: 'warning',
      category: 'prop',
      relatedCategory: 'pose',
      message: {
        zh: '当前站姿已占用右手，切换持物站姿即可自然展示手持物。',
        en: 'Current pose occupies the right hand. Switch pose to display the prop.',
      },
      quickFixLabel: {
        zh: '切换持物站姿',
        en: 'Use Holding Pose',
      },
      quickFixPatch: {
        pose: 'presentProp',
      },
    });
  }

  // 规则 2：全长裤装/长裙会遮盖大部分袜筒
  if (parts.socks !== 'none' && FULL_LENGTH_BOTTOMS.has(parts.bottoms)) {
    issues.push({
      id: 'socks-occluded-by-bottoms',
      severity: 'info',
      category: 'socks',
      relatedCategory: 'bottoms',
      message: {
        zh: '当前长裤/长裙会遮盖大部分袜筒，换为九分裤、短裤或中裙可完整呈现。',
        en: 'Full-length bottoms cover most of the socks. Try cropped pants, shorts, or a skirt.',
      },
      quickFixLabel: {
        zh: '试穿九分裤',
        en: 'Try Cropped Pants',
      },
      quickFixPatch: {
        bottoms: 'croppedSlacks',
      },
    });
  }

  // 规则 3：角色形象一致性校验（女性体型、女性发型或裙装角色不应误配胡须）
  if (isFacialHairPart(parts.cheek) && !isFacialHairAllowedForParts(parts)) {
    issues.push({
      id: 'facial-hair-silhouette-mismatch',
      severity: 'warning',
      category: 'cheek',
      relatedCategory: 'silhouette',
      message: {
        zh: '当前角色的体型、发型或穿搭属于女性形象，佩戴胡须会产生明显违和感。',
        en: 'Facial hair conflicts with the current feminine silhouette, hair, or outfit.',
      },
      quickFixLabel: {
        zh: '移除胡须',
        en: 'Remove Facial Hair',
      },
      quickFixPatch: {
        cheek: 'none',
      },
    });
  }

  return {
    valid: issues.every((i) => i.severity !== 'warning'),
    issues,
  };
}

/**
 * Resolves clean compatibility overrides for thumbnail previews so every part tile
 * clearly displays the item being previewed (e.g. lifting hand for prop tiles, showing ankles for socks).
 */
export function applyPreviewCompatibility(
  parts: CharacterPartsSelection,
  previewCategory: CategoryId,
  partId: string
): CharacterPartsSelection {
  const next = { ...parts };

  if (
    previewCategory === 'prop' &&
    partId !== 'none' &&
    RIGHT_HAND_OCCUPIED_POSES.has(next.pose)
  ) {
    next.pose = 'presentProp';
  }

  if (
    previewCategory === 'socks' &&
    partId !== 'none' &&
    next.bottoms !== 'tailoredShorts' &&
    next.bottoms !== 'pencilSkirt'
  ) {
    next.bottoms = 'tailoredShorts';
  }

  return next;
}

/**
 * Checks whether a pose can hold a handheld prop naturally without hand conflict.
 */
export function isPoseCompatibleWithProp(pose: BodyPoseId): boolean {
  return !RIGHT_HAND_OCCUPIED_POSES.has(pose);
}
