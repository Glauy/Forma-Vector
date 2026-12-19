import type {
  AnchorPoint,
  AssembledVectorDocument,
  AssemblyBlueprint,
  ComponentInstance,
  ParameterValues,
  ResolvedAnchor,
  ResolvedDrawLayer,
  Transform2D,
  VectorComponent,
} from '../../types/vector-core';

const DEFAULT_TRANSFORM: Transform2D = {
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

function mergeTransform(base: Transform2D, partial?: Partial<Transform2D>): Transform2D {
  return {
    x: partial?.x ?? base.x,
    y: partial?.y ?? base.y,
    scaleX: partial?.scaleX ?? base.scaleX,
    scaleY: partial?.scaleY ?? base.scaleY,
    rotation: partial?.rotation ?? base.rotation,
    originX: partial?.originX ?? base.originX,
    originY: partial?.originY ?? base.originY,
  };
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function rotatePoint(px: number, py: number, deg: number): { x: number; y: number } {
  const rad = degToRad(deg);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: px * cos - py * sin,
    y: px * sin + py * cos,
  };
}

export function formatSvgTransform(t: Transform2D): string {
  const parts: string[] = [];
  if (t.x !== 0 || t.y !== 0) {
    parts.push(`translate(${t.x.toFixed(2)} ${t.y.toFixed(2)})`);
  }
  if (t.rotation !== 0) {
    if (t.originX !== undefined && t.originY !== undefined) {
      parts.push(`rotate(${t.rotation.toFixed(2)} ${t.originX.toFixed(2)} ${t.originY.toFixed(2)})`);
    } else {
      parts.push(`rotate(${t.rotation.toFixed(2)})`);
    }
  }
  if (t.scaleX !== 1 || t.scaleY !== 1) {
    parts.push(`scale(${t.scaleX.toFixed(3)} ${t.scaleY.toFixed(3)})`);
  }
  return parts.join(' ');
}

export class VectorRegistry {
  private readonly components = new Map<string, VectorComponent>();

  register(component: VectorComponent): this {
    this.components.set(component.id, component);
    return this;
  }

  registerMany(components: VectorComponent[]): this {
    for (const c of components) {
      this.register(c);
    }
    return this;
  }

  get(id: string): VectorComponent | undefined {
    return this.components.get(id);
  }

  listByDomain(domain?: string): VectorComponent[] {
    const all = Array.from(this.components.values());
    return domain ? all.filter((c) => c.domain === domain) : all;
  }

  listByCategory(category: string, domain?: string): VectorComponent[] {
    return this.listByDomain(domain).filter((c) => c.category === category);
  }
}

function resolveInstanceParams(
  component: VectorComponent,
  instance: ComponentInstance,
  globalParams: ParameterValues
): ParameterValues {
  const resolved: ParameterValues = {};
  for (const spec of component.parameters) {
    resolved[spec.key] = spec.defaultValue;
  }
  for (const [k, v] of Object.entries(globalParams)) {
    resolved[k] = v;
  }
  if (instance.parameterOverrides) {
    for (const [k, v] of Object.entries(instance.parameterOverrides)) {
      resolved[k] = v;
    }
  }
  return resolved;
}

/**
 * Domain-agnostic VectorAssembler:
 * 1. Resolves parent-child anchor chains without double transformation.
 * 2. Resolves parameter defaults -> global blueprint params -> instance overrides.
 * 3. Expands each logical ComponentInstance into its non-continuous RenderFragments.
 * 4. Sorts all fragments globally by (slotOrder index, localOrder) for accurate occlusion.
 */
export function assembleVectorBlueprint(
  blueprint: AssemblyBlueprint,
  registry: VectorRegistry
): AssembledVectorDocument {
  const warnings: string[] = [];
  const instanceMap = new Map<string, ComponentInstance>();
  for (const inst of blueprint.instances) {
    instanceMap.set(inst.instanceId, inst);
  }

  const worldTransformCache = new Map<string, Transform2D>();
  const visiting = new Set<string>();

  const resolveWorldTransform = (instanceId: string): Transform2D => {
    const cached = worldTransformCache.get(instanceId);
    if (cached) return cached;

    if (visiting.has(instanceId)) {
      warnings.push(`Circular anchor dependency detected on instance "${instanceId}".`);
      return DEFAULT_TRANSFORM;
    }

    const instance = instanceMap.get(instanceId);
    if (!instance) {
      return DEFAULT_TRANSFORM;
    }

    visiting.add(instanceId);
    const local = mergeTransform(DEFAULT_TRANSFORM, instance.localTransform);
    const component = registry.get(instance.componentId);

    if (!instance.parentInstanceId) {
      visiting.delete(instanceId);
      worldTransformCache.set(instanceId, local);
      return local;
    }

    const parentInstance = instanceMap.get(instance.parentInstanceId);
    const parentComponent = parentInstance ? registry.get(parentInstance.componentId) : undefined;
    const parentWorld = resolveWorldTransform(instance.parentInstanceId);

    let mountAnchor: AnchorPoint | undefined;
    if (parentComponent && instance.parentAnchorId) {
      mountAnchor = parentComponent.anchors.find((a) => a.id === instance.parentAnchorId);
    }

    let selfAnchor: AnchorPoint | undefined;
    if (component && instance.selfAnchorId) {
      selfAnchor = component.anchors.find((a) => a.id === instance.selfAnchorId);
    }

    const anchorLocalX = mountAnchor ? mountAnchor.x : 0;
    const anchorLocalY = mountAnchor ? mountAnchor.y : 0;
    const scaledAnchorX = anchorLocalX * parentWorld.scaleX;
    const scaledAnchorY = anchorLocalY * parentWorld.scaleY;
    const rotatedAnchor = rotatePoint(scaledAnchorX, scaledAnchorY, parentWorld.rotation);

    const worldAnchorX = parentWorld.x + rotatedAnchor.x;
    const worldAnchorY = parentWorld.y + rotatedAnchor.y;

    const inheritRotation = mountAnchor?.inheritRotation !== false;
    const inheritScale = mountAnchor?.inheritScale !== false;

    const combinedRotation = (inheritRotation ? parentWorld.rotation : 0) + local.rotation;
    const combinedScaleX = (inheritScale ? parentWorld.scaleX : 1) * local.scaleX;
    const combinedScaleY = (inheritScale ? parentWorld.scaleY : 1) * local.scaleY;

    const selfOffsetX = selfAnchor ? selfAnchor.x * combinedScaleX : 0;
    const selfOffsetY = selfAnchor ? selfAnchor.y * combinedScaleY : 0;
    const rotatedSelfOffset = rotatePoint(selfOffsetX, selfOffsetY, combinedRotation);

    const finalTransform: Transform2D = {
      x: worldAnchorX - rotatedSelfOffset.x + local.x,
      y: worldAnchorY - rotatedSelfOffset.y + local.y,
      scaleX: combinedScaleX,
      scaleY: combinedScaleY,
      rotation: combinedRotation,
    };

    visiting.delete(instanceId);
    worldTransformCache.set(instanceId, finalTransform);
    return finalTransform;
  };

  const slotIndexMap = new Map<string, number>();
  blueprint.slotOrder.forEach((slot, idx) => slotIndexMap.set(slot, idx));

  const layers: ResolvedDrawLayer[] = [];
  const anchors: ResolvedAnchor[] = [];

  for (const inst of blueprint.instances) {
    if (!inst.visible) continue;
    const comp = registry.get(inst.componentId);
    if (!comp) {
      warnings.push(`Missing component "${inst.componentId}" for instance "${inst.instanceId}".`);
      continue;
    }

    const worldTransform = resolveWorldTransform(inst.instanceId);
    const params = resolveInstanceParams(comp, inst, blueprint.globalParameters);
    const matrixStr = formatSvgTransform(worldTransform);

    for (const anchor of comp.anchors) {
      const scaledX = anchor.x * worldTransform.scaleX;
      const scaledY = anchor.y * worldTransform.scaleY;
      const rotPt = rotatePoint(scaledX, scaledY, worldTransform.rotation);
      anchors.push({
        instanceId: inst.instanceId,
        anchorId: anchor.id,
        label: anchor.label,
        worldX: worldTransform.x + rotPt.x,
        worldY: worldTransform.y + rotPt.y,
        worldRotation: worldTransform.rotation + (anchor.rotation ?? 0),
      });
    }

    for (const frag of comp.fragments) {
      const effectiveSlot = inst.slotOverrides?.[frag.id] ?? frag.slot;
      const slotIndex = slotIndexMap.get(effectiveSlot);
      if (slotIndex === undefined) {
        warnings.push(
          `Slot "${effectiveSlot}" on fragment "${comp.id}:${frag.id}" is not registered in blueprint slotOrder.`
        );
      }

      layers.push({
        key: `${inst.instanceId}__${frag.id}`,
        instanceId: inst.instanceId,
        componentId: comp.id,
        componentName: comp.name,
        fragmentId: frag.id,
        fragmentLabel: frag.label ?? frag.id,
        slot: effectiveSlot,
        slotIndex: slotIndex ?? 999,
        localOrder: frag.localOrder,
        transformMatrixString: matrixStr,
        worldTransform,
        svgContent: frag.render(params),
      });
    }
  }

  layers.sort((a, b) => {
    if (a.slotIndex !== b.slotIndex) return a.slotIndex - b.slotIndex;
    return a.localOrder - b.localOrder;
  });

  return {
    blueprintId: blueprint.id,
    title: blueprint.title,
    viewBox: blueprint.viewBox,
    backgroundColor: blueprint.backgroundColor,
    layers,
    anchors,
    warnings,
  };
}
