import { useState, useCallback, useRef } from 'react';
import type { Plan, Robot } from '@rmf2-ui/data';
import type { GoalInfo, PlanData } from './plan-panel-root';

export type { GoalInfo, PlanData };

export interface UsePlanPanelProps {
  planClient: Plan.IClient;
  robotClient: Robot.IClient;
}

export function usePlanPanel({ planClient, robotClient }: UsePlanPanelProps) {
  const plansByRobotRef = useRef<PlanData>({ byRobot: {}, maxSteps: 0 });
  const [planStep, setPlanStep] = useState(0);
  const [planModeActive, setPlanModeActive] = useState(false);
  const [goalInfo, setGoalInfo] = useState<GoalInfo>({
    armedRobotId: null,
    goals: {},
  });

  const clearPlanMode = useCallback(() => {
    setPlanModeActive(false);
    setGoalInfo({ armedRobotId: null, goals: {} });
  }, []);

  return {
    planClient,
    robotClient,
    plansByRobotRef,
    planStep,
    setPlanStep,
    planModeActive,
    setPlanModeActive,
    goalInfo,
    setGoalInfo,
    clearPlanMode,
  };
}
