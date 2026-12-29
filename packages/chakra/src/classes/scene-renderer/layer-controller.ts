import type { SceneLocation } from './types';
import type { SceneComponent, SceneEdge } from './components';
import type { SceneView } from './view';
import { draw } from './components';
import { el } from './svg-helpers';

/**
 * What one layer holds: its components, bottom first, since SVG paints in
 * document order. Kinds may be mixed, so a layer that wants its routes over
 * its dots simply lists the dots first.
 */
export interface SceneLayerContent {
  components?: SceneComponent[];
  /** CSS cursor over this layer's marks. */
  cursor?: string;
  /** When false the layer is decoration, and clicks fall through it. */
  pickable?: boolean;
  /**
   * Keeps only the marks near the camera in the scene, attaching and
   * detaching the rest as it moves. Off by default, and worth turning on for
   * a large static layer — a map's edges and its nodes — because what a zoom
   * costs goes with the number of elements in the scene rather than the
   * number of them on screen: zoomed in on a warehouse, nine marks in ten are
   * off the edge of it and still paying.
   *
   * A layer of a few dozen marks will never earn back the rectangle test per
   * mark, which is why this is asked for rather than assumed. What is
   * detached cannot be picked, which is what you want, and still counts
   * towards the size cap and towards the fit, which is also what you want:
   * the scene neither resizes nor reframes itself as you pan.
   */
  sparseAttach?: boolean;
}

/**
 * How far past the viewBox a sparse layer reaches, as a fraction of it. The
 * band is what makes the saving hold still: a pan inside what is already
 * attached moves nothing, and marks that come over the edge of the screen are
 * already there.
 */
const ATTACH_MARGIN = 0.5;

/**
 * How far the camera has to close in on a sparse layer before it is worth
 * choosing again. Zooming in only ever leaves marks attached that could be
 * dropped, so nothing is wrong until then — at a quarter of the attached
 * band, which is half the view it was chosen for, this is one pass per
 * halving of the view.
 */
const RECULL_SHRINK = 0.25;

/** A layer as this class holds it: the group, what goes in it, and what is. */
interface SceneLayer {
  group: SVGGElement;
  content: SceneLayerContent;
  /** Every mark the layer holds, drawn, in the order they stack. */
  entries: { mark: SVGElement; box: SceneView }[];
  /**
   * The band the marks in the scene were chosen for, or null when all of them
   * are in it and there is nothing to choose.
   */
  attachedTo: SceneView | null;
}

/**
 * The layers of one SVG: what each holds, what order they stack in, whether
 * they are painted, and the drawing of them.
 *
 * It knows nothing about the camera as a thing, only as a rectangle. What the
 * camera needs of the scene it asks for — {@link getPoints} to frame,
 * {@link getEdges} to measure — and `onEdgesChanged` tells it when that
 * measurement is stale. What this needs of the camera is where it is, which
 * it is told through {@link cullTo}, and which only the layers that attach
 * just what is near it make anything of.
 *
 * Methods are arrow fields so they stay bound when passed as callbacks.
 */
export class LayerController {
  private root: SVGSVGElement;
  private onEdgesChanged?: () => void;

  private layerOrder: string[] = [];
  private layers = new Map<string, SceneLayer>();
  /**
   * Where the camera is, for the layers that only attach what is near it.
   * Null until the camera has said, which is before any layer is drawn.
   */
  private view: SceneView | null = null;

  constructor(init: {
    /** The element the layer groups are appended to. */
    root: SVGSVGElement;
    /**
     * Called when a layer's edges may have changed, since mark size is capped
     * against how far apart things are.
     */
    onEdgesChanged?: () => void;
  }) {
    this.root = init.root;
    this.onEdgesChanged = init.onEdgesChanged;
  }

  /** Forgets every layer. The element itself is the caller's to empty. */
  destroy = () => {
    this.layers.clear();
    this.layerOrder = [];
  };

  /**
   * Writes the layers into the scene, bottom first: `ids` is the whole set and
   * the order they stack in. Layers that do not exist yet start empty, and any
   * the list leaves out are taken out of the scene.
   */
  attachLayersToScene = (ids: string[]) => {
    for (const [id, layer] of this.layers) {
      if (!ids.includes(id)) {
        layer.group.remove();
        this.layers.delete(id);
      }
    }
    for (const id of ids) {
      if (this.layers.has(id)) continue;
      const group = el('g', { 'data-layer-id': id });
      this.layers.set(id, {
        group,
        content: {},
        entries: [],
        attachedTo: null,
      });
    }
    // Appending a node that is already in the document moves it rather than
    // copying it, so walking the list and appending each group in turn leaves
    // the whole stack in that order, whether a group is new or was already
    // here. The groups themselves are reused, so nothing drawn is lost; SVG
    // paints in document order, which is why the bottom layer goes first.
    this.root.append(...ids.map((id) => this.layers.get(id)!.group));
    this.layerOrder = [...ids];
  };

  /** Replaces what layer `id` holds. The layer must have been attached. */
  setLayer = (id: string, content: SceneLayerContent) => {
    const layer = this.layers.get(id);
    if (!layer) return;
    const hadEdges = hasEdges(layer.content);
    layer.content = content;
    this.drawLayer(id);
    if (hadEdges || hasEdges(content)) this.onEdgesChanged?.();
  };

  /** Empties layer `id`, keeping its place in the stack. */
  clearLayer = (id: string) => this.setLayer(id, {});

  /**
   * Shows or hides the layers named, in one go: a panel of toggles can hand
   * over its whole state, showing some and hiding others, rather than calling
   * once per switch. Layers the scene does not have are skipped.
   *
   * A layer keeps what it holds and its place in the stack, and nothing is
   * drawn or thrown away: this writes one style each, so a layer can be turned
   * on and off as often as you like. What is hidden still counts towards the
   * size cap and towards whatever the camera is fitted to, so marks do not
   * resize as layers come and go. A layer starts visible and stays hidden
   * until it is shown again, through a `setLayer` as well; only one taken out
   * of the scene and attached afresh starts over.
   */
  setLayerVisibilities = (visibilities: { id: string; visible: boolean }[]) => {
    for (const { id, visible } of visibilities) {
      const layer = this.layers.get(id);
      if (!layer) continue;
      layer.group.style.display = visible ? '' : 'none';
    }
  };

  /** Whether layer `id` is painted. A layer the scene does not have is not. */
  isLayerVisible = (id: string) => {
    const layer = this.layers.get(id);
    return layer !== undefined && layer.group.style.display !== 'none';
  };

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

  /**
   * Every point the named layers put in the scene, or the whole scene when
   * none are named. This is what a fit is framed against.
   */
  getPoints = (ids?: string[]): SceneLocation[] => {
    const points: SceneLocation[] = [];
    for (const id of ids ?? this.layerOrder) {
      const content = this.layers.get(id)?.content;
      if (content) points.push(...layerPoints(content));
    }
    return points;
  };

  /** Every edge in the scene, which the size cap is measured against. */
  getEdges = (): SceneEdge[] => {
    const edges: SceneEdge[] = [];
    for (const { content } of this.layers.values()) {
      for (const component of content.components ?? []) {
        if (component.kind === 'edge') edges.push(component);
      }
    }
    return edges;
  };

  /**
   * Takes the camera's word for where it is, and chooses again what the
   * layers that only attach what is near it hold. Cheap to call on every
   * frame: a layer whose band still covers the view is left alone, so a pan
   * or a zoom inside what is already attached costs one rectangle test each.
   *
   * Layers that do not ask for this are untouched, and the camera is
   * remembered either way, since a layer drawn later is chosen for it.
   */
  cullTo = (view: SceneView) => {
    this.view = view;
    for (const layer of this.layers.values()) {
      if (!layer.content.sparseAttach) continue;
      if (!escapes(layer.attachedTo, view)) continue;
      this.attachNear(layer, view);
    }
  };

  /**
   * How many of layer `id`'s marks are in the scene, against how many it
   * holds. The two part only where {@link SceneLayerContent.sparseAttach} is
   * on, and watching them part is how you see it working.
   */
  getAttachedCount = (id: string) => {
    const entries = this.layers.get(id)?.entries ?? [];
    let attached = 0;
    for (const { mark } of entries) if (mark.parentNode) attached++;
    return { attached, total: entries.length };
  };

  /** Redraws every layer, e.g. after an option change. */
  redraw = () => {
    for (const id of this.layerOrder) this.drawLayer(id);
  };

  /**
   * Draws what layer `id` holds into its group, replacing whatever was there.
   * The components are drawn in the order they are listed, which is the order
   * they stack in.
   */
  private drawLayer = (id: string) => {
    const layer = this.layers.get(id);
    if (!layer) return;
    const { group, content } = layer;
    group.style.cursor = content.cursor ?? '';
    group.style.pointerEvents = content.pickable === false ? 'none' : '';

    layer.entries = (content.components ?? []).map((component) => ({
      mark: draw(component),
      box: componentBox(component),
    }));
    layer.attachedTo = null;
    group.replaceChildren();

    // Without a camera to measure against there is nothing to choose by, so
    // the layer goes in whole and the first cull trims it.
    if (content.sparseAttach && this.view) {
      this.attachNear(layer, this.view);
      return;
    }
    const marks = document.createDocumentFragment();
    for (const { mark } of layer.entries) marks.append(mark);
    group.append(marks);
  };

  /**
   * Puts the marks that reach into the band around `view` in the scene and
   * takes the rest out, leaving them in the order they stack: a mark already
   * in the right place is not touched, so a cull costs only what has crossed
   * the edge of the band since the last one.
   */
  private attachNear = (layer: SceneLayer, view: SceneView) => {
    const band = grow(view, ATTACH_MARGIN);
    layer.attachedTo = band;
    let last: SVGElement | null = null;
    for (const { mark, box } of layer.entries) {
      if (!overlaps(box, band)) {
        mark.remove();
        continue;
      }
      // Inserting after the last mark that stayed keeps the stack in the
      // order the layer lists it, however many have come and gone between.
      if (mark.parentNode !== layer.group) {
        layer.group.insertBefore(
          mark,
          last ? last.nextSibling : layer.group.firstChild,
        );
      }
      last = mark;
    }
  };
}

/** Grows `view` by `margin` of its own size on every side. */
function grow(view: SceneView, margin: number): SceneView {
  return {
    x: view.x - view.w * margin,
    y: view.y - view.h * margin,
    w: view.w * (1 + margin * 2),
    h: view.h * (1 + margin * 2),
  };
}

/** Whether the two rectangles touch at all. */
function overlaps(a: SceneView, b: SceneView): boolean {
  return (
    a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h
  );
}

/**
 * Whether `view` has left what was chosen for `band`: either it has moved or
 * grown past the edge of it, and marks that should be in the scene are not,
 * or it has closed in far enough that most of the band is off screen and the
 * marks still in it are worth dropping.
 */
function escapes(band: SceneView | null, view: SceneView): boolean {
  if (!band) return true;
  if (
    view.x < band.x ||
    view.y < band.y ||
    view.x + view.w > band.x + band.w ||
    view.y + view.h > band.y + band.h
  ) {
    return true;
  }
  return view.w < band.w * RECULL_SHRINK;
}

/**
 * The box a component covers, in SVG coordinates, from the component itself:
 * reading it off the drawn element would mean a layout, and this is wanted
 * before the mark is ever in the scene. Mark size is left out of it — a dot
 * is a point here — because sizes are scene units, which change with the
 * camera; the band around the view is the slack that covers them, and the
 * labels hanging off them.
 */
function componentBox(component: SceneComponent): SceneView {
  switch (component.kind) {
    case 'edge':
      return boxOf([component.start, component.end]);
    case 'path':
      return boxOf(component.points);
    case 'image':
      // The one size in scene coordinates, so it belongs in the box. Rotation
      // is about a corner, which the full size on each side covers.
      return grow(boxOf([component.position]), component.size);
    default:
      return boxOf([component.position]);
  }
}

/** The box `points` fit in, with Y negated for SVG as every draw does it. */
function boxOf(points: SceneLocation[]): SceneView {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, -point.y);
    maxY = Math.max(maxY, -point.y);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** Whether `content` holds an edge, which the size cap is measured against. */
function hasEdges(content: SceneLayerContent): boolean {
  return content.components?.some((c) => c.kind === 'edge') ?? false;
}

/** Every point `content` puts in the scene, for framing it. */
function layerPoints(content: SceneLayerContent): SceneLocation[] {
  const points: SceneLocation[] = [];
  for (const component of content.components ?? []) {
    switch (component.kind) {
      case 'edge':
        points.push(component.start, component.end);
        break;
      case 'path':
        points.push(...component.points);
        break;
      default:
        points.push(component.position);
    }
  }
  return points;
}
