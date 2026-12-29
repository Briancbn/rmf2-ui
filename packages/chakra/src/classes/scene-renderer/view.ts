import type { SceneLocation } from './types';

/** The camera: the SVG `viewBox`, in scene coordinates with Y already down. */
export interface SceneView {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Shown until something has been framed. */
export const INITIAL_VIEW: SceneView = { x: -5, y: -5, w: 10, h: 10 };

/** Returns a new view zoomed by `scale` around the scene-space point (cx, cy). */
export function calcViewBox(
  view: SceneView,
  cx: number,
  cy: number,
  scale: number,
): SceneView {
  const fx = (cx - view.x) / view.w;
  const fy = (cy - view.y) / view.h;
  const nw = view.w * scale;
  const nh = view.h * scale;
  return { x: cx - fx * nw, y: cy - fy * nh, w: nw, h: nh };
}

/**
 * The ground an element of this shape actually shows of `view`. The SVG fits
 * the whole viewBox inside itself and centres it, so whichever way the
 * element is the longer shows more of the scene than was asked for — a wide
 * window on a square view sees well past both its sides.
 *
 * Returns `view` unchanged while the element has no size to go by, and when
 * the two are already the same shape. Anything deciding what can be seen has
 * to go by this rather than by the viewBox.
 */
export function coveredView(
  view: SceneView,
  clientWidth: number,
  clientHeight: number,
): SceneView {
  if (clientWidth <= 0 || clientHeight <= 0) return view;
  // The scale the SVG settles on to fit the whole view in is the smaller of
  // the two, which is the one that leaves the other axis room to spare.
  const scale = Math.min(clientWidth / view.w, clientHeight / view.h);
  const w = clientWidth / scale;
  const h = clientHeight / scale;
  return { x: view.x - (w - view.w) / 2, y: view.y - (h - view.h) / 2, w, h };
}

/** Returns the view that frames `points`, with `padding` around them. */
export function fitView(points: SceneLocation[], padding: number): SceneView {
  if (points.length === 0) return INITIAL_VIEW;

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const pad = Math.max(w, h) * padding;
  // Negate Y: scene space is Y-up, SVG is Y-down, so the largest y becomes the
  // top edge.
  return { x: minX - pad, y: -maxY - pad, w: w + pad * 2, h: h + pad * 2 };
}
