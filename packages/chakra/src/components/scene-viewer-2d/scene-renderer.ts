import { ZoomHandler } from './zoom-handler';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface Location {
  x: number;
  y: number;
}

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Shown until something has been fitted. */
const INITIAL_VIEW: View = { x: -5, y: -5, w: 10, h: 10 };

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

/** A dot, optionally labelled. The thing a map is a graph of. */
export interface SceneNode {
  id: string;
  position: Location;
  /** Defaults to `currentColor`. */
  color?: string;
  /** Defaults to {@link NODE_RADIUS}. */
  radius?: SceneSize;
  label?: string;
  /** Defaults to `currentColor`. */
  labelColor?: string;
  /**
   * Where the label sits, in units of the dot's radius, Y-up. Defaults to
   * {@link LABEL_OFFSET}: directly above the dot.
   */
  labelOffset?: Location;
}

/** A straight connection between two points. */
export interface SceneEdge {
  id: string;
  start: Location;
  end: Location;
  /** Defaults to `currentColor`. */
  color?: string;
  opacity?: number;
  /** Defaults to {@link EDGE_WIDTH}. */
  width?: SceneSize;
  /** An SVG dash pattern, in scene coordinates. */
  dash?: string;
}

/**
 * A decoration at a point: a halo, a ring, a step marker. Effects say what a
 * place currently means, so they are the layers that change as state does,
 * while the nodes and edges under them stay put.
 */
export interface SceneEffect {
  id: string;
  position: Location;
  size: SceneSize;
  /** Defaults to `circle`. A diamond is a square on its corner. */
  shape?: 'circle' | 'diamond';
  /** Defaults to `currentColor`. Pass `none` for an outline. */
  fill?: string;
  stroke?: string;
  strokeWidth?: SceneSize;
  opacity?: number;
}

/**
 * A marker for something that moves and can be selected, drawn as a body with
 * a heading and a label.
 */
export interface SceneMarker {
  kind: 'marker';
  id: string;
  position: Location;
  /** Heading in radians, counter-clockwise, in scene space. */
  heading?: number;
  color: string;
  label?: string;
  /** Defaults to {@link MARKER_RADIUS}. */
  radius?: SceneSize;
  /**
   * Where the label sits, in units of the marker's radius, Y-up. Defaults to
   * {@link MARKER_LABEL_OFFSET}: clear above the body.
   */
  labelOffset?: Location;
  /** Draws the selection outline. */
  selected?: boolean;
}

/** A route through the scene. */
export interface ScenePath {
  kind: 'path';
  id: string;
  points: Location[];
  color: string;
  /** Defaults to {@link EDGE_WIDTH}. */
  width?: SceneSize;
  /** An SVG dash pattern, in scene coordinates. */
  dash?: string;
  opacity?: number;
  rounded?: boolean;
}

/** A bitmap laid into the scene, such as a floor plan. */
export interface SceneImage {
  kind: 'image';
  id: string;
  href: string;
  position: Location;
  /** Width and height in scene coordinates: this one zooms with the map. */
  size: number;
  /** Clockwise rotation in degrees about `position`. */
  rotation?: number;
}

export type SceneComponent = SceneMarker | ScenePath | SceneImage;

export type SceneEntryKind =
  | 'node'
  | 'edge'
  | 'effect'
  | SceneComponent['kind'];

/** What one layer holds. Every field is optional: layers may mix kinds. */
export interface SceneLayerContent {
  nodes?: SceneNode[];
  edges?: SceneEdge[];
  effects?: SceneEffect[];
  components?: SceneComponent[];
  /** CSS cursor over this layer's marks. */
  cursor?: string;
  /** When false the layer is decoration, and clicks fall through it. */
  pickable?: boolean;
}

/** What was clicked. */
export interface ScenePick {
  layerId: string;
  entryId: string;
  kind: SceneEntryKind;
}

export interface SceneRendererOptions {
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

const DEFAULT_OPTIONS: Required<SceneRendererOptions> = {
  sceneUnitFrac: 0.012,
  sceneUnitToEdgeLengthMaxRatio: 0.1,
  wheelFactor: 1.1,
  dragThreshold: 4,
  fitPadding: 0.02,
};

/** What a node is drawn at when it does not say, in scene units. */
const NODE_RADIUS = 1;
/** What an edge is drawn at when it does not say, in scene units. */
const EDGE_WIDTH = 1 / 3;
/** What a marker's body is drawn at when it does not say, in scene units. */
const MARKER_RADIUS = 1.5;
/** Label font size, in scene units. */
const LABEL_SIZE = 1.75;
/** Where a node's label sits when it does not say, in units of its radius. */
const LABEL_OFFSET = { x: 0, y: 1.4 };
/** Where a marker's label sits when it does not say, in units of its radius. */
const MARKER_LABEL_OFFSET = { x: 0, y: 2.2 };

/** The heading arrow, in units of the marker radius. */
const MARKER_ARROW = '1.5,0 -1.2,0.8 -1.2,-0.8';

/** The scene unit as a length, and the same number without units. */
const UNIT_VAR = 'var(--scene-unit)';
const UNIT_SCALE_VAR = 'var(--scene-unit-scale)';

/** Returns a new view zoomed by `scale` around the scene-space point (cx, cy). */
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

/** Returns the view that frames `points`, with `padding` around them. */
export function fitView(points: Location[], padding: number): View {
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

/** Returns the median length of `edges`, or Infinity if there are none. */
export function medianEdgeLength(edges: SceneEdge[]): number {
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

function el<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number | undefined>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) node.setAttribute(key, `${value}`);
  }
  return node;
}

/** Writes a size as a CSS length: so many scene units. */
function cssSize(size: SceneSize, factor = 1): string {
  return cssTimes(size * factor, UNIT_VAR);
}

/**
 * Writes a size as a bare CSS number, for `scale()` and the like, where a
 * length would not be taken.
 */
function cssScale(size: SceneSize, factor = 1): string {
  return cssTimes(size * factor, UNIT_SCALE_VAR);
}

function cssTimes(times: number, value: string): string {
  if (times === 0) return '0';
  return times === 1 ? value : `calc(${times} * ${value})`;
}

/**
 * Draws a scene into an SVG of its own and works the camera over it.
 *
 * The scene is given as layers, stacked in the order they are declared, each
 * holding nodes, edges, effects and components. Nothing above this class
 * touches the DOM: a consumer translates whatever it has into these entries,
 * hands over a layer at a time, and listens for picks. React, where it is used
 * from React, renders the container and nothing inside it.
 *
 * The camera lives here too, because every part of it — the `viewBox`, the
 * unit marks are drawn in, the pan that writes on every mousemove and the
 * wheel zoom that writes on every frame — is state that would be wasted in a
 * component. Only the zoom level leaves, published to the `ZoomHandler` for a
 * readout to display.
 *
 * Methods are arrow fields so they stay bound when passed as callbacks.
 */
export class SceneRenderer {
  private container: HTMLElement;
  private svg: SVGSVGElement;
  private zoomHandler: ZoomHandler;
  private options: Required<SceneRendererOptions> = DEFAULT_OPTIONS;

  private layerOrder: string[] = [];
  private layers = new Map<
    string,
    { group: SVGGElement; content: SceneLayerContent }
  >();

  private view: View = INITIAL_VIEW;
  /** The view every zoom level is measured against: framed is zoom level 100. */
  private zoomBaseView: View | null = null;
  private sceneUnitMax = Infinity;
  private lastSceneUnit = -1;
  private wheelRaf: number | null = null;
  /** Whether the press being held, or the one that just ended, is a pan. */
  private isPanning = false;
  private pickListeners = new Set<(pick: ScenePick | null) => void>();

  constructor(
    initOptions: SceneRendererOptions & {
      /** The element the scene is drawn into. Its contents are replaced. */
      container: HTMLElement;
      /**
       * Where the zoom level is published and fit modes are registered. Pass
       * one to share it with controls that outlive the renderer; otherwise the
       * renderer keeps one of its own, reachable through `getZoomHandler`.
       */
      zoomHandler?: ZoomHandler;
    },
  ) {
    const { container, zoomHandler, ...options } = initOptions;
    this.container = container;
    this.zoomHandler = zoomHandler ?? new ZoomHandler();

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'block';
    svg.style.position = 'relative';
    svg.style.touchAction = 'none';
    container.replaceChildren(svg);
    this.svg = svg;
    // Taking the options writes the first viewBox and the unit with it.
    this.setOptions(options);

    svg.addEventListener('wheel', this.onWheel, { passive: false });
    svg.addEventListener('mousedown', this.onMouseDown);
    svg.addEventListener('click', this.onClick);
  }

  /** The zoom readout and fit registry this renderer publishes to. */
  getZoomHandler = () => this.zoomHandler;

  /** Tears the scene down and gives the container back empty. */
  destroy = () => {
    this.svg.removeEventListener('wheel', this.onWheel);
    this.svg.removeEventListener('mousedown', this.onMouseDown);
    this.svg.removeEventListener('click', this.onClick);
    if (this.wheelRaf !== null) cancelAnimationFrame(this.wheelRaf);
    this.wheelRaf = null;
    this.pickListeners.clear();
    this.layers.clear();
    this.layerOrder = [];
    this.container.replaceChildren();
  };

  /**
   * Picks up new options. Only the ones given are overwritten; the rest keep
   * the value they already have.
   */
  setOptions = (options: SceneRendererOptions = {}) => {
    this.options = { ...this.options, ...options };
    // Sizes and offsets are written into the marks, so anything already drawn
    // has to be drawn again. With no layers yet this just writes the unit.
    this.rescale();
    this.redraw();
  };

  /**
   * Writes the layers into the SVG, bottom first: `ids` is the whole set and
   * the order they stack in. Layers that do not exist yet start empty, and any
   * the list leaves out are taken out of the scene.
   */
  renderLayers = (ids: string[]) => {
    for (const [id, layer] of this.layers) {
      if (!ids.includes(id)) {
        layer.group.remove();
        this.layers.delete(id);
      }
    }
    for (const id of ids) {
      if (this.layers.has(id)) continue;
      const group = el('g', { 'data-layer-id': id });
      this.layers.set(id, { group, content: {} });
    }
    // Appending a node that is already in the document moves it rather than
    // copying it, so walking the list and appending each group in turn leaves
    // the whole stack in that order, whether a group is new or was already
    // here. The groups themselves are reused, so nothing drawn is lost; SVG
    // paints in document order, which is why the bottom layer goes first.
    this.svg.append(...ids.map((id) => this.layers.get(id)!.group));
    this.layerOrder = [...ids];
  };

  /** Replaces what layer `id` holds. The layer must have been declared. */
  setLayer = (id: string, content: SceneLayerContent) => {
    const layer = this.layers.get(id);
    if (!layer) return;
    const hadEdges = (layer.content.edges?.length ?? 0) > 0;
    layer.content = content;
    this.drawLayer(id);
    // Node size is capped against how far apart things are, so a change of
    // edges changes every mark's size.
    if (hadEdges || content.edges?.length) this.rescale();
  };

  /** Empties layer `id`, keeping its place in the stack. */
  clearLayer = (id: string) => this.setLayer(id, {});

  /**
   * What layer `id` holds, or undefined if the scene has no such layer. This
   * is the content as it was given, not a copy: read it, do not edit it.
   */
  getLayer = (id: string) => this.layers.get(id)?.content;

  /** What the named layers hold, skipping any the scene does not have. */
  getLayers = (ids: string[]) =>
    ids.flatMap((id) => {
      const content = this.getLayer(id);
      return content ? [{ id, content }] : [];
    });

  /** The ids of every layer in the scene, bottom first. */
  getLayerIds = () => [...this.layerOrder];

  /** Registers `cb` for clicks. Returns the unsubscribe function. */
  onPick = (cb: (pick: ScenePick | null) => void) => {
    this.pickListeners.add(cb);
    return () => {
      this.pickListeners.delete(cb);
    };
  };

  /**
   * Frames the named layers, or the whole scene when none are named, and takes
   * that view as zoom level 100: the zoom readout goes back to 100% and every
   * later zoom is measured against this framing.
   */
  resetZoom = (layerIds?: string[]) => {
    const ids = layerIds ?? this.layerOrder;
    const points: Location[] = [];
    for (const id of ids) {
      const content = this.layers.get(id)?.content;
      if (!content) continue;
      for (const node of content.nodes ?? []) points.push(node.position);
      for (const edge of content.edges ?? []) points.push(edge.start, edge.end);
      for (const effect of content.effects ?? []) points.push(effect.position);
      for (const component of content.components ?? []) {
        if (component.kind === 'path') points.push(...component.points);
        else points.push(component.position);
      }
    }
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

  /** Redraws every layer, e.g. after an option change. */
  private redraw = () => {
    for (const id of this.layerOrder) this.drawLayer(id);
  };

  private drawLayer = (id: string) => {
    const layer = this.layers.get(id);
    if (!layer) return;
    const { group, content } = layer;
    group.style.cursor = content.cursor ?? '';
    group.style.pointerEvents = content.pickable === false ? 'none' : '';

    const marks = document.createDocumentFragment();
    for (const node of content.nodes ?? []) marks.append(this.drawNode(node));
    for (const edge of content.edges ?? []) marks.append(this.drawEdge(edge));
    for (const effect of content.effects ?? []) {
      marks.append(this.drawEffect(effect));
    }
    for (const component of content.components ?? []) {
      marks.append(this.drawComponent(component));
    }
    group.replaceChildren(marks);
  };

  private drawNode = (node: SceneNode) => {
    const radius = node.radius ?? NODE_RADIUS;
    const group = entry('g', node.id, 'node');
    const dot = el('circle', {
      cx: node.position.x,
      cy: -node.position.y,
      fill: node.color ?? 'currentColor',
    });
    dot.style.setProperty('r', cssSize(radius));
    group.append(dot);

    if (node.label !== undefined) {
      const label = el('text', {
        x: node.position.x,
        y: -node.position.y,
        'text-anchor': 'middle',
        fill: node.labelColor ?? 'currentColor',
      });
      const offset = node.labelOffset ?? LABEL_OFFSET;
      label.style.transform = `translate(${cssSize(radius, offset.x)}, ${cssSize(radius, -offset.y)})`;
      label.textContent = node.label;
      group.append(label);
    }
    return group;
  };

  private drawEdge = (edge: SceneEdge) => {
    const line = entry('line', edge.id, 'edge', {
      x1: edge.start.x,
      y1: -edge.start.y,
      x2: edge.end.x,
      y2: -edge.end.y,
      stroke: edge.color ?? 'currentColor',
      'stroke-opacity': edge.opacity,
      'stroke-dasharray': edge.dash,
    });
    line.style.setProperty('stroke-width', cssSize(edge.width ?? EDGE_WIDTH));
    return line;
  };

  private drawEffect = (effect: SceneEffect) => {
    const fill = effect.fill ?? 'currentColor';
    if (effect.shape === 'diamond') {
      const mark = entry('rect', effect.id, 'effect', {
        x: effect.position.x,
        y: -effect.position.y,
        fill,
        opacity: effect.opacity,
      });
      // The square is laid on the point, pulled back by half its side and
      // turned about the point itself, which puts a corner at the top.
      mark.style.width = cssSize(effect.size);
      mark.style.height = cssSize(effect.size);
      mark.style.transform = `translate(${cssSize(effect.size, -0.5)}, ${cssSize(effect.size, -0.5)}) rotate(45deg)`;
      mark.style.transformOrigin = `${effect.position.x}px ${-effect.position.y}px`;
      return mark;
    }

    const mark = entry('circle', effect.id, 'effect', {
      cx: effect.position.x,
      cy: -effect.position.y,
      fill,
      stroke: effect.stroke,
      opacity: effect.opacity,
    });
    mark.style.setProperty('r', cssSize(effect.size));
    if (effect.strokeWidth !== undefined) {
      mark.style.setProperty('stroke-width', cssSize(effect.strokeWidth));
    }
    return mark;
  };

  private drawComponent = (component: SceneComponent) => {
    switch (component.kind) {
      case 'marker':
        return this.drawMarker(component);
      case 'path':
        return this.drawPath(component);
      case 'image':
        return this.drawImage(component);
    }
  };

  private drawMarker = (marker: SceneMarker) => {
    const radius = marker.radius ?? MARKER_RADIUS;
    const group = entry('g', marker.id, 'marker', {
      transform: `translate(${marker.position.x}, ${-marker.position.y})`,
    });
    group.style.cursor = 'pointer';

    if (marker.selected) {
      const ring = el('circle', { fill: 'none', stroke: marker.color });
      ring.style.setProperty('r', cssSize(radius));
      ring.style.setProperty('stroke-width', cssSize(radius, 0.12));
      ring.style.setProperty('stroke-opacity', '0.8');
      group.append(ring);
    }

    const body = el('circle', { fill: marker.color, opacity: 0.25 });
    body.style.setProperty('r', cssSize(radius));
    group.append(body);

    const heading = el('g', {});
    // The arrow is drawn in units of the marker radius, so it is scaled rather
    // than recomputed when the camera moves. `scale` takes a number, not a
    // length, so this one rides the unitless twin of the unit.
    const degrees = -((marker.heading ?? 0) * 180) / Math.PI;
    heading.style.transform = `rotate(${degrees}deg) scale(${cssScale(radius)})`;
    heading.append(el('polygon', { points: MARKER_ARROW, fill: marker.color }));
    group.append(heading);

    if (marker.label !== undefined) {
      const label = el('text', {
        'text-anchor': 'middle',
        fill: marker.color,
        'font-weight': 700,
      });
      const offset = marker.labelOffset ?? MARKER_LABEL_OFFSET;
      label.style.transform = `translate(${cssSize(radius, offset.x)}, ${cssSize(radius, -offset.y)})`;
      label.textContent = marker.label;
      group.append(label);
    }
    return group;
  };

  private drawPath = (path: ScenePath) => {
    const line = entry('polyline', path.id, 'path', {
      points: path.points.map((p) => `${p.x},${-p.y}`).join(' '),
      fill: 'none',
      stroke: path.color,
      opacity: path.opacity,
      'stroke-dasharray': path.dash,
      'stroke-linecap': path.rounded ? 'round' : undefined,
      'stroke-linejoin': path.rounded ? 'round' : undefined,
    });
    line.style.setProperty('stroke-width', cssSize(path.width ?? EDGE_WIDTH));
    return line;
  };

  private drawImage = (image: SceneImage) => {
    const group = entry('g', image.id, 'image');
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
    return group;
  };

  private onClick = (ev: MouseEvent) => {
    // The press that ended here moved far enough to be a pan, so the click it
    // produced is not a pick.
    if (this.isPanning) return;
    const target = (ev.target as Element | null)?.closest('[data-entry-id]');
    const layer = target?.closest('[data-layer-id]');
    const pick: ScenePick | null =
      target && layer
        ? {
            layerId: layer.getAttribute('data-layer-id')!,
            entryId: target.getAttribute('data-entry-id')!,
            kind: target.getAttribute('data-entry-kind') as SceneEntryKind,
          }
        : null;
    this.pickListeners.forEach((cb) => cb(pick));
  };

  /**
   * Starts a pan. The drag itself is followed on the window, which keeps it
   * going when the pointer leaves the SVG.
   */
  private onMouseDown = (press: MouseEvent) => {
    if (press.button !== 0) return;
    const svg = this.svg;
    this.isPanning = false;
    const rect = svg.getBoundingClientRect();
    const start = { cx: press.clientX, cy: press.clientY, ...this.view };
    const svgUnitsPerPx = Math.max(start.w / rect.width, start.h / rect.height);
    svg.style.cursor = 'grabbing';

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - start.cx;
      const dy = ev.clientY - start.cy;
      if (Math.hypot(dx, dy) > this.options.dragThreshold)
        this.isPanning = true;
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

  /** Reports the level the view is now at, relative to the base view. */
  private publishZoom = () => {
    const base = this.zoomBaseView;
    if (!base) return;
    this.zoomHandler.notify((base.w / this.view.w) * 100);
  };

  /** Recomputes the size cap and rewrites the unit against it. */
  private rescale = () => {
    const edges: SceneEdge[] = [];
    for (const { content } of this.layers.values()) {
      if (content.edges) edges.push(...content.edges);
    }
    this.sceneUnitMax =
      medianEdgeLength(edges) * this.options.sceneUnitToEdgeLengthMaxRatio;
    this.lastSceneUnit = -1;
    this.applyView(this.view, true);
  };

  /**
   * Writes `view` to the SVG. With `updateSizes`, also rewrites the scene unit
   * the marks are drawn in, so they keep their apparent size as the view grows
   * or shrinks.
   */
  private applyView = (view: View, updateSizes = false) => {
    this.view = view;
    const svg = this.svg;
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    if (!updateSizes) return;

    // Every mark rides the capped unit, so a dense map thins its edges and
    // shrinks its labels along with its dots. Below the cap this comes to the
    // same as measuring each one against the view itself.
    const unit = Math.min(
      view.w * this.options.sceneUnitFrac,
      this.sceneUnitMax,
    );
    if (unit === this.lastSceneUnit) return;
    this.lastSceneUnit = unit;

    svg.style.setProperty('--scene-unit', `${unit}px`);
    svg.style.setProperty('--scene-unit-scale', `${unit}`);
    svg.style.fontSize = `${unit * LABEL_SIZE}px`;
  };
}

/** Builds an element a pick can name. */
function entry<K extends keyof SVGElementTagNameMap>(
  name: K,
  id: string,
  kind: SceneEntryKind,
  attrs: Record<string, string | number | undefined> = {},
): SVGElementTagNameMap[K] {
  return el(name, { ...attrs, 'data-entry-id': id, 'data-entry-kind': kind });
}
