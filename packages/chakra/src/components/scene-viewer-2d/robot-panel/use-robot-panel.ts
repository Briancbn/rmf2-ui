import { useState, useCallback } from 'react';
import { SceneViewer } from '@rmf2-ui/data';
import { useSceneViewer2DRobots } from '../use-scene-viewer-2d';

export function useRobotPanel() {
  const { robots, robotClient, selectedRobotId, setSelectedRobotId } =
    useSceneViewer2DRobots();
  const [expandedRobotId, setExpandedRobotId] = useState<string | null>(null);
  const [factsheets, setFactsheets] = useState<
    Record<string, SceneViewer.RobotFactsheet | null | undefined>
  >({});

  const handleSelectRobot = useCallback(
    (robotId: string) => {
      const isSelected = selectedRobotId === robotId;
      setSelectedRobotId(isSelected ? null : robotId);
      setExpandedRobotId(isSelected ? null : robotId);
    },
    [selectedRobotId, setSelectedRobotId],
  );

  const loadFactsheet = useCallback(
    async (robotId: string) => {
      if (factsheets[robotId] !== undefined) return;
      const factsheet = await robotClient.getFactsheet(robotId);
      setFactsheets((prev) => ({ ...prev, [robotId]: factsheet }));
    },
    [robotClient, factsheets],
  );

  return {
    robots,
    robotClient,
    selectedRobotId,
    expandedRobotId,
    factsheets,
    handleSelectRobot,
    loadFactsheet,
  };
}
