import type { SceneLocation } from './types';
import type { SceneComponent, SceneEdge } from './components';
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
}

/**
 * The layers of one SVG: what each holds, what order they stack in, whether
 * they are painted, and the drawing of them.
 *
 * It knows nothing about the camera. What the camera needs of the scene it
 * asks for — {@link getPoints} to frame, {@link getEdges} to measure — and
 * `onEdgesChanged` tells it when that measurement is stale.
 *
 * Methods are arrow fields so they stay bound when passed as callbacks.
 */
export class LayerController {
  private root: SVGSVGElement;
  private onEdgesChanged?: () => void;

  private layerOrder: string[] = [];
  private layers = new Map<
    string,
    { group: SVGGElement; content: SceneLayerContent }
  >();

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
      this.layers.set(id, { group, content: {} });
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

    const marks = document.createDocumentFragment();
    for (const component of content.components ?? []) {
      marks.append(draw(component));
    }
    group.replaceChildren(marks);
  };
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
