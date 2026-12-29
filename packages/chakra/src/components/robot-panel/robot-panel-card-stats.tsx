import type { SimpleGridProps } from '@chakra-ui/react';
import { SimpleGrid } from '@chakra-ui/react';
import { RobotPanelCardStat } from './robot-panel-card-stat';
import { useRobotPanelCardStats } from './use-robot-panel';

/** Three decimal places, or an em dash when the reading is missing. */
const fmt = (v: number | null) => (v == null ? '—' : v.toFixed(3));

export type RobotPanelCardStatsProps = Omit<SimpleGridProps, 'children'>;

/** The robot's pose, plus its last node when it reports one. */
export function RobotPanelCardStats(props: RobotPanelCardStatsProps) {
  const { robot } = useRobotPanelCardStats();
  return (
    <SimpleGrid columns={robot.lastNodeId ? 4 : 3} gap="8px" {...props}>
      <RobotPanelCardStat label="x" value={fmt(robot.x)} />
      <RobotPanelCardStat label="y" value={fmt(robot.y)} />
      <RobotPanelCardStat label="theta" value={fmt(robot.theta)} />
      {robot.lastNodeId && (
        <RobotPanelCardStat label="Last node" value={robot.lastNodeId} />
      )}
    </SimpleGrid>
  );
}
