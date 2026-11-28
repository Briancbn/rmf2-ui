import { useCallback } from 'react';
import { SceneViewer } from '@rmf2-ui/data';
import { useSceneViewer2DPlanScrubber } from '../use-scene-viewer-2d';
import type { GoalInfo, PlanData } from '../use-scene-viewer-2d';

export type { GoalInfo, PlanData };

export function usePlanPanel() {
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
  } = useSceneViewer2DPlanScrubber();

  const loadPlan = useCallback(async () => {
    try {
      const cache = await planClient.getPlanCache();
      const maxSteps = Math.max(
        0,
        ...Object.values(cache).map((wps) => wps.length - 1),
      );
      plansByRobotRef.current = { byRobot: cache, maxSteps };
      bumpPlanRevision();
    } catch {
      // ignore fetch errors
    }
  }, [planClient, plansByRobotRef, bumpPlanRevision]);

  const submitPlan = useCallback(async () => {
    const requests: SceneViewer.PlanTaskRequest[] = Object.entries(
      goalInfo.goals,
    ).map(([robotId, goalNodeId]) => ({ robotId, goal: goalNodeId }));
    if (requests.length === 0) return;
    await planClient.submitTasks(requests, { mode: 'submit' });
    clearPlanMode();
    await loadPlan();
  }, [planClient, goalInfo, clearPlanMode, loadPlan]);

  const armRobot = useCallback(
    (robotId: string) => {
      setGoalInfo((prev: GoalInfo) => ({
        ...prev,
        armedRobotId: prev.armedRobotId === robotId ? null : robotId,
      }));
    },
    [setGoalInfo],
  );

  const enterPlanMode = useCallback(() => {
    setPlanModeActive(true);
    setGoalInfo({ armedRobotId: null, goals: {} });
  }, [setPlanModeActive, setGoalInfo]);

  return {
    plansByRobotRef,
    planStep,
    setPlanStep,
    planClient,
    robotClient,
    robots,
    planModeActive,
    goalInfo,
    loadPlan,
    submitPlan,
    armRobot,
    enterPlanMode,
    clearPlanMode,
  };
}
