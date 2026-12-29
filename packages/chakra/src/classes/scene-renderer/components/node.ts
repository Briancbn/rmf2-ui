import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el, entry } from '../svg-helpers';
import { DEFAULTS } from './defaults';
import { drawAttached } from './label';

/** A dot, optionally named. The thing a map is a graph of. */
export interface SceneNode {
  kind: 'node';
  id: string;
  position: SceneLocation;
  /** Defaults to `currentColor`. */
  color?: string;
  /** Defaults to {@link DEFAULTS.NODE_RADIUS}. */
  radius?: SceneSize;
  /** Text drawn with the dot, above it unless the label says otherwise. */
  label?: SceneLabelContent;
}

export function draw(node: SceneNode): SVGGElement {
  const radius = node.radius ?? DEFAULTS.NODE_RADIUS;
  const group = entry('g', node.id, node.kind);
  const dot = el('circle', {
    cx: node.position.x,
    cy: -node.position.y,
    fill: node.color ?? 'currentColor',
  });
  dot.style.setProperty('r', cssSize(radius));
  group.append(dot);
  if (node.label) group.append(drawAttached(node.label, node.position));
  return group;
}
