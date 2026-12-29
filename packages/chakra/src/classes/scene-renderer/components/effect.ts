import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el, entry } from '../svg-helpers';
import { drawAttached } from './label';

/**
 * A decoration at a point: a halo, a ring, a step marker. Effects say what a
 * place currently means, so they are the layers that change as state does,
 * while the nodes and edges under them stay put.
 */
export interface SceneEffect {
  kind: 'effect';
  id: string;
  position: SceneLocation;
  size: SceneSize;
  /** Defaults to `circle`. A diamond is a square on its corner. */
  shape?: 'circle' | 'diamond';
  /** Defaults to `currentColor`. Pass `none` for an outline. */
  fill?: string;
  stroke?: string;
  strokeWidth?: SceneSize;
  opacity?: number;
  /** Text drawn with the mark, above it unless the label says otherwise. */
  label?: SceneLabelContent;
}

export function draw(effect: SceneEffect): SVGGElement {
  const group = entry('g', effect.id, effect.kind);
  group.append(drawMark(effect));
  if (effect.label) {
    group.append(drawAttached(effect.label, effect.position));
  }
  return group;
}

function drawMark(effect: SceneEffect): SVGElement {
  const fill = effect.fill ?? 'currentColor';
  if (effect.shape === 'diamond') {
    const mark = el('rect', {
      x: effect.position.x,
      y: -effect.position.y,
      fill,
      opacity: effect.opacity,
    });
    // The square is laid with a corner on the point, so it is pulled back by
    // half its side to centre it there and then turned about that point, which
    // puts a corner at the top. CSS reads a transform list right to left, so
    // the pull-back is written last to happen first: rotating before it would
    // swing the square about a corner and leave the mark off its point.
    mark.style.width = cssSize(effect.size);
    mark.style.height = cssSize(effect.size);
    mark.style.transform = `rotate(45deg) translate(${cssSize(effect.size, -0.5)}, ${cssSize(effect.size, -0.5)})`;
    mark.style.transformOrigin = `${effect.position.x}px ${-effect.position.y}px`;
    return mark;
  }

  const mark = el('circle', {
    cx: effect.position.x,
    cy: -effect.position.y,
    fill,
    stroke: effect.stroke,
    opacity: effect.opacity,
  });
  mark.style.setProperty('r', cssSize(effect.size));
  if (effect.strokeWidth !== undefined) {
    mark.style.setProperty('stroke-width', cssSize(effect.strokeWidth));
  }
  return mark;
}
