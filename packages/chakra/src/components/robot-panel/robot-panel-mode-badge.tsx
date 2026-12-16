import type { BadgeProps } from '@chakra-ui/react';
import { Badge } from '@chakra-ui/react';

/** Palette per operating mode, with a fallback for anything unrecognised. */
function modePalette(mode: string): BadgeProps['colorPalette'] {
  switch (mode) {
    case 'ERROR':
      return 'red';
    case 'CHARGING':
      return 'yellow';
    case 'DRIVING':
      return 'blue';
    default:
      return 'green';
  }
}

export interface RobotPanelModeBadgeProps
  extends Omit<BadgeProps, 'colorPalette' | 'children'> {
  mode: string | null | undefined;
}

/**
 * Operating mode as a badge. Takes Chakra's `Badge` props, so every default
 * here — including the palette the mode picks — can be overridden.
 *
 * Renders nothing without a mode.
 */
export function RobotPanelModeBadge({
  mode,
  ...rest
}: RobotPanelModeBadgeProps) {
  if (!mode) return null;
  const m = mode.toUpperCase();
  const label = m === 'AUTOMATIC' ? 'IDLE' : mode;
  return (
    <Badge
      size="sm"
      variant="subtle"
      flexShrink={0}
      colorPalette={modePalette(m)}
      {...rest}
    >
      {label}
    </Badge>
  );
}
