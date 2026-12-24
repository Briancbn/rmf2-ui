import { useMemo } from 'react';
import type { StackProps } from '@chakra-ui/react';
import { Stack } from '@chakra-ui/react';
import type { UsePlanPanelProps } from './use-plan-panel';
import { usePlanPanel, PlanPanelContext } from './use-plan-panel';

export type { PlanData, GoalInfo } from './use-plan-panel';

export interface PlanPanelRootProps extends StackProps, UsePlanPanelProps {}

export function PlanPanelRoot({
  children,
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
  ...rest
}: PlanPanelRootProps) {
  const context = usePlanPanel({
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
  });
  const ctx = useMemo(() => ({ ...context }), [context]);

  return (
    <Stack gap={3} flex="1" minH={0} {...rest}>
      <PlanPanelContext value={ctx}>{children}</PlanPanelContext>
    </Stack>
  );
}
