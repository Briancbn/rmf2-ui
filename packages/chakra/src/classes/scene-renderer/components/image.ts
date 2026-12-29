import type { SceneLocation } from '../types';
import type { SceneLabelContent } from './label';
import { el, entry } from '../svg-helpers';
import { drawAttached } from './label';

/** A bitmap laid into the scene, such as a floor plan. */
export interface SceneImage {
  kind: 'image';
  id: string;
  href: string;
  position: SceneLocation;
  /** Width and height in scene coordinates: this one zooms with the map. */
  size: number;
  /** Clockwise rotation in degrees about `position`. */
  rotation?: number;
  /** Text drawn with the image, at the corner it is placed by. */
  label?: SceneLabelContent;
}

export function draw(image: SceneImage): SVGGElement {
  const group = entry('g', image.id, image.kind);
  group.append(
    el('image', {
      href: image.href,
      x: image.position.x,
      y: -image.position.y,
      width: image.size,
      height: image.size,
      transform: `rotate(${-(image.rotation ?? 0)}, ${image.position.x}, ${-image.position.y})`,
      preserveAspectRatio: 'none',
    }),
  );
  if (image.label) group.append(drawAttached(image.label, image.position));
  return group;
}
