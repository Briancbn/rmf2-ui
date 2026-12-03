import { PlanPanelRoot } from '../plan-panel';
import { useSceneViewer2DPlanScrubber } from './use-scene-viewer-2d';

export function SceneViewer2DPlanPanel() {
  const scrubber = useSceneViewer2DPlanScrubber();
  return <PlanPanelRoot {...scrubber} />;
}
