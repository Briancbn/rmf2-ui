import { Box, Text, SimpleGrid } from '@chakra-ui/react';
import type { SceneViewer } from '@rmf2-ui/data';
import { RobotPanelConnectionBadge } from './robot-panel-connection-badge';

interface LabeledValueProps {
  label: string;
  value: string | number | undefined | null;
}

function LabeledValue({ label, value }: LabeledValueProps) {
  return (
    <Box>
      <Text
        fontSize="2xs"
        color="fg.subtle"
        textTransform="uppercase"
        letterSpacing="wide"
      >
        {label}
      </Text>
      <Text fontSize="xs" fontWeight="medium">
        {value ?? '—'}
      </Text>
    </Box>
  );
}

interface RobotPanelInfoProps {
  robot: SceneViewer.RobotState;
}

export function RobotPanelInfo({ robot }: RobotPanelInfoProps) {
  const batteryStr =
    robot.batteryPercent != null ? `${robot.batteryPercent}%` : undefined;
  const posStr =
    robot.x != null && robot.y != null
      ? `(${robot.x.toFixed(2)}, ${robot.y.toFixed(2)})`
      : undefined;
  const thetaDeg =
    robot.theta != null
      ? `${((robot.theta * 180) / Math.PI).toFixed(1)}°`
      : undefined;

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <RobotPanelConnectionBadge connection={robot.connection} />
      </Box>
      <SimpleGrid columns={2} gap={2}>
        <LabeledValue label="Last Node" value={robot.lastNodeId} />
        <LabeledValue label="Battery" value={batteryStr} />
        <LabeledValue label="Position" value={posStr} />
        <LabeledValue label="Heading" value={thetaDeg} />
        {robot.operatingMode != null && (
          <LabeledValue label="Mode" value={robot.operatingMode} />
        )}
      </SimpleGrid>
    </Box>
  );
}
