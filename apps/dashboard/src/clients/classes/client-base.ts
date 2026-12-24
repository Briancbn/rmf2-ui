import type {
  RobotDefinition,
  RobotPositionResponse,
  RobotWaypoint,
} from '@/pages/dashboard/system/map/components/robot-types';

export class MapClientError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly isNetwork: boolean = false,
  ) {
    super(message);
    this.name = 'MapClientError';
  }
}

export type RobotPath = {
  waypoints: RobotWaypoint[];
  /** Whether the path loops back to its first waypoint (closes the rendered polyline). */
  loop: boolean;
};

export interface IMapClient {
  getRobotList(): Promise<RobotDefinition[]>;
  /** Returns the URL to pass to Three.js GLTFLoader (binary route). */
  getSceneUrl(): string;
  getRobotPath(robotId: number): Promise<RobotPath>;
  /** Returns the URL to pass to Three.js GLTFLoader (binary route). */
  getModelUrl(robotModel: string): string;
  getRobotPosition(robotId: number): Promise<RobotPositionResponse | null>;
}
