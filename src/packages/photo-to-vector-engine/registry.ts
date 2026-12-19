import { aiSemanticSvgStrategy } from './strategies/aiSemanticSvgStrategy';
import { algorithmicTraceStrategy } from './strategies/algorithmicTraceStrategy';
import { photoToRigStrategy } from './strategies/photoToRigStrategy';
import {
  VECTOR_ROUTE_ORDER,
  type RouteExecutionOutcome,
  type VectorConversionInput,
  type VectorConversionResult,
  type VectorConversionStrategy,
  type VectorRouteId,
  type VectorRouteMeta,
  type VectorRouteOptionsMap,
} from './types';

/**
 * 策略注册表（Registry Pattern）：
 * 统一管理所有图转矢量路线，提供按 routeId 调度、元数据枚举与默认参数工厂。
 */
export class VectorStrategyRegistry {
  private readonly strategies = new Map<VectorRouteId, VectorConversionStrategy>();

  register<K extends VectorRouteId>(strategy: VectorConversionStrategy<K>): this {
    this.strategies.set(strategy.id, strategy as unknown as VectorConversionStrategy);
    return this;
  }

  get<K extends VectorRouteId>(routeId: K): VectorConversionStrategy<K> {
    const strategy = this.strategies.get(routeId);
    if (!strategy) {
      throw new Error(`未注册的图转矢量策略路线: ${routeId}`);
    }
    return strategy as unknown as VectorConversionStrategy<K>;
  }

  listMeta(): VectorRouteMeta[] {
    return VECTOR_ROUTE_ORDER.filter((id) => this.strategies.has(id)).map(
      (id) => this.strategies.get(id)!.meta
    );
  }

  getDefaultOptionsMap(): VectorRouteOptionsMap {
    return {
      trace: { ...this.get('trace').defaultOptions },
      aiSemantic: { ...this.get('aiSemantic').defaultOptions },
      photoToRig: { ...this.get('photoToRig').defaultOptions },
    };
  }

  async executeRoute<K extends VectorRouteId>(
    routeId: K,
    input: VectorConversionInput,
    options: VectorRouteOptionsMap[K],
    signal?: AbortSignal
  ): Promise<VectorConversionResult> {
    const strategy = this.get(routeId);
    return strategy.convert(input, options, signal);
  }
}

export const photoToVectorRegistry = new VectorStrategyRegistry()
  .register(algorithmicTraceStrategy)
  .register(aiSemanticSvgStrategy)
  .register(photoToRigStrategy);

export interface BatchExecutionCallbacks {
  onRouteStart?: (routeId: VectorRouteId) => void;
  onRouteSettled?: (outcome: RouteExecutionOutcome) => void;
}

/**
 * 并行评测编排器：
 * 对同一张上传图片并行执行指定路线集合（默认全部 3 条），每条路线独立结算互不阻塞。
 */
export async function runVectorStrategiesBatch(
  input: VectorConversionInput,
  routeIds: readonly VectorRouteId[],
  optionsMap: VectorRouteOptionsMap,
  callbacks?: BatchExecutionCallbacks,
  signal?: AbortSignal
): Promise<RouteExecutionOutcome[]> {
  const tasks = routeIds.map(async (routeId): Promise<RouteExecutionOutcome> => {
    callbacks?.onRouteStart?.(routeId);
    try {
      const result = await photoToVectorRegistry.executeRoute(
        routeId,
        input,
        optionsMap[routeId],
        signal
      );
      const outcome: RouteExecutionOutcome = { routeId, status: 'success', result };
      callbacks?.onRouteSettled?.(outcome);
      return outcome;
    } catch (err) {
      const message =
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : '该路线转换失败，请稍后重试。';
      const outcome: RouteExecutionOutcome = { routeId, status: 'error', error: message };
      callbacks?.onRouteSettled?.(outcome);
      return outcome;
    }
  });

  return Promise.all(tasks);
}
