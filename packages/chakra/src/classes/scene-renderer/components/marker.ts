import type { SceneLocation, SceneSize } from '../types';
import type { SceneLabelContent } from './label';
import { cssSize, el, entry } from '../svg-helpers';
import { DEFAULTS } from './defaults';
import { drawAttached } from './label';

/**
 * A marker for something that moves and can be selected, drawn as a body with
 * a heading.
 */
export interface SceneMarker {
  kind: 'marker';
  id: string;
  position: SceneLocation;
  /** Heading in radians, counter-clockwise, in scene space. */
  heading?: number;
  color: string;
  /** Defaults to {@link DEFAULTS.MARKER_RADIUS}. */
  radius?: SceneSize;
  /** Draws the selection outline. */
  selected?: boolean;
  /**
   * Text drawn with the marker. Unless it says otherwise it is bold, in the
   * marker's own colour, and clear above the body.
   */
  label?: SceneLabelContent;
}

/** The heading arrow, in units of the marker radius. */
const MARKER_ARROW = '1.5,0 -1.2,0.8 -1.2,-0.8';

export function draw(marker: SceneMarker): SVGGElement {
  const radius = marker.radius ?? DEFAULTS.MARKER_RADIUS;
  const group = entry('g', marker.id, marker.kind, {
    transform: `translate(${marker.position.x}, ${-marker.position.y})`,
  });
  group.style.cursor = 'pointer';

  if (marker.selected) {
    const ring = el('circle', { fill: 'none', stroke: marker.color });
    ring.style.setProperty('r', cssSize(radius));
    ring.style.setProperty('stroke-width', cssSize(radius, 0.12));
    ring.style.setProperty('stroke-opacity', '0.8');
    group.append(ring);
  }

  const body = el('circle', { fill: marker.color, opacity: 0.25 });
  body.style.setProperty('r', cssSize(radius));
  group.append(body);

  const heading = el('g', {});
  // The arrow is drawn in units of the marker radius, so it is scaled rather
  // than recomputed when the camera moves. `scale` takes a number, not a
  // length, hence the unitless form of the size.
  const degrees = -((marker.heading ?? 0) * 180) / Math.PI;
  heading.style.transform = `rotate(${degrees}deg) scale(${cssSize(radius, 1, 'number')})`;
  heading.append(el('polygon', { points: MARKER_ARROW, fill: marker.color }));
  group.append(heading);

  if (marker.label) {
    const label = {
      offset: DEFAULTS.MARKER_LABEL_OFFSET,
      color: marker.color,
      bold: true,
      ...marker.label,
    };
    // The body is already translated to the marker, so the text goes at the
    // group's own origin rather than at the position again.
    group.append(drawAttached(label, { x: 0, y: 0 }));
  }
  return group;
}
