import type { StackProps } from '@chakra-ui/react';
import { HStack, Text } from '@chakra-ui/react';
import { BatteryBadge } from '../battery-badge';
import { RobotPanelModeBadge } from './robot-panel-mode-badge';
import { RobotPanelConnectionBadge } from './robot-panel-connection-badge';
import { useRobotPanelCardHeader } from './use-robot-panel';

export type RobotPanelCardHeaderProps = Omit<StackProps, 'children'>;

/** The card's top line: robot id, its state badge, and its battery. */
export function RobotPanelCardHeader(props: RobotPanelCardHeaderProps) {
  const { robot } = useRobotPanelCardHeader();
  return (
    <HStack gap="8px" flexWrap="wrap" {...props}>
      <Text fontWeight={700} flex="1" minW={0} truncate>
        {robot.robotId}
      </Text>
      {robot.connection === 'OFFLINE' && (
        <RobotPanelConnectionBadge connection={robot.connection} />
      )}
      {robot.connection !== 'OFFLINE' && (
        <RobotPanelModeBadge mode={robot.operatingMode} />
      )}
      <BatteryBadge percent={robot.batteryPercent} />
    </HStack>
  );
}
