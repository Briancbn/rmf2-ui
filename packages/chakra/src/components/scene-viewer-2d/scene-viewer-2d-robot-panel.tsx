import { Box, Text } from '@chakra-ui/react';
import type { BoxProps } from '@chakra-ui/react';
import { RobotPanelRoot } from '../robot-panel';
import { useSceneViewer2DRobots } from './use-scene-viewer-2d';

export interface SceneViewer2DRobotPanelProps extends BoxProps {}

export function SceneViewer2DRobotPanel(props: SceneViewer2DRobotPanelProps) {
  const { children: _children, ...rest } = props;
  const { robots, robotClient, selectedRobotId, setSelectedRobotId } =
    useSceneViewer2DRobots();

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      w={{ base: '100%', xl: '300px' }}
      flexShrink={0}
      overflowY="auto"
      {...rest}
    >
      <Text fontWeight="semibold" fontSize="sm">
        Robots
      </Text>
      <RobotPanelRoot
        robots={robots}
        robotClient={robotClient}
        selectedRobotId={selectedRobotId}
        onSelectRobot={setSelectedRobotId}
      />
    </Box>
  );
}
