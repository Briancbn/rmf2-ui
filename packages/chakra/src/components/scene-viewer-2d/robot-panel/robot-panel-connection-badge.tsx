import { Badge } from '@chakra-ui/react';
import type { SceneViewer } from '@rmf2-ui/data';

type ConnectionValue = SceneViewer.RobotConnection | null;

const CONNECTION_COLOR: Record<string, string> = {
  ONLINE: 'green',
  OFFLINE: 'gray',
};

interface RobotPanelConnectionBadgeProps {
  connection: ConnectionValue;
}

export function RobotPanelConnectionBadge({
  connection,
}: RobotPanelConnectionBadgeProps) {
  const color = connection ? (CONNECTION_COLOR[connection] ?? 'gray') : 'gray';
  return (
    <Badge size="sm" colorPalette={color} variant="subtle">
      {connection ?? 'UNKNOWN'}
    </Badge>
  );
}
