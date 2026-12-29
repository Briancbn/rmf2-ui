import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el, entry } from '../svg-helpers';
import { DEFAULTS } from './defaults';
import { drawAttached } from './label';

/** A route through the scene. */
export interface ScenePath {
  kind: 'path';
  id: string;
  points: SceneLocation[];
  color: string;
  /** Defaults to {@link DEFAULTS.EDGE_WIDTH}. */
  width?: SceneSize;
  /** An SVG dash pattern, in scene coordinates. */
  dash?: string;
  opacity?: number;
  rounded?: boolean;
  /** Text drawn with the route, at the vertex halfway along it. */
  label?: SceneLabelContent;
}

/**
 * Where a label on this path hangs from: the vertex halfway along it, which is
 * a point the route actually passes through.
 */
function labelAt(path: ScenePath): SceneLocation {
  return path.points[Math.floor(path.points.length / 2)] ?? { x: 0, y: 0 };
}

export function draw(path: ScenePath): SVGGElement {
  const group = entry('g', path.id, path.kind);
  const line = el('polyline', {
    points: path.points.map((p) => `${p.x},${-p.y}`).join(' '),
    fill: 'none',
    stroke: path.color,
    opacity: path.opacity,
    'stroke-dasharray': path.dash,
    'stroke-linecap': path.rounded ? 'round' : undefined,
    'stroke-linejoin': path.rounded ? 'round' : undefined,
  });
  line.style.setProperty(
    'stroke-width',
    cssSize(path.width ?? DEFAULTS.EDGE_WIDTH),
  );
  group.append(line);
  if (path.label) group.append(drawAttached(path.label, labelAt(path)));
  return group;
}
