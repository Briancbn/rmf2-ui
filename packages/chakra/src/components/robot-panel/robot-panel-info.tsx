import { Box, Flex, Text, useSlotRecipe } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';
import { RobotPanelBattery } from './robot-panel-battery';
import { RobotPanelModeBadge } from './robot-panel-mode-badge';
import { RobotPanelConnectionBadge } from './robot-panel-connection-badge';
import { useRobotPanelInfo } from './use-robot-panel';

export interface RobotPanelInfoProps {
  robot: Robot.State;
  selected?: boolean;
  onSelect?: () => void;
}

export function RobotPanelInfo({
  robot,
  selected = false,
  onSelect,
}: RobotPanelInfoProps) {
  const { robotClient } = useRobotPanelInfo();
  const recipe = useSlotRecipe({ key: 'robotPanel' });
  const styles = recipe();
  return (
    <Flex
      css={styles.info}
      aria-selected={selected}
      px="8px"
      py="6px"
      gap="8px"
      alignItems="center"
      cursor="pointer"
      borderRadius="md"
      borderWidth="1px"
      onClick={onSelect}
      minH="40px"
    >
      <Box
        w="10px"
        h="10px"
        borderRadius="full"
        bg={robotClient.getRobotColor(robot.robotId)}
      />
      <Text fontSize="sm" fontWeight={600} flex="1" minW={0} truncate>
        {robot.robotId}
      </Text>
      {robot.lastNodeId && (
        <Text fontSize="xs" fontFamily="mono" color="fg.muted">
          {robot.lastNodeId}
        </Text>
      )}
      <Flex minW="100px" alignItems="center" justify="end">
        {robot.connection === 'OFFLINE' && (
          <RobotPanelConnectionBadge connection={robot.connection} />
        )}
        {robot.connection !== 'OFFLINE' && (
          <RobotPanelModeBadge mode={robot.operatingMode} />
        )}
        <RobotPanelBattery percent={robot.batteryPercent} />
      </Flex>
    </Flex>
  );
}
