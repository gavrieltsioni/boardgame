import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;

export interface World {
  outlines: Map<Entity, Point[]>;
  colors: Map<Entity, number>;
  territories: TerritoryGraph;
}

export const createWorld = (): World => ({
  outlines: new Map(),
  colors: new Map(),
  territories: new Map(),
});
