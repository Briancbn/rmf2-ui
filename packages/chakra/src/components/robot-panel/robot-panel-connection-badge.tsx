import { Badge } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';

export interface RobotPanelConnectionBadgeProps {
  connection: Robot.Connection | null | undefined;
}

export function RobotPanelConnectionBadge({
  connection,
}: RobotPanelConnectionBadgeProps) {
  if (!connection) return null;
  const online = connection === 'ONLINE';
  return (
    <Badge
      size="sm"
      colorPalette={online ? 'green' : 'red'}
      variant="subtle"
      flexShrink={0}
    >
      {connection}
    </Badge>
  );
}
