/**
 * UI 工作台公共类型统一导出入口：
 * 所有类型真源收敛于 `@character-studio/engine` 与 `@character-studio/data`，
 * 此文件仅做向下兼容重导出，避免跨包重复定义引发类型漂移。
 */
export * from '../../packages/character-engine/types';
export type { AnatomyGroupMeta } from '../../packages/character-engine';
export type { StudioLayoutMode } from './components/StudioTopBar';
