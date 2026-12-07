import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Robot } from '@rmf2-ui/data';

export interface UseRobotPanelProps {
  robotClient: Robot.IClient;
  /**
   * Robot states supplied by an outer provider (e.g. SceneViewer2D). When
   * omitted the panel subscribes to `robotClient` itself so it works standalone.
   */
  robots?: Robot.State[];
  selected?: string | null;
  onSelect?: (robotId: string | null) => void;
  initialExpanded?: boolean;
  autoSelectFirst?: boolean;
}

export function useRobotPanel(props: UseRobotPanelProps) {
  const {
    robotClient,
    robots: externalRobots,
    selected: externalSelected,
    onSelect,
    autoSelectFirst = false,
    initialExpanded = false,
  } = props;

  const [managedRobots, setManagedRobots] = useState<Robot.State[]>([]);
  const [managedSelected, setManagedSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(initialExpanded);

  useEffect(() => {
    if (externalRobots) return;
    return robotClient.subscribeRobotStates(setManagedRobots);
  }, [robotClient, externalRobots]);

  const robots = externalRobots ?? managedRobots;

  useEffect(() => {
    if (!autoSelectFirst || robots.length === 0) return;
    setManagedSelected((prev) => prev ?? robots[0].robotId);
  }, [autoSelectFirst, robots]);

  const robotIndexMap = useMemo(
    () => new Map(robots.map((r, i) => [r.robotId, i])),
    [robots],
  );

  const selectedId =
    externalSelected !== undefined ? externalSelected : managedSelected;
  const setSelectedId = onSelect ?? setManagedSelected;

  return {
    robotClient,
    robots,
    robotIndexMap,
    selectedId,
    setSelectedId,
    expanded,
    setExpanded,
  };
}

export type UseRobotPanelReturn = ReturnType<typeof useRobotPanel>;

export const RobotPanelContext = createContext<UseRobotPanelReturn | undefined>(
  undefined,
);

const useRobotPanelContext = () => {
  const ctx = useContext(RobotPanelContext);
  if (!ctx)
    throw new Error(
      'useRobotPanelContext must be inside a RobotPanelContext.Provider',
    );
  return ctx;
};

export function useRobotPanelInfoList() {
  const {
    robots,
    robotIndexMap,
    robotClient,
    selectedId,
    setSelectedId,
    expanded,
  } = useRobotPanelContext();
  return {
    robots,
    robotIndexMap,
    robotClient,
    selectedId,
    setSelectedId,
    expanded,
  };
}

export function useRobotPanelSelectedCard() {
  const { robots, selectedId, expanded, setExpanded } = useRobotPanelContext();
  const robot = robots.find((r) => r.robotId === selectedId) ?? null;
  return { robot, expanded, setExpanded };
}

export function useRobotPanelCard() {
  const { robotClient } = useRobotPanelContext();
  return { robotClient };
}

export function useRobotPanelInfo() {
  const { robotClient } = useRobotPanelContext();
  return { robotClient };
}
