import { RobotPanelRoot } from '../robot-panel';
import { useSceneViewer2DRobots } from './use-scene-viewer-2d';

export function SceneViewer2DRobotPanel() {
  const { robots, robotClient, selectedRobotId, setSelectedRobotId } =
    useSceneViewer2DRobots();

  return (
    <RobotPanelRoot
      robots={robots}
      robotClient={robotClient}
      selectedRobotId={selectedRobotId}
      onSelectRobot={setSelectedRobotId}
    />
  );
}
