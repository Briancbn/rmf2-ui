import { Box, Text } from '@chakra-ui/react';
import { useRobotPanel } from './use-robot-panel';
import { RobotPanelCard } from './robot-panel-card';

export function RobotPanel() {
  const {
    robots,
    robotClient,
    selectedRobotId,
    expandedRobotId,
    factsheets,
    handleSelectRobot,
    loadFactsheet,
  } = useRobotPanel();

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
