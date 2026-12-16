import { CONTROLLERS, GAME_MODE, STARTING_GOLD } from "../config";
import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;
export const TEAMS = ["red", "blue"] as const;
export type Team = (typeof TEAMS)[number];
export type GameMode = "passAndPlay" | "ai" | "online";
export type Controller = "human" | "computer" | "remote";
export type Phase = "order" | "action";

export const PIECE_KINDS = ["footman", "knight"] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];

export interface Strength {
  attack: number;
  defense: number;
}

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

export const RESOURCE_KINDS = [
  "castle",
  "influence",
  "gold",
] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export type SpotKind = PieceKind | "resource" | "order";
export type TerritorySpots = Record<SpotKind, Point>;

export type Stockpile = Record<ResourceKind, number>;

export interface Announcement {
  territory: Entity;
  text: string;
}

export interface World {
  nextEntity: Entity;
  phase: Phase;
  activeTeam: Team;
  controllers: Record<Team, Controller>;
  dominance: Team[];
  bids?: Record<Team, number>;
  outlines: Map<Entity, Point[]>;
  spots: Map<Entity, TerritorySpots>;
  territories: TerritoryGraph;
  pieces: Map<Entity, PieceKind>;
  teams: Map<Entity, Team>;
  orders: Map<Entity, Order[]>;
  heroes: Map<Entity, Hero>;
  resources: Map<Entity, ResourceKind>;
  stockpiles: Record<Team, Stockpile>;
  announcements: Announcement[];
  locations: Map<Entity, Entity>;
  spentOrders: Set<Entity>;
  activeOrder?: Entity;
  grabbed: Set<Entity>;
  marched: Set<Entity>;
}

const startingStockpile = (): Stockpile => ({
  castle: 0,
  influence: 0,
  gold: STARTING_GOLD,
});

export const createWorld = (): World => ({
  nextEntity: 0,
  phase: "order",
  activeTeam: "red",
  controllers: CONTROLLERS[GAME_MODE],
  dominance: [...TEAMS],
  bids: { red: 0, blue: 0 },
  outlines: new Map(),
  spots: new Map(),
  territories: new Map(),
  pieces: new Map(),
  teams: new Map(),
  orders: new Map(),
  heroes: new Map(),
  resources: new Map(),
  stockpiles: {
    red: startingStockpile(),
    blue: startingStockpile(),
  },
  announcements: [],
  locations: new Map(),
  spentOrders: new Set(),
  grabbed: new Set(),
  marched: new Set(),
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
