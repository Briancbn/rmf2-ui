import type { MutableRefObject, Dispatch, SetStateAction } from 'react';
import { useCallback } from 'react';
import { Card, Separator, Stack } from '@chakra-ui/react';
import type { Plan, Robot } from '@rmf2-ui/data';
import { PlanPanelPlanActions } from './plan-panel-plan-actions';
import { PlanPanelScrubber } from './plan-panel-scrubber';
import { PlanPanelPlanInfo } from './plan-panel-plan-info';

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
  setPlanStep: Dispatch<SetStateAction<number>>;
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

  const setPlanData = useCallback(
    (data: PlanData) => {
      plansByRobotRef.current = data;
      bumpPlanRevision?.();
    },
    [plansByRobotRef, bumpPlanRevision],
  );

  return (
    <Stack gap={3} flex="1" minH={0}>
      <Card.Root variant="subtle" size="sm">
        <Card.Body p={3}>
          <PlanPanelPlanActions
            planClient={planClient}
            robotClient={robotClient}
            robots={robots}
            planModeActive={planModeActive}
            setPlanModeActive={setPlanModeActive}
            goalInfo={goalInfo}
            setGoalInfo={setGoalInfo}
            clearPlanMode={clearPlanMode}
            setPlanData={setPlanData}
          />
        </Card.Body>
      </Card.Root>

      <Separator />

      <Card.Root flex="1" minH={0} variant="subtle" size="sm">
        <Card.Body
          display="flex"
          flexDirection="column"
          gap={3}
          overflow="hidden"
          p={3}
        >
          <PlanPanelScrubber
            maxSteps={maxSteps}
            planStep={planStep}
            setPlanStep={setPlanStep}
          />
          <PlanPanelPlanInfo
            byRobot={byRobot}
            maxSteps={maxSteps}
            planStep={planStep}
            setPlanStep={setPlanStep}
            robotClient={robotClient}
          />
        </Card.Body>
      </Card.Root>
    </Stack>
  );
}
