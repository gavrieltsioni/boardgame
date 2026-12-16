import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;

export const PIECE_KINDS = ["footman", "knight"] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];

export interface World {
  nextEntity: Entity;
  outlines: Map<Entity, Point[]>;
  colors: Map<Entity, number>;
  centers: Map<Entity, Point>;
  territories: TerritoryGraph;
  pieces: Map<Entity, PieceKind>;
  locations: Map<Entity, Entity>;
  selected?: Entity;
}

export const createWorld = (): World => ({
  nextEntity: 0,
  outlines: new Map(),
  colors: new Map(),
  centers: new Map(),
  territories: new Map(),
  pieces: new Map(),
  locations: new Map(),
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
