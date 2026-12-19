import type { FigureCharacter } from '../../../types';
import type { IkRenderContext } from '../ikAnatomy';
import { resolveInkBuildMetrics, resolveInkOutfitStyle } from './inkGarmentDetails';
import { buildInkPoseTemplateLayers } from './poseTemplates';
import type { InkTemplateLayers } from './types';

/**
 * 判断手绘墨线引擎是否应启用「Open Peeps 姿势绑定整身插画模板」：
 * - 当角色处于预设姿势（未启用 AI 参考图提取或关节滑块微调）时返回 `true`；
 * - 当用户通过 `customPose` 上传参考图提取姿势或微调骨骼滑块时，自动平稳切换至底层「动态肩袖融合骨骼」渲染，确保 100% 不丢失任意自定义姿态支持。
 */
export function shouldUseInkPoseTemplate(character: FigureCharacter): boolean {
  return !character.customPose || character.customPose.source === 'preset';
}

/**
 * 解析并生成手绘墨线角色当前的整身插画模板切片。
 */
export function resolveInkPoseTemplateLayers(ctx: IkRenderContext): InkTemplateLayers {
  const style = resolveInkOutfitStyle(ctx.character);
  const build = resolveInkBuildMetrics(ctx.character.parts.silhouette);
  return buildInkPoseTemplateLayers(ctx, style, build);
}
