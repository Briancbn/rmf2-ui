import { Box, Slider, Text } from '@chakra-ui/react';
import { usePlanPanel } from './use-plan-panel';
import { PlanPanelPlanCard } from './plan-panel-plan-card';
import { PlanPanelPlanActions } from './plan-panel-plan-actions';

export function PlanPanel() {
  const {
    plansByRobotRef,
    planStep,
    setPlanStep,
    robotClient,
    robots,
    planModeActive,
    goalInfo,
    loadPlan,
    submitPlan,
    armRobot,
    enterPlanMode,
    clearPlanMode,
  } = usePlanPanel();

  const { byRobot, maxSteps } = plansByRobotRef.current;
  const robotEntries = Object.entries(byRobot);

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
