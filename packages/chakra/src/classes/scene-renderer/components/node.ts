import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el } from '../svg-helpers';
import { DEFAULTS } from './defaults';
import { withLabel } from './label';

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

export function draw(node: SceneNode): SVGElement {
  const radius = node.radius ?? DEFAULTS.NODE_RADIUS;
  const dot = el('circle', {
    cx: node.position.x,
    cy: -node.position.y,
    fill: node.color ?? 'currentColor',
  });
  dot.style.setProperty('r', cssSize(radius));
  return withLabel(dot, node, node.position);
}
