import type { SiteMap } from '@rmf2-ui/data';
import type { ZoomHandler } from './zoom-handler';

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Returns a new view zoomed by `scale` around the SVG-space focal point (cx, cy). */
export function calcViewBox(
  view: View,
  cx: number,
  cy: number,
  scale: number,
): View {
  const fx = (cx - view.x) / view.w;
  const fy = (cy - view.y) / view.h;
  const nw = view.w * scale;
  const nh = view.h * scale;
  return { x: cx - fx * nw, y: cy - fy * nh, w: nw, h: nh };
}

function medianEdgeLength(layout: SiteMap.LifLayout): number {
  const nodeById = new Map(layout.nodes.map((n) => [n.nodeId, n]));
  const lengths: number[] = [];
  for (const edge of layout.edges) {
    const a = nodeById.get(edge.startNodeId);
    const b = nodeById.get(edge.endNodeId);
    if (a && b) {
      const dx = b.nodePosition.x - a.nodePosition.x;
      const dy = b.nodePosition.y - a.nodePosition.y;
      lengths.push(Math.sqrt(dx * dx + dy * dy));
    }
  }
  if (lengths.length === 0) return Infinity;
  lengths.sort((a, b) => a - b);
  const mid = Math.floor(lengths.length / 2);
  return lengths.length % 2 === 0
    ? (lengths[mid - 1] + lengths[mid]) / 2
    : lengths[mid];
}

export function calcNodeRadiusMax(
  layout: SiteMap.LifLayout,
  maxRatio: number,
): number {
  return medianEdgeLength(layout) * maxRatio;
}

export function fitView(layout: SiteMap.LifLayout, padding: number): View {
  const nodes = layout.nodes;
  if (nodes.length === 0) return { x: -5, y: -5, w: 10, h: 10 };

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const n of nodes) {
    minX = Math.min(minX, n.nodePosition.x);
    minY = Math.min(minY, n.nodePosition.y);
    maxX = Math.max(maxX, n.nodePosition.x);
    maxY = Math.max(maxY, n.nodePosition.y);
  }

  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const pad = Math.max(w, h) * padding;
  // Negate Y: LIF uses Y-up, SVG uses Y-down. maxY in world space becomes the top (most negative SVG y).
  return { x: minX - pad, y: -maxY - pad, w: w + pad * 2, h: h + pad * 2 };
}

export interface ViewportControllerOptions {
  /** Node radius as a fraction of viewBox width. Defaults to 0.012. */
  nodeRadiusFrac?: number;
  /** Edge stroke width as a fraction of viewBox width. Defaults to 0.004. */
  edgeWidthFrac?: number;
  /** Label font size as a fraction of viewBox width. Defaults to 0.021. */
  labelSizeFrac?: number;
  /**
   * Max node radius relative to median edge length, which limits node size on
   * dense maps. Defaults to 0.1.
   */
  nodeRadiusToEdgeLengthMaxRatio?: number;
  /** Zoom factor per mouse wheel tick. Defaults to 1.1. */
  wheelFactor?: number;
  /** Pixel distance before a mouse press is treated as a pan. Defaults to 4. */
  dragThreshold?: number;
  /**
   * Padding around the map bounds on fit, as a fraction of the larger
   * dimension. Defaults to 0.02.
   */
  fitPadding?: number;
  /** Robot body radius as a multiple of the node radius. Defaults to 1.5. */
  robotBaseSizeFactor?: number;
}

const DEFAULT_OPTIONS: Required<ViewportControllerOptions> = {
  nodeRadiusFrac: 0.012,
  edgeWidthFrac: 0.004,
  labelSizeFrac: 0.021,
  nodeRadiusToEdgeLengthMaxRatio: 0.1,
  wheelFactor: 1.1,
  dragThreshold: 4,
  fitPadding: 0.02,
  robotBaseSizeFactor: 1.5,
};

/** Shown until a layout has loaded and been fitted. */
const INITIAL_VIEW: View = { x: -5, y: -5, w: 10, h: 10 };

/**
 * Owns the viewport's camera: the SVG `viewBox`, the fitted view that zoom is
 * measured against, and the size custom properties that scale with it.
 *
 * None of it belongs in React state — a pan writes on every mousemove, a wheel
 * gesture on every frame — so the component holds one of these in a ref and
 * calls into it, and only the zoom level leaves, published to the `ZoomHandler`
 * for the readout to display.
 *
 * Methods are arrow fields so they stay bound when passed as a ref callback or
 * an event handler.
 */
export class ViewportController {
  private svg: SVGSVGElement | null = null;
  private view: View = INITIAL_VIEW;
  /** The view that frames the whole layout, i.e. zoom level 100. */
  private fitted: View | null = null;
  private nodeRadiusMax = Infinity;
  private lastNodeRadius = -1;
  private wheelRaf: number | null = null;
  private panned = false;
  private zoomHandler: ZoomHandler;
  private options: Required<ViewportControllerOptions> = DEFAULT_OPTIONS;

  constructor(
    zoomHandler: ZoomHandler,
    options: ViewportControllerOptions = {},
  ) {
    this.zoomHandler = zoomHandler;
    this.setOptions(options);
  }

  /**
   * Whether the press that just ended moved far enough to be a pan, in which
   * case the click it produced should be ignored.
   */
  didPan = () => this.panned;

  /**
   * Picks up the viewport's props after a re-render. Only the options given
   * are overwritten; the rest keep the value they already have.
   */
  setOptions = (options: ViewportControllerOptions = {}) => {
    this.options = { ...this.options, ...options };
  };

  /**
   * Takes over `svg` and starts handling wheel gestures on it. Returns the
   * detach function, so this works directly as a React ref callback.
   */
  attach = (svg: SVGSVGElement) => {
    this.svg = svg;
    this.applyView(this.view, true);
    svg.addEventListener('wheel', this.onWheel, { passive: false });
    return () => {
      svg.removeEventListener('wheel', this.onWheel);
      if (this.wheelRaf !== null) cancelAnimationFrame(this.wheelRaf);
      this.wheelRaf = null;
      if (this.svg === svg) this.svg = null;
    };
  };

  /** Frames `layout` in the viewport, which is zoom level 100 by definition. */
  fitToLayout = (layout: SiteMap.LifLayout) => {
    this.nodeRadiusMax = calcNodeRadiusMax(
      layout,
      this.options.nodeRadiusToEdgeLengthMaxRatio,
    );
    this.fitted = fitView(layout, this.options.fitPadding);
    this.applyView(this.fitted, true);
    this.zoomHandler.notify(100);
  };

  /** Zooms to `percent` of the fitted view, about its centre. */
  zoomTo = (percent: number) => {
    const fitted = this.fitted;
    if (!fitted) return;
    const cx = fitted.x + fitted.w / 2;
    const cy = fitted.y + fitted.h / 2;
    this.applyView(calcViewBox(fitted, cx, cy, 100 / percent), true);
    this.publishZoom();
  };

  /**
   * Starts a pan. Takes the press position only, so the component can hand it
   * a React mouse event; the drag itself is followed on the window, which keeps
   * it going when the pointer leaves the SVG.
   */
  startPan = (press: { clientX: number; clientY: number }) => {
    const svg = this.svg;
    if (!svg) return;
    this.panned = false;
    const rect = svg.getBoundingClientRect();
    const start = { cx: press.clientX, cy: press.clientY, ...this.view };
    const svgUnitsPerPx = Math.max(start.w / rect.width, start.h / rect.height);
    svg.style.cursor = 'grabbing';

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - start.cx;
      const dy = ev.clientY - start.cy;
      if (Math.hypot(dx, dy) > this.options.dragThreshold) this.panned = true;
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
    if (!svg) return;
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

  /** Reports the level the view is now at, relative to the fitted view. */
  private publishZoom = () => {
    const fitted = this.fitted;
    if (!fitted) return;
    this.zoomHandler.notify((fitted.w / this.view.w) * 100);
  };

  /**
   * Writes `view` to the SVG. With `updateSizes`, also rescales the custom
   * properties the map's marks are drawn with, so nodes, edges and labels keep
   * their apparent size as the view grows or shrinks.
   */
  private applyView = (view: View, updateSizes = false) => {
    this.view = view;
    const svg = this.svg;
    if (!svg) return;
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    if (!updateSizes) return;

    const {
      nodeRadiusFrac,
      edgeWidthFrac,
      labelSizeFrac,
      robotBaseSizeFactor,
    } = this.options;
    const scaledRadius = view.w * nodeRadiusFrac;
    const nodeRadius = Math.min(scaledRadius, this.nodeRadiusMax);
    if (nodeRadius === this.lastNodeRadius) return;
    this.lastNodeRadius = nodeRadius;

    svg.style.setProperty('--node-radius', `${nodeRadius}px`);
    const robotRadius = nodeRadius * robotBaseSizeFactor;
    svg.style.setProperty('--robot-radius', `${robotRadius}px`);
    svg.style.setProperty('--robot-scale', `${robotRadius}`);
    if (nodeRadius === scaledRadius) {
      svg.style.setProperty('--edge-width', `${view.w * edgeWidthFrac}px`);
      svg.style.fontSize = `${view.w * labelSizeFrac}px`;
    } else {
      svg.style.setProperty(
        '--edge-width',
        `${nodeRadius * (edgeWidthFrac / nodeRadiusFrac)}px`,
      );
      svg.style.fontSize = `${nodeRadius * (labelSizeFrac / nodeRadiusFrac)}px`;
    }
  };
}
