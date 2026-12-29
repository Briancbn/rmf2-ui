import { useMemo } from 'react';
import type { FlexProps } from '@chakra-ui/react';
import { Flex } from '@chakra-ui/react';
import type { UseRobotPanelProps } from './use-robot-panel';
import { useRobotPanel, RobotPanelContext } from './use-robot-panel';

export interface RobotPanelRootProps
  extends Omit<FlexProps, 'onSelect'>,
    UseRobotPanelProps {}

export function RobotPanelRoot({
  children,
  robotClient,
  robots,
  selected,
  onSelect,
  initialExpanded,
  autoSelectFirst,
  ...rest
}: RobotPanelRootProps) {
  const context = useRobotPanel({
    robotClient,
    robots,
    selected,
    onSelect,
    initialExpanded,
    autoSelectFirst,
  });
  const ctx = useMemo(() => ({ ...context }), [context]);

  return (
    <Flex direction="column" flex="1" minH={0} gap="8px" h="100%" {...rest}>
      <RobotPanelContext value={ctx}>{children}</RobotPanelContext>
    </Flex>
  );
}
