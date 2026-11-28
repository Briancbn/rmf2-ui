import { useEffect } from 'react';
import { Box, Text } from '@chakra-ui/react';
import type { SceneViewer } from '@rmf2-ui/data';
import { RobotPanelInfo } from './robot-panel-info';
import { RobotPanelInstantActions } from './robot-panel-instant-actions';

interface RobotPanelCardProps {
  robot: SceneViewer.RobotState;
  robotIndex: number;
  robotClient: SceneViewer.IRobotClient;
  isExpanded: boolean;
  isSelected: boolean;
  factsheet: SceneViewer.RobotFactsheet | null | undefined;
  onSelect: (robotId: string) => void;
  onLoadFactsheet: (robotId: string) => void;
}

export function RobotPanelCard({
  robot,
  robotIndex,
  robotClient,
  isExpanded,
  isSelected,
  factsheet,
  onSelect,
  onLoadFactsheet,
}: RobotPanelCardProps) {
  const robotColor = robotClient.getRobotColor(robot.robotId, robotIndex);

  useEffect(() => {
    if (isExpanded) onLoadFactsheet(robot.robotId);
  }, [isExpanded, robot.robotId, onLoadFactsheet]);

  return (
    <Box
      borderWidth="1px"
      borderRadius="md"
      borderColor={isSelected ? robotColor : 'border'}
      overflow="hidden"
    >
      <Box
        display="flex"
        alignItems="center"
        gap={2}
        px={3}
        py={2}
        cursor="pointer"
        bg={isSelected ? `${robotColor}10` : 'transparent'}
        _hover={{ bg: 'bg.subtle' }}
        onClick={() => onSelect(robot.robotId)}
      >
        <Box
          w="10px"
          h="10px"
          borderRadius="full"
          bg={robotColor}
          flexShrink={0}
        />
        <Text fontSize="sm" fontWeight="semibold" flex="1" truncate>
          {robot.robotId}
        </Text>
        <Text fontSize="xs" color="fg.muted">
          {robot.connection ?? 'UNKNOWN'}
        </Text>
      </Box>

      {isExpanded && (
        <Box px={3} pb={3} borderTopWidth="1px" pt={2}>
          <RobotPanelInfo robot={robot} />
          {factsheet && (
            <RobotPanelInstantActions
              robotId={robot.robotId}
              factsheet={factsheet}
              robotClient={robotClient}
            />
          )}
        </Box>
      )}
    </Box>
  );
}
