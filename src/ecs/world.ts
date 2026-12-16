import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;
export type Phase = "order" | "action";

export const PIECE_KINDS = ["footman", "knight"] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];

export const ORDER_KINDS = ["march", "defend"] as const;
export type OrderKind = (typeof ORDER_KINDS)[number];

export interface World {
  nextEntity: Entity;
  phase: Phase;
  outlines: Map<Entity, Point[]>;
  colors: Map<Entity, number>;
  pieceSpots: Map<Entity, Point>;
  orderSpots: Map<Entity, Point>;
  territories: TerritoryGraph;
  pieces: Map<Entity, PieceKind>;
  orders: Map<Entity, OrderKind>;
  locations: Map<Entity, Entity>;
  spentOrders: Set<Entity>;
  selected?: Entity;
}

export const createWorld = (): World => ({
  nextEntity: 0,
  phase: "order",
  outlines: new Map(),
  colors: new Map(),
  pieceSpots: new Map(),
  orderSpots: new Map(),
  territories: new Map(),
  pieces: new Map(),
  orders: new Map(),
  locations: new Map(),
  spentOrders: new Set(),
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
