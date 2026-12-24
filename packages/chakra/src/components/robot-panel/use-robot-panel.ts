import { createContext, useContext, useEffect, useState } from 'react';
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

  const selectedId =
    externalSelected !== undefined ? externalSelected : managedSelected;
  const setSelectedId = onSelect ?? setManagedSelected;

  return {
    robotClient,
    robots,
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
  const { robots, robotClient, selectedId, setSelectedId, expanded } =
    useRobotPanelContext();
  return { robots, robotClient, selectedId, setSelectedId, expanded };
}

export interface UseRobotPanelCardProps {
  /** Robot to show. Falls back to the panel's selected robot. */
  robot?: Robot.State;
  /** Client for the factsheet and instant actions. Falls back to the panel's. */
  robotClient?: Robot.IClient;
  /** Controlled expanded state. Falls back to the panel's, then to its own. */
  expanded?: boolean;
  /** Called when the expand button is pressed. */
  onExpandedChange?: (expanded: boolean) => void;
}

/**
 * Resolves the card's robot, client and expanded state from its props, falling
 * back to the surrounding panel. Everything is optional, so the card also works
 * standalone on an externally supplied robot state.
 */
export function useRobotPanelCard(props: UseRobotPanelCardProps = {}) {
  const {
    robot: externalRobot,
    robotClient: externalClient,
    expanded: externalExpanded,
    onExpandedChange,
  } = props;

  const ctx = useContext(RobotPanelContext);
  const [managedExpanded, setManagedExpanded] = useState(false);
  const [factsheet, setFactsheet] = useState<Robot.Factsheet | null>(null);

  const selectedRobot =
    ctx?.robots.find((r) => r.robotId === ctx.selectedId) ?? null;
  const robot = externalRobot ?? selectedRobot;
  const robotClient = externalClient ?? ctx?.robotClient;
  const expanded = externalExpanded ?? ctx?.expanded ?? managedExpanded;
  const setExpanded =
    onExpandedChange ?? ctx?.setExpanded ?? setManagedExpanded;

  const robotId = robot?.robotId;
  useEffect(() => {
    setFactsheet(null);
    if (!robotId) return;
    if (!robotClient) return;
    let cancelled = false;
    robotClient
      .getFactsheet(robotId)
      .then((fs) => {
        if (!cancelled) setFactsheet(fs);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [robotClient, robotId]);

  return { robot, robotClient, factsheet, expanded, setExpanded };
}

export type UseRobotPanelCardReturn = ReturnType<typeof useRobotPanelCard>;

/**
 * What a card's own sections read. `robot` is non-null here: the card shell
 * renders nothing at all when there is no robot, so no section ever mounts
 * without one.
 */
export interface RobotPanelCardContextValue
  extends Omit<UseRobotPanelCardReturn, 'robot'> {
  robot: Robot.State;
}

export const RobotPanelCardContext = createContext<
  RobotPanelCardContextValue | undefined
>(undefined);

const useRobotPanelCardContext = () => {
  const ctx = useContext(RobotPanelCardContext);
  if (!ctx)
    throw new Error(
      'This section must be rendered inside a RobotPanelCard, which provides the robot it describes',
    );
  return ctx;
};

export function useRobotPanelCardHeader() {
  const { robot } = useRobotPanelCardContext();
  return { robot };
}

export function useRobotPanelCardStats() {
  const { robot } = useRobotPanelCardContext();
  return { robot };
}

export function useRobotPanelCardFactsheet() {
  const { factsheet, expanded } = useRobotPanelCardContext();
  return { factsheet, expanded };
}

export function useRobotPanelCardDebugTools() {
  const { robot, robotClient, factsheet, expanded } =
    useRobotPanelCardContext();
  return { robot, robotClient, factsheet, expanded };
}

export function useRobotPanelInfo() {
  const { robotClient } = useRobotPanelContext();
  return { robotClient };
}
