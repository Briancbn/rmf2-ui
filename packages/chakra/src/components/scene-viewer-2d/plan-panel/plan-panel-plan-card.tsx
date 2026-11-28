import { Box, Text, Badge } from '@chakra-ui/react';
import type { SceneViewer } from '@rmf2-ui/data';

interface PlanPanelPlanCardProps {
  robotId: string;
  robotColor: string;
  waypoints: SceneViewer.PlanWaypoint[];
  currentStep: number;
}

export function PlanPanelPlanCard({
  robotId,
  robotColor,
  waypoints,
  currentStep,
}: PlanPanelPlanCardProps) {
  if (waypoints.length === 0) return null;
  const clampedStep = Math.min(currentStep, waypoints.length - 1);
  const current = waypoints[clampedStep];

  return (
    <Box
      borderLeftWidth="3px"
      borderLeftColor={robotColor}
      pl={2}
      py={1}
      display="flex"
      flexDirection="column"
      gap={0.5}
    >
      <Text fontSize="xs" fontWeight="semibold" truncate>
        {robotId}
      </Text>
      {current && (
        <Box display="flex" alignItems="center" gap={1}>
          <Text fontSize="xs" color="fg.muted">
            {current.name}
          </Text>
          <Badge size="xs" variant="subtle" colorPalette="blue">
            {clampedStep + 1}/{waypoints.length}
          </Badge>
        </Box>
      )}
    </Box>
  );
}
