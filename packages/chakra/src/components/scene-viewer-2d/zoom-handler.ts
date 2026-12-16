/**
 * Drives the viewport's zoom and fit from outside of React state.
 *
 * Panning and zooming are applied imperatively to the SVG (`viewBox` and CSS
 * custom properties), so the zoom level only exists to be *displayed*. Keeping
 * it here instead of in the SceneViewer2D context means a wheel gesture
 * re-renders the components that read it, rather than every context consumer.
 *
 * Zoom here is a readout, not a command: the viewport `notify`s the level it
 * has rendered and subscribers display it. Fitting is the other way round — the
 * viewport registers how to fit each mode and controls trigger one with
 * `fit(mode)`, a plain call, so pressing "Fit" twice refits twice with no
 * render in between. Modes are plain strings here; which ones exist is the
 * viewer's business (see `FitMode`).
 *
 * Methods are arrow fields so they stay bound when destructured or passed as
 * callbacks.
 */
export class ZoomHandler {
  private zoom: number;
  private listeners = new Set<(zoom: number) => void>();
  private fitters = new Map<string, () => void>();

  constructor(initialZoom = 100) {
    this.zoom = initialZoom;
  }

  /** Current zoom as a percentage, where 100 is the fitted view. */
  get = () => this.zoom;

  /** Publishes the zoom the viewport has just rendered. */
  notify = (zoom: number) => {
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

  /**
   * Registers how to fit `mode`. Returns the unregister function. Fitting a
   * mode nothing has registered does nothing.
   */
  registerFitMode = (mode: string, cb: () => void) => {
    this.fitters.set(mode, cb);
    return () => {
      if (this.fitters.get(mode) === cb) this.fitters.delete(mode);
    };
  };

  /** Whether `mode` has a registered fit. */
  canFit = (mode: string) => this.fitters.has(mode);

  /** Refits the view to `mode`. */
  fit = (mode: string) => {
    this.fitters.get(mode)?.();
  };
}
