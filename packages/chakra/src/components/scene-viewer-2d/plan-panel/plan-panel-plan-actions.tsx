import { Box, Button, Text } from '@chakra-ui/react';
import type { SceneViewer } from '@rmf2-ui/data';
import type { GoalInfo } from './use-plan-panel';

interface PlanPanelPlanActionsProps {
  robots: SceneViewer.RobotState[];
  robotClient: SceneViewer.IRobotClient;
  goalInfo: GoalInfo;
  planModeActive: boolean;
  onEnterPlanMode: () => void;
  onClearPlanMode: () => void;
  onArmRobot: (robotId: string) => void;
  onSubmit: () => void;
  onLoad: () => void;
}

export function PlanPanelPlanActions({
  robots,
  robotClient,
  goalInfo,
  planModeActive,
  onEnterPlanMode,
  onClearPlanMode,
  onArmRobot,
  onSubmit,
  onLoad,
}: PlanPanelPlanActionsProps) {
  const goalsSet = Object.keys(goalInfo.goals).length;

  if (!planModeActive) {
    return (
      <Box display="flex" gap={2}>
        <Button size="xs" variant="outline" onClick={onEnterPlanMode} flex="1">
          Set Goals
        </Button>
        <Button size="xs" variant="surface" onClick={onLoad} flex="1">
          Refresh Plan
        </Button>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Text fontSize="xs" color="fg.muted">
        Arm a robot then click a node on the map to set its goal.
      </Text>
      <Box display="flex" flexWrap="wrap" gap={1}>
        {robots.map((robot, i) => {
          const color = robotClient.getRobotColor(robot.robotId, i);
          const isArmed = goalInfo.armedRobotId === robot.robotId;
          const goal = goalInfo.goals[robot.robotId];
          return (
            <Button
              key={robot.robotId}
              size="xs"
              variant={isArmed ? 'solid' : 'outline'}
              onClick={() => onArmRobot(robot.robotId)}
              borderColor={color}
              color={isArmed ? 'white' : color}
              bg={isArmed ? color : undefined}
              _hover={{ bg: color, color: 'white', opacity: 0.9 }}
            >
              {robot.robotId}
              {goal ? ` → ${goal}` : ''}
            </Button>
          );
        })}
      </Box>
      <Box display="flex" gap={2}>
        <Button
          size="xs"
          variant="outline"
          onClick={onClearPlanMode}
          flex="1"
          colorPalette="gray"
        >
          Cancel
        </Button>
        <Button
          size="xs"
          onClick={onSubmit}
          flex="1"
          disabled={goalsSet === 0}
          colorPalette="blue"
        >
          Submit
        </Button>
      </Box>
    </Box>
  );
}
