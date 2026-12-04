import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { Plan, Robot } from '@rmf2-ui/data';

export interface PlanData {
  byRobot: Record<string, Plan.Waypoint[]>;
  maxSteps: number;
}

export interface GoalInfo {
  armedRobotId: string | null;
  goals: Record<string, string>; // robotId -> goalNodeId
}

export interface UsePlanPanelProps {
  planClient?: Plan.IClient;
  robotClient?: Robot.IClient;
  robots?: Robot.State[];
  /**
   * Plan cache owned by an outer provider (e.g. SceneViewer2D), so the map
   * overlay and this panel render the same waypoints.
   */
  plansByRobotRef?: MutableRefObject<PlanData>;
  planStep?: number;
  setPlanStep?: Dispatch<SetStateAction<number>>;
  bumpPlanRevision?: () => void;
  planModeActive?: boolean;
  setPlanModeActive?: Dispatch<SetStateAction<boolean>>;
  goalInfo?: GoalInfo;
  setGoalInfo?: Dispatch<SetStateAction<GoalInfo>>;
  clearPlanMode?: () => void;
}

const DEFAULT_PLAN_CLIENT: Plan.IClient = new Plan.MockClient();
const DEFAULT_ROBOT_CLIENT: Robot.IClient = new Robot.MockClient();

export function usePlanPanel(props: UsePlanPanelProps = {}) {
  const planClient = props.planClient ?? DEFAULT_PLAN_CLIENT;
  const robotClient = props.robotClient ?? DEFAULT_ROBOT_CLIENT;

  const ownPlansRef = useRef<PlanData>({ byRobot: {}, maxSteps: 0 });
  const [ownPlanStep, setOwnPlanStep] = useState(0);
  const [ownPlanModeActive, setOwnPlanModeActive] = useState(false);
  const [ownGoalInfo, setOwnGoalInfo] = useState<GoalInfo>({
    armedRobotId: null,
    goals: {},
  });
  const [, setRevision] = useState(0);

  const plansByRobotRef = props.plansByRobotRef ?? ownPlansRef;
  const planStep = props.planStep ?? ownPlanStep;
  const setPlanStep = props.setPlanStep ?? setOwnPlanStep;
  const planModeActive = props.planModeActive ?? ownPlanModeActive;
  const setPlanModeActive = props.setPlanModeActive ?? setOwnPlanModeActive;
  const goalInfo = props.goalInfo ?? ownGoalInfo;
  const setGoalInfo = props.setGoalInfo ?? setOwnGoalInfo;

  const bumpOwnRevision = useCallback(() => setRevision((r) => r + 1), []);
  const bumpPlanRevision = props.bumpPlanRevision ?? bumpOwnRevision;

  const clearOwnPlanMode = useCallback(() => {
    setOwnPlanModeActive(false);
    setOwnGoalInfo({ armedRobotId: null, goals: {} });
  }, []);
  const clearPlanMode = props.clearPlanMode ?? clearOwnPlanMode;

  const setPlanData = useCallback(
    (data: PlanData) => {
      plansByRobotRef.current = data;
      bumpPlanRevision();
    },
    [plansByRobotRef, bumpPlanRevision],
  );

  return {
    planClient,
    robotClient,
    robots: props.robots ?? [],
    planData: plansByRobotRef.current,
    setPlanData,
    planStep,
    setPlanStep,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
  };
}

export type UsePlanPanelReturn = ReturnType<typeof usePlanPanel>;

export const PlanPanelContext = createContext<UsePlanPanelReturn | undefined>(
  undefined,
);

const usePlanPanelContext = () => {
  const ctx = useContext(PlanPanelContext);
  if (!ctx)
    throw new Error(
      'usePlanPanelContext must be inside a PlanPanelContext.Provider',
    );
  return ctx;
};

export function usePlanPanelScrubber() {
  const { planData, planStep, setPlanStep } = usePlanPanelContext();
  return { maxSteps: planData.maxSteps, planStep, setPlanStep };
}

export function usePlanPanelPlanInfo() {
  const { planData, planStep, setPlanStep, robotClient } =
    usePlanPanelContext();
  return { planData, planStep, setPlanStep, robotClient };
}

export function usePlanPanelPlanActions() {
  const {
    planClient,
    robotClient,
    robots,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
    setPlanData,
  } = usePlanPanelContext();
  return {
    planClient,
    robotClient,
    robots,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
    setPlanData,
  };
}
