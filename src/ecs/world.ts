import { PLAYER_TEAM } from "../config";
import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;
export type Team = "red";
export type Phase = "order" | "action";

export const PIECE_KINDS = ["footman", "knight"] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];

export const ORDER_KINDS = ["march", "defend", "extract"] as const;
export type OrderKind = (typeof ORDER_KINDS)[number];

export interface Order {
  kind: OrderKind;
  bonus: number;
}

export interface Hero {
  name: string;
  portrait: string;
  orders: Order[];
}

export const RESOURCE_KINDS = ["castle", "gold"] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export interface Extraction {
  territory: Entity;
  resource: ResourceKind;
  amount: number;
}

export const LOCAL_PLAYER: Entity = 0;

export interface World {
  nextEntity: Entity;
  phase: Phase;
  outlines: Map<Entity, Point[]>;
  pieceSpots: Map<Entity, Point>;
  orderSpots: Map<Entity, Point>;
  resourceSpots: Map<Entity, Point>;
  territories: TerritoryGraph;
  pieces: Map<Entity, PieceKind>;
  teams: Map<Entity, Team>;
  orders: Map<Entity, Order[]>;
  heroes: Map<Entity, Hero>;
  resources: Map<Entity, ResourceKind>;
  stockpile: Record<ResourceKind, number>;
  extractions: Extraction[];
  locations: Map<Entity, Entity>;
  spentOrders: Set<Entity>;
  selected?: Entity;
}

export const createWorld = (): World => ({
  nextEntity: LOCAL_PLAYER + 1,
  phase: "order",
  outlines: new Map(),
  pieceSpots: new Map(),
  orderSpots: new Map(),
  resourceSpots: new Map(),
  territories: new Map(),
  pieces: new Map(),
  teams: new Map([[LOCAL_PLAYER, PLAYER_TEAM]]),
  orders: new Map(),
  heroes: new Map(),
  resources: new Map(),
  stockpile: { castle: 0, gold: 0 },
  extractions: [],
  locations: new Map(),
  spentOrders: new Set(),
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
