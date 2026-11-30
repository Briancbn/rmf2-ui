export type {
  IRobotClient as IClient,
  RobotState as State,
  RobotConnection as Connection,
  RobotActionStatus as ActionStatus,
  RobotActionState as ActionState,
  RobotNodeState as NodeState,
  RobotEdgeState as EdgeState,
  RobotOrder as Order,
  RobotFactsheetTypeSpec as FactsheetTypeSpec,
  RobotFactsheetPhysical as FactsheetPhysical,
  RobotFactsheetAction as FactsheetAction,
  RobotFactsheet as Factsheet,
  InstantActionError,
  InstantActionItem,
  InstantActionResult,
} from '../scene-viewer/classes/robot-client-base';

export { FallbackRobotClient as FallbackClient } from '../scene-viewer/classes/fallback-robot-client';
