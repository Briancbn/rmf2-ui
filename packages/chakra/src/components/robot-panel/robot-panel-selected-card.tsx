import { Box, IconButton } from '@chakra-ui/react';
import { LuMaximize2, LuMinimize2 } from 'react-icons/lu';
import type { Robot } from '@rmf2-ui/data';
import { RobotPanelCard } from './robot-panel-card';

export interface RobotPanelSelectedCardProps {
  robot: Robot.State | null;
  robotClient: Robot.IClient;
  factsheet?: Robot.Factsheet | null;
  expanded?: boolean;
  onToggleExpanded?: (expanded: boolean) => void;
}

export function RobotPanelSelectedCard({
  robot,
  robotClient,
  factsheet = null,
  expanded = false,
  onToggleExpanded,
}: RobotPanelSelectedCardProps) {
  if (!robot) return null;

  return (
    <Box
      position="relative"
      flex={expanded ? '1' : undefined}
      minH={0}
      flexShrink={0}
      display={expanded ? 'flex' : undefined}
      flexDirection={expanded ? 'column' : undefined}
    >
      <RobotPanelCard
        robot={robot}
        robotClient={robotClient}
        factsheet={factsheet}
        expanded={expanded}
      />
      <IconButton
        aria-label={expanded ? 'Collapse' : 'Expand'}
        size="2xs"
        variant="ghost"
        position="absolute"
        bottom="8px"
        right="8px"
        onClick={() => onToggleExpanded?.(!expanded)}
      >
        {expanded ? <LuMinimize2 /> : <LuMaximize2 />}
      </IconButton>
    </Box>
  );
}
