import type { ReactNode } from 'react';
import { PlanPanelRoot } from '../plan-panel';
import { useSceneViewer2DPlanScrubber } from './use-scene-viewer-2d';

export interface SceneViewer2DPlanPanelProps {
  children?: ReactNode;
}

export function SceneViewer2DPlanPanel({
  children,
}: SceneViewer2DPlanPanelProps) {
  const scrubber = useSceneViewer2DPlanScrubber();
  return <PlanPanelRoot {...scrubber}>{children}</PlanPanelRoot>;
}
