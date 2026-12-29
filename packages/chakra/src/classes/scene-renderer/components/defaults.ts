/**
 * What the marks fall back to when a component does not say. Every length is
 * in scene units ({@link SceneSize}), so they all hold their apparent size as
 * the camera moves.
 */
export const DEFAULTS = {
  /** What a node's dot is drawn at. */
  NODE_RADIUS: 1,
  /** How far from its anchor a label sits: just above it. */
  LABEL_OFFSET: { x: 0, y: 1.4 },
  /** What an edge is stroked at, and a path with it. */
  EDGE_WIDTH: 1 / 3,
  /** What a marker's body is drawn at. */
  MARKER_RADIUS: 1.5,
  /** How far from a marker its own label sits: clear above the body. */
  MARKER_LABEL_OFFSET: { x: 0, y: 3.3 },
  /** The font size every label is drawn at, set on the SVG as `font-size`. */
  LABEL_SIZE: 1.75,
};
