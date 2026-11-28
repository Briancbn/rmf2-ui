import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SceneViewer } from '@rmf2-ui/data';

export interface PlanData {
  byRobot: Record<string, SceneViewer.PlanWaypoint[]>;
  maxSteps: number;
}

export interface GoalInfo {
  armedRobotId: string | null;
  goals: Record<string, string>; // robotId → goalNodeId
}

export type LoadStatus = 'loading' | 'success' | 'error';

export interface LoadMessage {
  title: string;
  description?: string;
}

export interface UseSceneViewer2DProps {
  mapClient?: SceneViewer.IMapClient;
  sceneClient?: SceneViewer.ISceneClient;
  robotClient?: SceneViewer.IRobotClient;
  planClient?: SceneViewer.IPlanClient;
}

interface ZoomState {
  zoom: number;
  listeners: Set<(zoom: number) => void>;
}

const DEFAULT_MAP_CLIENT: SceneViewer.IMapClient =
  new SceneViewer.FallbackMapClient({ delay: 2000 });
const DEFAULT_SCENE_CLIENT: SceneViewer.ISceneClient =
  SceneViewer.FallbackSceneClient.fromColor('#f3f4f6');
const DEFAULT_ROBOT_CLIENT: SceneViewer.IRobotClient =
  new SceneViewer.FallbackRobotClient();
const DEFAULT_PLAN_CLIENT: SceneViewer.IPlanClient =
  new SceneViewer.FallbackPlanClient();

export function useSceneViewer2D(props: UseSceneViewer2DProps = {}) {
  const mapClient = props.mapClient ?? DEFAULT_MAP_CLIENT;
  const sceneClient = props.sceneClient ?? DEFAULT_SCENE_CLIENT;
  const robotClient = props.robotClient ?? DEFAULT_ROBOT_CLIENT;
  const planClient = props.planClient ?? DEFAULT_PLAN_CLIENT;

  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadMessage, setLoadMessage] = useState<LoadMessage | undefined>();

  const zoomRef = useRef<ZoomState>({ zoom: 100, listeners: new Set() });
  const notifyZoom = useCallback((zoom: number) => {
    zoomRef.current.zoom = zoom;
    zoomRef.current.listeners.forEach((cb) => cb(zoom));
  }, []);
  const registerZoomListener = useCallback((cb: (zoom: number) => void) => {
    zoomRef.current.listeners.add(cb);
    return () => {
      zoomRef.current.listeners.delete(cb);
    };
  }, []);

  const [robots, setRobots] = useState<SceneViewer.RobotState[]>([]);
  useEffect(() => robotClient.subscribeRobotStates(setRobots), [robotClient]);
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
    zoomRef,
    notifyZoom,
    registerZoomListener,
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
    notifyZoom,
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
    notifyZoom,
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
  const {
    registerZoomListener,
    setTargetZoom,
    fitMode,
    setFitMode,
    triggerFit,
  } = useSceneViewer2DContext();
  return {
    registerZoomListener,
    setTargetZoom,
    fitMode,
    setFitMode,
    triggerFit,
  };
}
