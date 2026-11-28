import { Box, Text } from '@chakra-ui/react';
import type { BoxProps } from '@chakra-ui/react';
import { PlanPanel } from './plan-panel';

export interface SceneViewer2DPlanPanelProps extends BoxProps {}

export function SceneViewer2DPlanPanel(props: SceneViewer2DPlanPanelProps) {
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
        Plan
      </Text>
      <PlanPanel />
    </Box>
  );
}
