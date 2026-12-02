import type { MutableRefObject, Dispatch, SetStateAction } from 'react';
import { useCallback } from 'react';
import { Box, Slider, Text } from '@chakra-ui/react';
import type { Plan, Robot } from '@rmf2-ui/data';
import { PlanPanelPlanCard } from './plan-panel-plan-card';
import { PlanPanelPlanActions } from './plan-panel-plan-actions';

export interface PlanData {
  byRobot: Record<string, Plan.Waypoint[]>;
  maxSteps: number;
}

export interface GoalInfo {
  armedRobotId: string | null;
  goals: Record<string, string>; // robotId -> goalNodeId
}

export interface PlanPanelRootProps {
  planClient: Plan.IClient;
  robotClient: Robot.IClient;
  robots: Robot.State[];
  plansByRobotRef: MutableRefObject<PlanData>;
  planStep: number;
  setPlanStep: (step: number) => void;
  bumpPlanRevision?: () => void;
  planModeActive: boolean;
  setPlanModeActive: Dispatch<SetStateAction<boolean>>;
  goalInfo: GoalInfo;
  setGoalInfo: Dispatch<SetStateAction<GoalInfo>>;
  clearPlanMode: () => void;
}

export function PlanPanelRoot({
  planClient,
  robotClient,
  robots,
  plansByRobotRef,
  planStep,
  setPlanStep,
  bumpPlanRevision,
  planModeActive,
  setPlanModeActive,
  goalInfo,
  setGoalInfo,
  clearPlanMode,
}: PlanPanelRootProps) {
  const { byRobot, maxSteps } = plansByRobotRef.current;
  const robotEntries = Object.entries(byRobot);

  const loadPlan = useCallback(async () => {
    try {
      const cache = await planClient.getPlanCache();
      const max = Math.max(
        0,
        ...Object.values(cache).map((wps) => wps.length - 1),
      );
      plansByRobotRef.current = { byRobot: cache, maxSteps: max };
      bumpPlanRevision?.();
    } catch {
      // ignore fetch errors
    }
  }, [planClient, plansByRobotRef, bumpPlanRevision]);

  const submitPlan = useCallback(async () => {
    const requests: Plan.TaskRequest[] = Object.entries(goalInfo.goals).map(
      ([robotId, goalNodeId]) => ({ robotId, goal: goalNodeId }),
    );
    if (requests.length === 0) return;
    await planClient.submitTasks(requests, { mode: 'submit' });
    clearPlanMode();
    await loadPlan();
  }, [planClient, goalInfo, clearPlanMode, loadPlan]);

  const armRobot = useCallback(
    (robotId: string) => {
      setGoalInfo((prev) => ({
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

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <PlanPanelPlanActions
        robots={robots}
        robotClient={robotClient}
        goalInfo={goalInfo}
        planModeActive={planModeActive}
        onEnterPlanMode={enterPlanMode}
        onClearPlanMode={clearPlanMode}
        onArmRobot={armRobot}
        onSubmit={submitPlan}
        onLoad={loadPlan}
      />

      {robotEntries.length > 0 && (
        <Box>
          <Text
            fontSize="2xs"
            color="fg.subtle"
            textTransform="uppercase"
            letterSpacing="wide"
            mb={2}
          >
            Current Plan
          </Text>
          <Box display="flex" flexDirection="column" gap={1} mb={3}>
            {robotEntries.map(([robotId, waypoints]) => {
              const robotIdx = robots.findIndex((r) => r.robotId === robotId);
              const color = robotClient.getRobotColor(
                robotId,
                robotIdx >= 0 ? robotIdx : 0,
              );
              return (
                <PlanPanelPlanCard
                  key={robotId}
                  robotId={robotId}
                  robotColor={color}
                  waypoints={waypoints}
                  currentStep={planStep}
                />
              );
            })}
          </Box>

          {maxSteps > 0 && (
            <Box px={1}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Text fontSize="xs" color="fg.muted">
                  Step
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  {planStep}/{maxSteps}
                </Text>
              </Box>
              <Slider.Root
                min={0}
                max={maxSteps}
                step={1}
                value={[planStep]}
                onValueChange={(details) => setPlanStep(details.value[0] ?? 0)}
              >
                <Slider.Control>
                  <Slider.Track>
                    <Slider.Range />
                  </Slider.Track>
                  <Slider.Thumb index={0} />
                </Slider.Control>
              </Slider.Root>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
