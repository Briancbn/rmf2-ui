import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { SiteMap, Scene, Robot, Plan } from '@rmf2-ui/data';
import type { GoalInfo, PlanData } from '../plan-panel';
import { ZoomHandler } from './zoom-handler';

export type { GoalInfo, PlanData };

export type LoadStatus = 'loading' | 'success' | 'error';

export interface LoadMessage {
  title: string;
  description?: string;
}

export interface UseSceneViewer2DProps {
  mapClient: SiteMap.IClient;
  robotClient: Robot.IClient;
  planClient: Plan.IClient;
  /** Optional background image source. Omit to render the map with no background. */
  sceneClient?: Scene.IClient;
  /**
   * Robot states supplied from outside (e.g. a `useQuery` subscription in the
   * app). When omitted the viewer subscribes to `robotClient` itself so it
   * works standalone.
   */
  robots?: Robot.State[];
}

export function useSceneViewer2D(props: UseSceneViewer2DProps) {
  const {
    mapClient,
    robotClient,
    planClient,
    sceneClient,
    robots: externalRobots,
  } = props;

  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadMessage, setLoadMessage] = useState<LoadMessage | undefined>();

  const zoomHandlerRef = useRef<ZoomHandler>(new ZoomHandler());

  const [managedRobots, setManagedRobots] = useState<Robot.State[]>([]);
  useEffect(() => {
    if (externalRobots) return;
    return robotClient.subscribeRobotStates(setManagedRobots);
  }, [robotClient, externalRobots]);

  const robots = externalRobots ?? managedRobots;
  const [selectedRobotId, setSelectedRobotId] = useState<string | null>(null);

  const plansByRobotRef = useRef<PlanData>({ byRobot: {}, maxSteps: 0 });
  const [planStep, setPlanStep] = useState(0);
  const [planDataRevision, setPlanDataRevision] = useState(0);
  const bumpPlanRevision = useCallback(
    () => setPlanDataRevision((n) => n + 1),
    [],
  );

  const [planModeActive, setPlanModeActive] = useState(false);
  const [goalInfo, setGoalInfo] = useState<GoalInfo>({
    armedRobotId: null,
    goals: {},
  });

  const pickNode = useCallback((nodeId: string) => {
    setGoalInfo((prev) => {
      if (!prev.armedRobotId) return prev;
      return { ...prev, goals: { ...prev.goals, [prev.armedRobotId]: nodeId } };
    });
  }, []);

  const clearPlanMode = useCallback(() => {
    setPlanModeActive(false);
    setGoalInfo({ armedRobotId: null, goals: {} });
  }, []);

  const [targetZoom, setTargetZoom] = useState(100);
  const [fitMode, setFitMode] = useState<'map' | 'robots' | 'all'>('map');
  const [fitTrigger, setFitTrigger] = useState(0);
  const triggerFit = useCallback(() => setFitTrigger((n) => n + 1), []);

  return {
    mapClient,
    sceneClient,
    loadStatus,
    setLoadStatus,
    loadMessage,
    setLoadMessage,
    zoomHandlerRef,
    targetZoom,
    setTargetZoom,
    fitMode,
    setFitMode,
    triggerFit,
    fitTrigger,
    robotClient,
    robots,
    selectedRobotId,
    setSelectedRobotId,
    planClient,
    plansByRobotRef,
    planStep,
    setPlanStep,
    planDataRevision,
    bumpPlanRevision,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    pickNode,
    clearPlanMode,
  };
}

export type UseSceneViewer2DReturn = ReturnType<typeof useSceneViewer2D>;

export const SceneViewer2DContext = createContext<
  UseSceneViewer2DReturn | undefined
>(undefined);

const useSceneViewer2DContext = () => {
  const ctx = useContext(SceneViewer2DContext);
  if (ctx === undefined) {
    throw new Error(
      'useSceneViewer2DContext must be inside a SceneViewer2DContext.Provider',
    );
  }
  return ctx;
};

export function useSceneViewer2DLoadingOverlay() {
  const { loadStatus, loadMessage } = useSceneViewer2DContext();
  return { loadStatus, loadMessage };
}

export function useSceneViewer2DViewport() {
  const {
    mapClient,
    sceneClient,
    robotClient,
    setLoadStatus,
    setLoadMessage,
    zoomHandlerRef,
    targetZoom,
    fitMode,
    fitTrigger,
    robots,
    selectedRobotId,
    setSelectedRobotId,
    plansByRobotRef,
    planStep,
    planDataRevision,
    planModeActive,
    goalInfo,
    pickNode,
  } = useSceneViewer2DContext();
  return {
    mapClient,
    sceneClient,
    robotClient,
    setLoadStatus,
    setLoadMessage,
    zoomHandlerRef,
    targetZoom,
    fitMode,
    fitTrigger,
    robots,
    selectedRobotId,
    setSelectedRobotId,
    plansByRobotRef,
    planStep,
    planDataRevision,
    planModeActive,
    goalInfo,
    pickNode,
  };
}

export function useSceneViewer2DPlanScrubber() {
  const {
    plansByRobotRef,
    planStep,
    setPlanStep,
    bumpPlanRevision,
    planClient,
    robotClient,
    robots,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
  } = useSceneViewer2DContext();
  return {
    plansByRobotRef,
    planStep,
    setPlanStep,
    bumpPlanRevision,
    planClient,
    robotClient,
    robots,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
  };
}

export function useSceneViewer2DRobots() {
  const { robots, robotClient, selectedRobotId, setSelectedRobotId } =
    useSceneViewer2DContext();
  return { robots, robotClient, selectedRobotId, setSelectedRobotId };
}

export function useSceneViewer2DControls() {
  const { zoomHandlerRef, setTargetZoom, fitMode, setFitMode, triggerFit } =
    useSceneViewer2DContext();
  return {
    zoomHandlerRef,
    setTargetZoom,
    fitMode,
    setFitMode,
    triggerFit,
  };
}
