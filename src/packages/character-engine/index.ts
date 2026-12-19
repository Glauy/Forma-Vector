/**
 * `@character-studio/engine`（纯 TypeScript SVG 角色生成核心引擎）
 *
 * 架构边界声明：
 * - 零 React / JSX 依赖，可在浏览器或 Node.js（含 `server.ts` 姿态校验）独立运行；
 * - 内部划分为 `types`、`core`、`geometry`、`composition`、`registry` 与 6 套独立 `renderers`；
 * - 仅向下依赖 `../character-data` 纯静态配置数据，向上通过本入口向 UI 工作台提供标准能力。
 */

export * from './types';
export * from './core/camera';
export * from './core/capabilities';
export * from './core/colorizer';
export * from './core/compatibility';
export * from './core/generator';
export * from './core/layerManager';
export * from './core/poseDescriptor';
export * from './core/poseSolver';
export * from './core/rig';
export * from './core/stylePoseLibrary';
export * from './geometry/footGeometry';
export * from './geometry/garmentFusion';
export * from './geometry/handGeometry';
export * from './composition/composer';
export * from './composition/randomizer';
export * from './composition/styleApplicator';
export * from './registry/catalogRegistry';
export * from './registry/engineRegistry';
export { EMOTION_MACRO_MAP } from './renderers/editorial/headParts';
