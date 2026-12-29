import type { BadgeProps } from '@chakra-ui/react';
import { Badge } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';

export interface RobotPanelConnectionBadgeProps
  extends Omit<BadgeProps, 'colorPalette' | 'children'> {
  connection: Robot.Connection | null | undefined;
}

/**
 * Connection state as a badge. Takes Chakra's `Badge` props, so every default
 * here — including the palette the connection picks — can be overridden.
 *
 * Renders nothing without a connection state.
 */
export function RobotPanelConnectionBadge({
  connection,
  ...rest
}: RobotPanelConnectionBadgeProps) {
  if (!connection) return null;
  const online = connection === 'ONLINE';
  return (
    <Badge
      size="sm"
      variant="subtle"
      flexShrink={0}
      colorPalette={online ? 'green' : 'red'}
      {...rest}
    >
      {connection}
    </Badge>
  );
}
