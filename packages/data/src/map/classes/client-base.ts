import type { LifData } from './lif';

export interface IMapClient {
  getMapData(): Promise<LifData>;
}
