import type { BoxProps } from '@chakra-ui/react';
import { Accordion, Box, HStack, Text } from '@chakra-ui/react';
import { RobotPanelInstantActions } from './robot-panel-instant-actions';
import { RobotPanelAssignShortestPath } from './robot-panel-assign-shortest-path';
import { useRobotPanelCardDebugTools } from './use-robot-panel';

export type RobotPanelCardDebugToolsProps = Omit<BoxProps, 'children'>;

/**
 * Orders that go straight to the robot, behind a "Debugging only" rule. Each
 * one confirms before it dispatches.
 *
 * Needs the room, so it renders only while the card is expanded, and needs a
 * client to send through; the instant actions additionally need a factsheet to
 * know what the robot accepts.
 */
export function RobotPanelCardDebugTools(props: RobotPanelCardDebugToolsProps) {
  const { robot, robotClient, factsheet, expanded } =
    useRobotPanelCardDebugTools();

  if (!expanded || !robotClient) return null;

  return (
    <Box borderTopWidth="1px" borderColor="border.subtle" pt="8px" {...props}>
      <HStack gap="8px" mb="8px" align="center">
        <Box flex="1" h="2px" bg="red.500" />
        <Text
          fontSize="xs"
          textTransform="uppercase"
          color="red.500"
          flexShrink={0}
          fontWeight="bold"
        >
          Debugging only
        </Text>
        <Box flex="1" h="2px" bg="red.500" />
      </HStack>
      <Accordion.Root multiple variant="plain" size="sm">
        <Accordion.Item value="shortest-path">
          <Accordion.ItemTrigger>
            <Text
              fontSize="xs"
              fontWeight="bold"
              textTransform="uppercase"
              flex="1"
            >
              Send Shortest Path Order
            </Text>
            <Accordion.ItemIndicator />
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>
            <RobotPanelAssignShortestPath
              robotId={robot.robotId}
              robotClient={robotClient}
              defaultStartNodeId={robot.lastNodeId}
            />
          </Accordion.ItemContent>
        </Accordion.Item>
        {factsheet && (
          <Accordion.Item value="instant-actions">
            <Accordion.ItemTrigger>
              <Text
                fontSize="xs"
                fontWeight="bold"
                textTransform="uppercase"
                flex="1"
              >
                Send Instant Actions
              </Text>
              <Accordion.ItemIndicator />
            </Accordion.ItemTrigger>
            <Accordion.ItemContent>
              <RobotPanelInstantActions
                robotId={robot.robotId}
                factsheet={factsheet}
                robotClient={robotClient}
              />
            </Accordion.ItemContent>
          </Accordion.Item>
        )}
      </Accordion.Root>
    </Box>
  );
}
