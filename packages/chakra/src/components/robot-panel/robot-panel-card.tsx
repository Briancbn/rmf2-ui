import type { BoxProps } from '@chakra-ui/react';
import { Box, Card, IconButton } from '@chakra-ui/react';
import { LuMaximize2, LuMinimize2 } from 'react-icons/lu';
import type { UseRobotPanelCardProps } from './use-robot-panel';
import { RobotPanelCardContext, useRobotPanelCard } from './use-robot-panel';

export interface RobotPanelCardProps extends BoxProps, UseRobotPanelCardProps {
  /** Render the expand/collapse button disabled, pinning the current state. */
  expandDisabled?: boolean;
  /** Leave the expand/collapse button out altogether. */
  hideExpandButton?: boolean;
}

/**
 * Shell of a robot's detail card: the frame, the expand button, and the robot
 * every section inside it describes. It draws no content of its own — nest the
 * sections you want, or use {@link RobotPanelDefaultCard} for the usual set.
 *
 * With no props it follows the surrounding panel's selection and expanded
 * state; `robot`, `robotClient` and `expanded` each override that, so the card
 * also stands alone on externally held state.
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
  children,
  ...rest
}: RobotPanelCardProps) {
  const card = useRobotPanelCard({
    robot: robotProp,
    robotClient: robotClientProp,
    expanded: expandedProp,
    onExpandedChange,
  });
  const { robot, expanded, setExpanded } = card;

  if (!robot) return null;

  return (
    <RobotPanelCardContext.Provider value={{ ...card, robot }}>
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
            {children}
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
    </RobotPanelCardContext.Provider>
  );
}
