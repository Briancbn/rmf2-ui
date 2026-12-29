import type { BoxProps } from '@chakra-ui/react';
import { Box, SimpleGrid, Text } from '@chakra-ui/react';
import { RobotPanelCardStat } from './robot-panel-card-stat';
import { useRobotPanelCardFactsheet } from './use-robot-panel';

export type RobotPanelCardFactsheetProps = Omit<BoxProps, 'children'>;

/**
 * The robot's factsheet, once the client has returned one. The fuller readings
 * appear only while the card is expanded, where there is room for them.
 *
 * Renders nothing when there is no factsheet.
 */
export function RobotPanelCardFactsheet(props: RobotPanelCardFactsheetProps) {
  const { factsheet, expanded } = useRobotPanelCardFactsheet();
  const ts = factsheet?.typeSpecification;
  const pp = factsheet?.physicalParameters;

  if (!ts && !pp) return null;

  return (
    <Box borderTopWidth="1px" borderColor="border" pt="8px" {...props}>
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
          <RobotPanelCardStat label="Series" value={ts.seriesName} />
        )}
        {ts?.agvKinematic && (
          <RobotPanelCardStat label="Kinematic" value={ts.agvKinematic} />
        )}
        {ts?.agvClass && expanded && (
          <RobotPanelCardStat label="Class" value={ts.agvClass} />
        )}
        {ts?.seriesDescription && expanded && (
          <RobotPanelCardStat
            label="Description"
            value={ts.seriesDescription}
          />
        )}
        {ts?.maxLoadMass != null && expanded && (
          <RobotPanelCardStat label="Max load" value={`${ts.maxLoadMass} kg`} />
        )}
        {pp?.speedMax != null && (
          <RobotPanelCardStat label="Max speed" value={`${pp.speedMax} m/s`} />
        )}
        {pp?.accelerationMax != null && (
          <RobotPanelCardStat
            label="Max accel"
            value={`${pp.accelerationMax} m/s²`}
          />
        )}
        {pp?.speedMin != null && expanded && (
          <RobotPanelCardStat label="Min speed" value={`${pp.speedMin} m/s`} />
        )}
        {pp?.decelerationMax != null && expanded && (
          <RobotPanelCardStat
            label="Max decel"
            value={`${pp.decelerationMax} m/s²`}
          />
        )}
        {pp?.heightMin != null && expanded && (
          <RobotPanelCardStat label="Height min" value={`${pp.heightMin} m`} />
        )}
        {pp?.heightMax != null && expanded && (
          <RobotPanelCardStat label="Height max" value={`${pp.heightMax} m`} />
        )}
        {pp?.widthMax != null && expanded && (
          <RobotPanelCardStat label="Width max" value={`${pp.widthMax} m`} />
        )}
        {pp?.lengthMax != null && expanded && (
          <RobotPanelCardStat label="Length max" value={`${pp.lengthMax} m`} />
        )}
      </SimpleGrid>
    </Box>
  );
}
