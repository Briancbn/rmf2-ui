/**
 * One module per kind of mark: its type and the `draw` that turns one
 * component into an SVG element. Nothing here knows about layers or the
 * camera.
 *
 * Text comes in two forms. A mark that needs naming carries a
 * {@link SceneLabelContent} in its own `label` field, drawn into its group by
 * its own module, so no id has to be resolved and a click on the text picks
 * the mark. {@link SceneLabel} is for text with no mark under it.
 *
 * Only {@link draw} and the types leave this folder. Every component carries
 * its own kind, so a layer holds one list of them, drawn in the order it is
 * given, and no caller ever picks the module.
 */
import type { SceneNode } from './node';
import type { SceneEdge } from './edge';
import type { SceneEffect } from './effect';
import type { SceneLabel } from './label';
import type { SceneMarker } from './marker';
import type { ScenePath } from './path';
import type { SceneImage } from './image';
import { draw as drawNode } from './node';
import { draw as drawEdge } from './edge';
import { draw as drawEffect } from './effect';
import { draw as drawLabel } from './label';
import { draw as drawMarker } from './marker';
import { draw as drawPath } from './path';
import { draw as drawImage } from './image';

export type { SceneNode } from './node';
export type { SceneEdge } from './edge';
export type { SceneEffect } from './effect';
export type { SceneLabel, SceneLabelContent } from './label';
export type { SceneMarker } from './marker';
export type { ScenePath } from './path';
export type { SceneImage } from './image';
export { DEFAULTS } from './defaults';

/** Anything that can be put in a layer. */
export type SceneComponent =
  | SceneNode
  | SceneEdge
  | SceneEffect
  | SceneLabel
  | SceneMarker
  | ScenePath
  | SceneImage;

/** What kind of mark a component is, as a pick reports it. */
export type SceneComponentKind = SceneComponent['kind'];

/** Draws whichever component this is. */
export function draw(component: SceneComponent): SVGElement {
  switch (component.kind) {
    case 'node':
      return drawNode(component);
    case 'edge':
      return drawEdge(component);
    case 'effect':
      return drawEffect(component);
    case 'label':
      return drawLabel(component);
    case 'marker':
      return drawMarker(component);
    case 'path':
      return drawPath(component);
    case 'image':
      return drawImage(component);
  }
}
