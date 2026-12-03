export type { IMapClient } from '../../map/client-base';
export { MockMapClient } from '../../map/mock-client';
export type {
  MockMapClientOptions,
  GridLayout,
  GridObstacle,
} from '../../map/mock-client';

export type {
  ISceneClient,
  SceneBackground,
  SceneBackgroundImage,
  SceneBackgroundColor,
} from './scene-client-base';
export { MockSceneClient } from './mock-scene-client';
export type { MockSceneClientOptions } from './mock-scene-client';

export type {
  IRobotClient,
  RobotState,
  RobotConnection,
  RobotActionStatus,
  RobotActionState,
  RobotNodeState,
  RobotEdgeState,
  RobotOrder,
  RobotFactsheetTypeSpec,
  RobotFactsheetPhysical,
  RobotFactsheetAction,
  RobotFactsheet,
  InstantActionError,
  InstantActionItem,
  InstantActionResult,
} from '../../robot/client-base';
export { MockRobotClient } from '../../robot/mock-client';

export type {
  IPlanClient,
  PlanWaypoint,
  PlanTaskStatus,
  PlanTaskSubmitResult,
  PlanStatus,
  PlanTaskRequest,
} from '../../plan/client-base';
export { MockPlanClient } from '../../plan/mock-client';
