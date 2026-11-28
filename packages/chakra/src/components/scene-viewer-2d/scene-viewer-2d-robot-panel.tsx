import { Box, Text } from '@chakra-ui/react';
import type { BoxProps } from '@chakra-ui/react';
import { RobotPanel } from './robot-panel';

export interface SceneViewer2DRobotPanelProps extends BoxProps {}

export function SceneViewer2DRobotPanel(props: SceneViewer2DRobotPanelProps) {
  const { children: _children, ...rest } = props;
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
      <RobotPanel />
    </Box>
  );
}
