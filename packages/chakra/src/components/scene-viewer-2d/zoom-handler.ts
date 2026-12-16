/**
 * Holds the viewport's current zoom level outside of React state.
 *
 * Panning and zooming are applied imperatively to the SVG (`viewBox` and CSS
 * custom properties), so the zoom level only exists to be *displayed*. Keeping
 * it here instead of in the SceneViewer2D context means a wheel gesture
 * re-renders the components that read it, rather than every context consumer.
 *
 * Methods are arrow fields so they stay bound when destructured or passed as
 * callbacks.
 */
export class ZoomHandler {
  private zoom: number;
  private listeners = new Set<(zoom: number) => void>();

  constructor(initialZoom = 100) {
    this.zoom = initialZoom;
  }

  /** Current zoom as a percentage, where 100 is the fitted view. */
  get = () => this.zoom;

  set = (zoom: number) => {
    if (zoom === this.zoom) return;
    this.zoom = zoom;
    this.listeners.forEach((cb) => cb(zoom));
  };

  /** Registers `cb` for zoom changes. Returns the unsubscribe function. */
  subscribe = (cb: (zoom: number) => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };
}
