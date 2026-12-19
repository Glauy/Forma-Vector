import type {
  CharacterSvgRenderOutput,
  CharacterSvgStyleId,
} from '../../../lib/character-svg/adapter';
import type { DiceBearRenderOutput, DiceBearStyleId } from '../../../lib/dicebear/adapter';
import type { PortraitEngineKind } from '../../../types/portrait';
import type { AssembledVectorDocument } from '../../../types/vector-core';

export interface NativePortraitRenderResult {
  engine: 'vector-core';
  document: AssembledVectorDocument;
  fragmentCount: number;
  anchorCount: number;
  exportSvg: () => string;
}

export interface CharacterSvgPortraitRenderResult {
  engine: 'character-svg';
  styleId: CharacterSvgStyleId;
  output: CharacterSvgRenderOutput;
  backgroundColor: string;
  fragmentCount: number;
  anchorCount: number;
  exportSvg: () => string;
}

export interface ExternalPortraitRenderResult {
  engine: 'dicebear';
  styleId: DiceBearStyleId;
  output: DiceBearRenderOutput;
  backgroundColor: string;
  fragmentCount: number;
  anchorCount: number;
  exportSvg: () => string;
}

export type PortraitRenderResult =
  | NativePortraitRenderResult
  | CharacterSvgPortraitRenderResult
  | ExternalPortraitRenderResult;

export type { PortraitEngineKind };
