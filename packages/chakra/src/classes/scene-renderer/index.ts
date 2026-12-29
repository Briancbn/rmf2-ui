export { SceneRenderer } from './scene-renderer';
export type { SceneRendererOptions, ScenePick } from './scene-renderer';

// The two halves of the work, handed out by the renderer's get functions.
export { ViewController } from './view-controller';
export type { ViewControllerOptions } from './view-controller';
export { LayerController } from './layer-controller';
export type { SceneLayerContent } from './layer-controller';

export type { SceneLocation, SceneSize } from './types';
export type { SceneView } from './view';
export { INITIAL_VIEW, calcViewBox, coveredView, fitView } from './view';

// The marks themselves: a type per kind, the defaults they fall back to, and
// the one draw function they are all dispatched through.
export type {
  SceneComponent,
  SceneComponentKind,
  SceneEdge,
  SceneEffect,
  SceneImage,
  SceneLabel,
  SceneLabelContent,
  SceneMarker,
  SceneNode,
  ScenePath,
} from './components';
export { DEFAULTS, draw as drawComponent } from './components';
