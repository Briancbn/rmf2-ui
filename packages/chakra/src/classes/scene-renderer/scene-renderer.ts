import { ZoomHandler } from '../zoom-handler';
import type { SceneComponentKind } from './components';
import type { ViewControllerOptions } from './view-controller';
import { ViewController } from './view-controller';
import type { SceneLayerContent } from './layer-controller';
import { LayerController } from './layer-controller';
import { createSceneSvg } from './svg-helpers';

/**
 * Everything the renderer takes, which is the sum of what its controllers
 * read. Only the camera has options of its own so far.
 */
export type SceneRendererOptions = ViewControllerOptions;

/** What was clicked. */
export interface ScenePick {
  layerId: string;
  entryId: string;
  kind: SceneComponentKind;
}

/**
 * Draws a scene into an SVG of its own and works the camera over it.
 *
 * The scene is given as layers, stacked in the order they are attached, each
 * holding one list of components. Nothing above this class touches the DOM: a
 * consumer translates whatever it has into those components, hands over a
 * layer at a time, and listens for picks. React, where it is used from React,
 * renders the container and nothing inside it.
 *
 * The work itself is split in two, and this class only puts them together:
 * {@link LayerController} holds what is drawn, {@link ViewController} holds
 * the camera over it, and neither knows the other. The pieces the two share
 * meet here — a fit frames the layers' points, a change of edges rescales the
 * camera, and a click is a pick unless the camera says it ended a pan — and
 * both are handed out through {@link getLayerController} and
 * {@link getViewController}, so a component that wants to drive one directly
 * can, without going through this facade.
 *
 * Methods are arrow fields so they stay bound when passed as callbacks.
 */
export class SceneRenderer {
  private container: HTMLElement;
  private svg: SVGSVGElement;
  private view: ViewController;
  private layers: LayerController;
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

    const svg = createSceneSvg();
    container.replaceChildren(svg);
    this.svg = svg;

    this.layers = new LayerController({
      root: svg,
      onEdgesChanged: this.rescale,
    });
    this.view = new ViewController({
      svg,
      zoomHandler,
      onViewChanged: this.layers.cullTo,
      options,
    });
    svg.addEventListener('click', this.onClick);
  }

  /** The camera, to read or to drive. */
  getViewController = () => this.view;

  /** The layers, to read or to write. */
  getLayerController = () => this.layers;

  /** The zoom readout and fit registry this renderer publishes to. */
  getZoomHandler = () => this.view.getZoomHandler();

  /** Tears the scene down and gives the container back empty. */
  destroy = () => {
    this.svg.removeEventListener('click', this.onClick);
    this.view.destroy();
    this.layers.destroy();
    this.pickListeners.clear();
    this.container.replaceChildren();
  };

  /**
   * Picks up new options. Only the ones given are overwritten; the rest keep
   * the value they already have.
   */
  setOptions = (options: SceneRendererOptions = {}) => {
    this.view.setOptions(options);
    // Sizes and offsets are written into the marks, so anything already drawn
    // has to be drawn again.
    this.rescale();
    this.layers.redraw();
  };

  /**
   * Writes the layers into the SVG, bottom first: `ids` is the whole set and
   * the order they stack in. Layers that do not exist yet start empty, and any
   * the list leaves out are taken out of the scene.
   */
  attachLayersToScene = (ids: string[]) => this.layers.attachLayersToScene(ids);

  /** Replaces what layer `id` holds. The layer must have been attached. */
  setLayer = (id: string, content: SceneLayerContent) =>
    this.layers.setLayer(id, content);

  /** Empties layer `id`, keeping its place in the stack. */
  clearLayer = (id: string) => this.layers.clearLayer(id);

  /**
   * Shows or hides the layers named, in one go, without drawing or discarding
   * anything. Layers the scene does not have are skipped.
   */
  setLayerVisibilities = (visibilities: { id: string; visible: boolean }[]) =>
    this.layers.setLayerVisibilities(visibilities);

  /** Whether layer `id` is painted. A layer the scene does not have is not. */
  isLayerVisible = (id: string) => this.layers.isLayerVisible(id);

  /**
   * How many of layer `id`'s marks are in the scene, against how many it
   * holds. The two part only where {@link SceneLayerContent.sparseAttach} is
   * on, and watching them part is how you see it working.
   */
  getAttachedCount = (id: string) => this.layers.getAttachedCount(id);

  /** What layer `id` holds, as it was given: read it, do not edit it. */
  getLayer = (id: string) => this.layers.getLayer(id);

  /** What the named layers hold, skipping any the scene does not have. */
  getLayers = (ids: string[]) => this.layers.getLayers(ids);

  /** The ids of every layer in the scene, bottom first. */
  getLayerIds = () => this.layers.getLayerIds();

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
  resetZoom = (layerIds?: string[]) =>
    this.view.resetZoom(this.layers.getPoints(layerIds));

  /** Zooms to `percent` of the framed view, about its centre. */
  zoomTo = (percent: number) => this.view.zoomTo(percent);

  /** Measures the camera against the edges the layers now hold. */
  private rescale = () => this.view.rescale(this.layers.getEdges());

  private onClick = (ev: MouseEvent) => {
    // The press that ended here moved far enough to be a pan, so the click it
    // produced is not a pick.
    if (this.view.isPanning()) return;
    const target = (ev.target as Element | null)?.closest('[data-entry-id]');
    const layer = target?.closest('[data-layer-id]');
    const pick: ScenePick | null =
      target && layer
        ? {
            layerId: layer.getAttribute('data-layer-id')!,
            entryId: target.getAttribute('data-entry-id')!,
            kind: target.getAttribute('data-entry-kind') as SceneComponentKind,
          }
        : null;
    this.pickListeners.forEach((cb) => cb(pick));
  };
}
