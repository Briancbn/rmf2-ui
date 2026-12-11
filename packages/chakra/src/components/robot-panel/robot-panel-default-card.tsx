import { RobotPanelCard } from './robot-panel-card';
import type { RobotPanelCardProps } from './robot-panel-card';
import { RobotPanelCardHeader } from './robot-panel-card-header';
import { RobotPanelCardStats } from './robot-panel-card-stats';
import { RobotPanelCardFactsheet } from './robot-panel-card-factsheet';
import { RobotPanelCardDebugTools } from './robot-panel-card-debug-tools';

export type RobotPanelDefaultCardProps = Omit<RobotPanelCardProps, 'children'>;

/**
 * A robot's detail card with the usual sections already in it: header, pose,
 * factsheet, and the debug tools — a fixed arrangement, which is the point of
 * it.
 *
 * To add, drop or reorder sections, nest them in {@link RobotPanelCard}
 * yourself; that is what the shell is for.
 */
export function RobotPanelDefaultCard(props: RobotPanelDefaultCardProps) {
  return (
    <RobotPanelCard {...props}>
      <RobotPanelCardHeader />
      <RobotPanelCardStats />
      <RobotPanelCardFactsheet />
      <RobotPanelCardDebugTools />
    </RobotPanelCard>
  );
}
