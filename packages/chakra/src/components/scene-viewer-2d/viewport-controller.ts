import type { SiteMap } from '@rmf2-ui/data';
import type { View } from './scene-viewer-2d-viewport-helpers';
import {
  calcNodeRadiusMax,
  calcViewBox,
  fitView,
} from './scene-viewer-2d-viewport-helpers';
import type { ZoomHandler } from './zoom-handler';

export interface ViewportControllerOptions {
  /** Node radius as a fraction of viewBox width. */
  nodeRadiusFrac: number;
  /** Edge stroke width as a fraction of viewBox width. */
  edgeWidthFrac: number;
  /** Label font size as a fraction of viewBox width. */
  labelSizeFrac: number;
  /** Max node radius relative to median edge length. */
  nodeRadiusToEdgeLengthMaxRatio: number;
  /** Zoom factor per mouse wheel tick. */
  wheelFactor: number;
  /** Pixel distance before a mouse press is treated as a pan. */
  dragThreshold: number;
  /** Padding around the map bounds on fit, as a fraction of the larger dimension. */
  fitPadding: number;
  /** Robot body radius as a multiple of the node radius. */
  robotBaseSizeFactor: number;
}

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
  private options: ViewportControllerOptions;

  constructor(zoomHandler: ZoomHandler, options: ViewportControllerOptions) {
    this.zoomHandler = zoomHandler;
    this.options = options;
  }

  /** The current viewBox, for the component's initial render. */
  getView = () => this.view;

  /**
   * Whether the press that just ended moved far enough to be a pan, in which
   * case the click it produced should be ignored.
   */
  didPan = () => this.panned;

  /** Picks up the viewport's props after a re-render. */
  setOptions = (options: ViewportControllerOptions) => {
    this.options = options;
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
