import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el, entry } from '../svg-helpers';
import { DEFAULTS } from './defaults';
import { drawAttached } from './label';

/** A straight connection between two points. */
export interface SceneEdge {
  kind: 'edge';
  id: string;
  start: SceneLocation;
  end: SceneLocation;
  /** Defaults to `currentColor`. */
  color?: string;
  opacity?: number;
  /** Defaults to {@link DEFAULTS.EDGE_WIDTH}. */
  width?: SceneSize;
  /** An SVG dash pattern, in scene coordinates. */
  dash?: string;
  /** Text drawn with the line, at its midpoint. */
  label?: SceneLabelContent;
}

/**
 * Where a label on this edge hangs from: the midpoint of the line, worked out
 * from its ends, since an edge has no point of its own.
 */
function labelAt(edge: SceneEdge): SceneLocation {
  return {
    x: (edge.start.x + edge.end.x) / 2,
    y: (edge.start.y + edge.end.y) / 2,
  };
}

export function draw(edge: SceneEdge): SVGGElement {
  const group = entry('g', edge.id, edge.kind);
  const line = el('line', {
    x1: edge.start.x,
    y1: -edge.start.y,
    x2: edge.end.x,
    y2: -edge.end.y,
    stroke: edge.color ?? 'currentColor',
    'stroke-opacity': edge.opacity,
    'stroke-dasharray': edge.dash,
  });
  line.style.setProperty(
    'stroke-width',
    cssSize(edge.width ?? DEFAULTS.EDGE_WIDTH),
  );
  group.append(line);
  if (edge.label) group.append(drawAttached(edge.label, labelAt(edge)));
  return group;
}
