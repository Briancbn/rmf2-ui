import { useState } from 'react';
import type { FlexProps } from '@chakra-ui/react';
import { Flex, HStack, IconButton, Stack, Text } from '@chakra-ui/react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { RobotPanelInfo } from './robot-panel-info';
import { useRobotPanelInfoList } from './use-robot-panel';

export interface RobotPanelInfoListProps extends Omit<FlexProps, 'children'> {
  pageSize?: number;
  /** Keep the list mounted even while the selected card is expanded. */
  alwaysVisible?: boolean;
}

export function RobotPanelInfoList({
  pageSize = 10,
  alwaysVisible = false,
  ...rest
}: RobotPanelInfoListProps) {
  const { robots, robotIndexMap, selectedId, setSelectedId, expanded } =
    useRobotPanelInfoList();
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(robots.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageRobots = robots.slice(
    safePage * pageSize,
    (safePage + 1) * pageSize,
  );

  if (expanded && !alwaysVisible) return null;

  if (robots.length === 0) {
    return (
      <Flex direction="column" gap={0} flex="1" minH={0} {...rest}>
        <Text color="fg.muted" fontSize="sm">
          No robots connected.
        </Text>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap={0} flex="1" minH={0} {...rest}>
      {totalPages > 1 && (
        <HStack
          justify="space-between"
          align="center"
          px="8px"
          py="4px"
          flexShrink={0}
        >
          <IconButton
            aria-label="Previous page"
            variant="ghost"
            size="xs"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <LuChevronLeft />
          </IconButton>
          <Text fontSize="xs" color="fg.muted">
            {safePage + 1} / {totalPages}
          </Text>
          <IconButton
            aria-label="Next page"
            variant="ghost"
            size="xs"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            <LuChevronRight />
          </IconButton>
        </HStack>
      )}
      <Stack gap={0} flex="1" overflowY="auto">
        {pageRobots.map((robot) => (
          <RobotPanelInfo
            key={robot.robotId}
            robot={robot}
            index={robotIndexMap.get(robot.robotId) ?? 0}
            selected={robot.robotId === selectedId}
            onSelect={() =>
              setSelectedId(robot.robotId === selectedId ? null : robot.robotId)
            }
          />
        ))}
      </Stack>
    </Flex>
  );
}
