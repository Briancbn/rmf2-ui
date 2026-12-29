import { ZoomHandler } from '../zoom-handler';
import type { SceneLocation, SceneSize } from './types';
import type { SceneEdge } from './components';
import type { SceneView } from './view';
import { DEFAULTS } from './components';
import { INITIAL_VIEW, calcViewBox, coveredView, fitView } from './view';

/** What the camera reads. Every length it measures is one of these. */
export interface ViewControllerOptions {
  /**
   * The scene unit, as a fraction of viewBox width. The one length measured
   * against the camera: every size is a multiple of it. Defaults to 0.012.
   */
  sceneUnitFrac?: number;
  /**
   * Max scene unit relative to median edge length, which keeps marks from
   * swamping a dense map. Defaults to 0.1.
   */
  sceneUnitToEdgeLengthMaxRatio?: number;
  /** Zoom factor per mouse wheel tick. Defaults to 1.1. */
  wheelFactor?: number;
  /** Pixel distance before a mouse press is treated as a pan. Defaults to 4. */
  dragThreshold?: number;
  /**
   * Padding around the bounds on fit, as a fraction of the larger dimension.
   * Defaults to 0.02.
   */
  fitPadding?: number;
}

const DEFAULT_OPTIONS: Required<ViewControllerOptions> = {
  sceneUnitFrac: 0.012,
  sceneUnitToEdgeLengthMaxRatio: 0.1,
  wheelFactor: 1.1,
  dragThreshold: 4,
  fitPadding: 0.02,
};

/**
 * The camera over one SVG: the `viewBox`, the unit the marks are drawn in, and
 * the pan and wheel zoom that move them.
 *
 * It knows nothing about layers or what is in them. What it needs of the scene
 * it is handed: the points to frame in {@link resetZoom}, and the edges to
 * measure the size cap against in {@link rescale}.
 *
 * All of this is state that would be wasted in a React component — the pan
 * writes on every mousemove and the zoom on every frame — so it lives here,
 * and only the zoom level leaves, published to the `ZoomHandler` for a readout
 * to display.
 *
 * Methods are arrow fields so they stay bound when passed as callbacks.
 */
export class ViewController {
  private svg: SVGSVGElement;
  private zoomHandler: ZoomHandler;
  private onViewChanged?: (view: SceneView) => void;
  private options: Required<ViewControllerOptions> = DEFAULT_OPTIONS;

  private view: SceneView = INITIAL_VIEW;
  /** The view every zoom level is measured against: framed is zoom level 100. */
  private zoomBaseView: SceneView | null = null;
  private sceneUnitMax = Infinity;
  private lastSceneUnit = -1;
  private wheelRaf: number | null = null;
  /** The size of the SVG on the page, watched rather than measured. */
  private clientSize = { w: 0, h: 0 };
  private resize: ResizeObserver | null = null;
  /** Whether the press being held, or the one that just ended, is a pan. */
  private panning = false;

  constructor(init: {
    /** The SVG the camera works over. Its `viewBox` is this class's to write. */
    svg: SVGSVGElement;
    /**
     * Where the zoom level is published and fit modes are registered. Pass one
     * to share it with controls that outlive the renderer; otherwise the
     * controller keeps one of its own, reachable through `getZoomHandler`.
     */
    zoomHandler?: ZoomHandler;
    /**
     * Called with every view written, pan and zoom alike, for a scene that
     * keeps only what is near the camera in it. What it is handed is the
     * ground actually on screen, which is the viewBox and then some — see
     * {@link getCoveredView}.
     */
    onViewChanged?: (view: SceneView) => void;
    options?: ViewControllerOptions;
  }) {
    this.svg = init.svg;
    this.zoomHandler = init.zoomHandler ?? new ZoomHandler();
    this.onViewChanged = init.onViewChanged;
    this.options = { ...this.options, ...init.options };

    this.svg.addEventListener('wheel', this.onWheel, { passive: false });
    this.svg.addEventListener('mousedown', this.onMouseDown);
    // How much ground the viewBox covers depends on the shape of the element
    // showing it, so the shape is kept up to date rather than measured on the
    // frame, where reading it back would force a layout mid-zoom.
    if (typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver(([entry]) => {
        const box = entry.contentRect;
        this.clientSize = { w: box.width, h: box.height };
        this.onViewChanged?.(this.getCoveredView());
      });
      this.resize.observe(this.svg);
    }
    // Writes the first viewBox, and the unit with it.
    this.applyView(this.view, true);
  }

  /** Lets the pan and the zoom go. The SVG itself is the caller's to dispose. */
  destroy = () => {
    this.svg.removeEventListener('wheel', this.onWheel);
    this.svg.removeEventListener('mousedown', this.onMouseDown);
    this.resize?.disconnect();
    this.resize = null;
    if (this.wheelRaf !== null) cancelAnimationFrame(this.wheelRaf);
    this.wheelRaf = null;
  };

  /** The zoom readout and fit registry this camera publishes to. */
  getZoomHandler = () => this.zoomHandler;

  /** Where the camera is now, as the `viewBox` has it: Y already down. */
  getView = () => this.view;

  /**
   * The ground actually on screen, which is the view and then some: see
   * {@link coveredView}. This, not {@link getView}, is what anything deciding
   * whether something can be seen has to go by.
   */
  getCoveredView = (): SceneView =>
    coveredView(this.view, this.clientSize.w, this.clientSize.h);

  /** The size the marks are currently drawn in, in scene coordinates. */
  getSceneUnit = (): SceneSize => this.lastSceneUnit;

  /**
   * Whether the press being held, or the one that just ended, is a pan. A
   * click that ends a pan is not a pick.
   */
  isPanning = () => this.panning;

  /**
   * Picks up new options. Only the ones given are overwritten; the rest keep
   * the value they already have.
   */
  setOptions = (options: ViewControllerOptions = {}) => {
    this.options = { ...this.options, ...options };
    this.lastSceneUnit = -1;
    this.applyView(this.view, true);
  };

  /**
   * Frames `points` and takes that view as zoom level 100: the zoom readout
   * goes back to 100% and every later zoom is measured against this framing.
   */
  resetZoom = (points: SceneLocation[]) => {
    this.zoomBaseView = fitView(points, this.options.fitPadding);
    this.applyView(this.zoomBaseView, true);
    this.zoomHandler.notify(100);
  };

  /** Zooms to `percent` of the framed view, about its centre. */
  zoomTo = (percent: number) => {
    const base = this.zoomBaseView;
    if (!base) return;
    const cx = base.x + base.w / 2;
    const cy = base.y + base.h / 2;
    this.applyView(calcViewBox(base, cx, cy, 100 / percent), true);
    this.publishZoom();
  };

  /**
   * Measures the scene against `edges` and rewrites the unit: mark size is
   * capped against how far apart things are, so a dense map thins its edges
   * and shrinks its labels along with its dots.
   */
  rescale = (edges: SceneEdge[]) => {
    this.sceneUnitMax =
      medianEdgeLength(edges) * this.options.sceneUnitToEdgeLengthMaxRatio;
    this.lastSceneUnit = -1;
    this.applyView(this.view, true);
  };

  /** Reports the level the view is now at, relative to the base view. */
  private publishZoom = () => {
    const base = this.zoomBaseView;
    if (!base) return;
    this.zoomHandler.notify((base.w / this.view.w) * 100);
  };

  /**
   * Writes `view` to the SVG. With `updateSizes`, also rewrites the scene unit
   * the marks are drawn in, so they keep their apparent size as the view grows
   * or shrinks.
   */
  private applyView = (view: SceneView, updateSizes = false) => {
    this.view = view;
    const svg = this.svg;
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    // Before the early returns below: a pan writes no sizes and still moves
    // the camera over the scene.
    this.onViewChanged?.(this.getCoveredView());
    if (!updateSizes) return;

    // Every mark rides the capped unit. Below the cap this comes to the same
    // as measuring each one against the view itself.
    const unit = Math.min(
      view.w * this.options.sceneUnitFrac,
      this.sceneUnitMax,
    );
    if (unit === this.lastSceneUnit) return;
    this.lastSceneUnit = unit;

    svg.style.setProperty('--scene-unit', `${unit}px`);
    svg.style.fontSize = `${unit * DEFAULTS.LABEL_SIZE}px`;
  };

  /**
   * Starts a pan. The drag itself is followed on the window, which keeps it
   * going when the pointer leaves the SVG.
   */
  private onMouseDown = (press: MouseEvent) => {
    if (press.button !== 0) return;
    const svg = this.svg;
    this.panning = false;
    const rect = svg.getBoundingClientRect();
    const start = { cx: press.clientX, cy: press.clientY, ...this.view };
    const svgUnitsPerPx = Math.max(start.w / rect.width, start.h / rect.height);
    svg.style.cursor = 'grabbing';

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - start.cx;
      const dy = ev.clientY - start.cy;
      if (Math.hypot(dx, dy) > this.options.dragThreshold) this.panning = true;
      this.applyView({
        x: start.x - dx * svgUnitsPerPx,
        y: start.y - dy * svgUnitsPerPx,
        w: start.w,
        h: start.h,
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      svg.style.cursor = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  /** Zooms about the cursor, batched to one write per frame. */
  private onWheel = (e: WheelEvent) => {
    const svg = this.svg;
    e.preventDefault();
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const factor =
      e.deltaY > 0 ? this.options.wheelFactor : 1 / this.options.wheelFactor;
    this.view = calcViewBox(this.view, svgPt.x, svgPt.y, factor);
    if (this.wheelRaf !== null) return;
    this.wheelRaf = requestAnimationFrame(() => {
      this.wheelRaf = null;
      this.applyView(this.view, true);
      this.publishZoom();
    });
  };
}

/** Returns the median length of `edges`, or Infinity if there are none. */
function medianEdgeLength(edges: SceneEdge[]): number {
  const lengths = edges.map((e) =>
    Math.hypot(e.end.x - e.start.x, e.end.y - e.start.y),
  );
  if (lengths.length === 0) return Infinity;
  lengths.sort((a, b) => a - b);
  const mid = Math.floor(lengths.length / 2);
  if (lengths.length % 2 === 0) {
    return (lengths[mid - 1] + lengths[mid]) / 2;
  } else {
    return lengths[mid];
  }
}
