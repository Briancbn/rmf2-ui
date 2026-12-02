import { useState, useCallback } from 'react';
import { Box, Text } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';
import { RobotPanelCard } from './robot-panel-card';

export interface RobotPanelRootProps {
  robots: Robot.State[];
  robotClient: Robot.IClient;
  selectedRobotId?: string | null;
  onSelectRobot?: (robotId: string | null) => void;
}

export function RobotPanelRoot({
  robots,
  robotClient,
  selectedRobotId = null,
  onSelectRobot,
}: RobotPanelRootProps) {
  const [expandedRobotId, setExpandedRobotId] = useState<string | null>(null);
  const [factsheets, setFactsheets] = useState<
    Record<string, Robot.Factsheet | null | undefined>
  >({});

  const handleSelectRobot = useCallback(
    (robotId: string) => {
      const isSelected = selectedRobotId === robotId;
      onSelectRobot?.(isSelected ? null : robotId);
      setExpandedRobotId(isSelected ? null : robotId);
    },
    [selectedRobotId, onSelectRobot],
  );

  const loadFactsheet = useCallback(
    async (robotId: string) => {
      if (factsheets[robotId] !== undefined) return;
      const factsheet = await robotClient.getFactsheet(robotId);
      setFactsheets((prev) => ({ ...prev, [robotId]: factsheet }));
    },
    [robotClient, factsheets],
  );

  if (robots.length === 0) {
    return (
      <Box p={4} textAlign="center">
        <Text fontSize="sm" color="fg.muted">
          No robots
        </Text>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      {robots.map((robot, i) => (
        <RobotPanelCard
          key={robot.robotId}
          robot={robot}
          robotIndex={i}
          robotClient={robotClient}
          isExpanded={expandedRobotId === robot.robotId}
          isSelected={selectedRobotId === robot.robotId}
          factsheet={factsheets[robot.robotId]}
          onSelect={handleSelectRobot}
          onLoadFactsheet={loadFactsheet}
        />
      ))}
    </Box>
  );
}
