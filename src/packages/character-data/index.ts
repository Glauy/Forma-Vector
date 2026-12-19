/**
 * `@character-studio/data`（纯静态风格、地域、色板与角色原型数据包）
 *
 * 架构边界声明：
 * - 本目录仅包含可序列化的纯数据配置、预设与结构化分类元数据；
 * - 严禁在本目录中引入 React、DOM API 或任何 SVG 生成/渲染函数；
 * - 依赖流向严格单向：character-creator (UI) -> character-engine (Engine) -> character-data (Data)。
 */

export * from './types';
export * from './styles/categories';
export * from './styles/definitions';
export * from './regions/registry';
export * from './presets/starterCast';
export * from './palettes/colorLibrary';
