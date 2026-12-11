import type { BoxProps } from '@chakra-ui/react';
import {
  Accordion,
  Box,
  Card,
  HStack,
  IconButton,
  SimpleGrid,
  Text,
} from '@chakra-ui/react';
import { LuMaximize2, LuMinimize2 } from 'react-icons/lu';
import { BatteryBadge } from '../battery-badge';
import { RobotPanelModeBadge } from './robot-panel-mode-badge';
import { RobotPanelConnectionBadge } from './robot-panel-connection-badge';
import { RobotPanelInstantActions } from './robot-panel-instant-actions';
import type { UseRobotPanelCardProps } from './use-robot-panel';
import { useRobotPanelCard } from './use-robot-panel';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Text fontSize="2xs" textTransform="uppercase" color="fg.muted">
        {label}
      </Text>
      <Text fontSize="sm" fontFamily="mono">
        {value}
      </Text>
    </Box>
  );
}

export interface RobotPanelCardProps
  extends Omit<BoxProps, 'children'>,
    UseRobotPanelCardProps {
  /** Render the expand/collapse button disabled, pinning the current state. */
  expandDisabled?: boolean;
  /** Leave the expand/collapse button out altogether. */
  hideExpandButton?: boolean;
}

/**
 * Detail card for one robot. With no props it follows the surrounding panel's
 * selection and expanded state; `robot`, `robotClient` and `expanded` each
 * override that, so the card also stands alone on externally held state.
 *
 * Renders nothing when there is no robot to show.
 */
export function RobotPanelCard({
  robot: robotProp,
  robotClient: robotClientProp,
  expanded: expandedProp,
  onExpandedChange,
  expandDisabled = false,
  hideExpandButton = false,
  ...rest
}: RobotPanelCardProps) {
  const { robot, robotClient, factsheet, expanded, setExpanded } =
    useRobotPanelCard({
      robot: robotProp,
      robotClient: robotClientProp,
      expanded: expandedProp,
      onExpandedChange,
    });

  if (!robot) return null;

  const fmt = (v: number | null) => (v == null ? '—' : v.toFixed(3));
  const ts = factsheet?.typeSpecification;
  const pp = factsheet?.physicalParameters;
  const hasFactsheet = ts ?? pp;

  return (
    <Box
      position="relative"
      flex={expanded ? '1' : undefined}
      minH={0}
      flexShrink={0}
      display={expanded ? 'flex' : undefined}
      flexDirection={expanded ? 'column' : undefined}
      {...rest}
    >
      <Card.Root
        size="sm"
        variant="outline"
        h={expanded ? '100%' : undefined}
        display={expanded ? 'flex' : undefined}
        flexDirection={expanded ? 'column' : undefined}
      >
        <Card.Body
          gap="8px"
          flex={expanded ? '1' : undefined}
          overflowY={expanded ? 'auto' : undefined}
        >
          <HStack gap="8px" flexWrap="wrap">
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

          <SimpleGrid columns={robot.lastNodeId ? 4 : 3} gap="8px">
            <Stat label="x" value={fmt(robot.x)} />
            <Stat label="y" value={fmt(robot.y)} />
            <Stat label="theta" value={fmt(robot.theta)} />
            {robot.lastNodeId && (
              <Stat label="Last node" value={robot.lastNodeId} />
            )}
          </SimpleGrid>

          {hasFactsheet && (
            <Box borderTopWidth="1px" borderColor="border" pt="8px">
              <Text
                fontSize="xs"
                fontWeight="bold"
                textTransform="uppercase"
                color="fg"
                pb="5px"
              >
                Factsheet
              </Text>
              <SimpleGrid columns={2} gap="8px">
                {ts?.seriesName && (
                  <Stat label="Series" value={ts.seriesName} />
                )}
                {ts?.agvKinematic && (
                  <Stat label="Kinematic" value={ts.agvKinematic} />
                )}
                {ts?.agvClass && expanded && (
                  <Stat label="Class" value={ts.agvClass} />
                )}
                {ts?.seriesDescription && expanded && (
                  <Stat label="Description" value={ts.seriesDescription} />
                )}
                {ts?.maxLoadMass != null && expanded && (
                  <Stat label="Max load" value={`${ts.maxLoadMass} kg`} />
                )}
                {pp?.speedMax != null && (
                  <Stat label="Max speed" value={`${pp.speedMax} m/s`} />
                )}
                {pp?.accelerationMax != null && (
                  <Stat
                    label="Max accel"
                    value={`${pp.accelerationMax} m/s²`}
                  />
                )}
                {pp?.speedMin != null && expanded && (
                  <Stat label="Min speed" value={`${pp.speedMin} m/s`} />
                )}
                {pp?.decelerationMax != null && expanded && (
                  <Stat
                    label="Max decel"
                    value={`${pp.decelerationMax} m/s²`}
                  />
                )}
                {pp?.heightMin != null && expanded && (
                  <Stat label="Height min" value={`${pp.heightMin} m`} />
                )}
                {pp?.heightMax != null && expanded && (
                  <Stat label="Height max" value={`${pp.heightMax} m`} />
                )}
                {pp?.widthMax != null && expanded && (
                  <Stat label="Width max" value={`${pp.widthMax} m`} />
                )}
                {pp?.lengthMax != null && expanded && (
                  <Stat label="Length max" value={`${pp.lengthMax} m`} />
                )}
              </SimpleGrid>
            </Box>
          )}

          {expanded && factsheet && robotClient && (
            <Box borderTopWidth="1px" borderColor="border.subtle" pt="8px">
              <HStack gap={2} mb={2} align="center">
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
              </Accordion.Root>
            </Box>
          )}
        </Card.Body>
      </Card.Root>

      {!hideExpandButton && (
        <IconButton
          aria-label={expanded ? 'Collapse' : 'Expand'}
          size="2xs"
          variant="ghost"
          position="absolute"
          bottom="8px"
          right="8px"
          disabled={expandDisabled}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <LuMinimize2 /> : <LuMaximize2 />}
        </IconButton>
      )}
    </Box>
  );
}
