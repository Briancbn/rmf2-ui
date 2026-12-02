import { Box, Text } from '@chakra-ui/react';
import type { BoxProps } from '@chakra-ui/react';
import { PlanPanelRoot } from '../plan-panel';
import { useSceneViewer2DPlanScrubber } from './use-scene-viewer-2d';

export interface SceneViewer2DPlanPanelProps extends BoxProps {}

export function SceneViewer2DPlanPanel(props: SceneViewer2DPlanPanelProps) {
  const { children: _children, ...rest } = props;
  const scrubber = useSceneViewer2DPlanScrubber();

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
      <PlanPanelRoot {...scrubber} />
    </Box>
  );
}
