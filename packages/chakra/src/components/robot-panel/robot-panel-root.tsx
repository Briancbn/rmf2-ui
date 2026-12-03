import { useEffect, useState } from 'react';
import { Flex } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';
import { RobotPanelInfoList } from './robot-panel-info-list';
import { RobotPanelSelectedCard } from './robot-panel-selected-card';

export interface RobotPanelRootProps {
  robots: Robot.State[];
  robotClient: Robot.IClient;
  selectedRobotId?: string | null;
  onSelectRobot?: (robotId: string | null) => void;
}

export function RobotPanelRoot({
  robots,
  robotClient,
  selectedRobotId = null,
  onSelectRobot,
}: RobotPanelRootProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const selectedId = onSelectRobot ? selectedRobotId : internalSelected;
  const setSelectedId = onSelectRobot ?? setInternalSelected;

  const [expanded, setExpanded] = useState(false);
  const [factsheet, setFactsheet] = useState<Robot.Factsheet | null>(null);

  const selectedRobot = robots.find((r) => r.robotId === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) {
      setFactsheet(null);
      return;
    }
    let cancelled = false;
    robotClient
      .getFactsheet(selectedId)
      .then((fs) => {
        if (!cancelled) setFactsheet(fs);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [robotClient, selectedId]);

  return (
    <Flex direction="column" flex="1" minH={0} gap={2}>
      {!expanded && (
        <RobotPanelInfoList
          robots={robots}
          robotClient={robotClient}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      )}
      <RobotPanelSelectedCard
        robot={selectedRobot}
        robotClient={robotClient}
        factsheet={factsheet}
        expanded={expanded}
        onToggleExpanded={setExpanded}
      />
    </Flex>
  );
}
