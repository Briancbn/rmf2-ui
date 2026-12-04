import type { ReactNode } from 'react';
import { RobotPanelRoot } from '../robot-panel';
import { useSceneViewer2DRobots } from './use-scene-viewer-2d';

export interface SceneViewer2DRobotPanelProps {
  children?: ReactNode;
}

export function SceneViewer2DRobotPanel({
  children,
}: SceneViewer2DRobotPanelProps) {
  const { robots, robotClient, selectedRobotId, setSelectedRobotId } =
    useSceneViewer2DRobots();

  return (
    <RobotPanelRoot
      robotClient={robotClient}
      robots={robots}
      selected={selectedRobotId}
      onSelect={setSelectedRobotId}
    >
      {children}
    </RobotPanelRoot>
  );
}
