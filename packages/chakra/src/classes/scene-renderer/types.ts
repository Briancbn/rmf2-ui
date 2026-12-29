/**
 * The two things every mark is measured in. Nothing here imports anything, so
 * the components, the layers and the camera can all lean on it.
 */

/** A point in scene space, which is Y-up. The renderer negates Y for SVG. */
export interface SceneLocation {
  x: number;
  y: number;
}

/**
 * How big a mark is, in scene units: the one length the renderer keeps in step
 * with the camera, so marks hold their apparent size as the view grows or
 * shrinks. One unit is a node, give or take — see {@link
 * SceneRendererOptions.sceneUnitFrac}. The unit is written as a CSS custom
 * property, so the renderer resizes every mark by writing one value rather
 * than by redrawing.
 *
 * This is not a scene coordinate: positions are in the scene's own space and
 * zoom with it, while a size in units does not.
 */
export type SceneSize = number;
