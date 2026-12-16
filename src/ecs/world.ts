import {
  GAME_MODE,
  PLAYER_TEAM,
  RIVAL_CONTROLLERS,
  STARTING_GOLD,
} from "../config";
import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;
export const TEAMS = ["red", "blue", "green", "purple"] as const;
export type Team = (typeof TEAMS)[number];
export type GameMode = "passAndPlay" | "ai" | "online";
export type Controller = "human" | "computer" | "remote";
export type Phase = "order" | "march" | "muster";

export const PIECE_KINDS = ["footman", "knight"] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];

export interface Strength {
  attack: number;
  defense: number;
}

export const ORDER_KINDS = [
  "march",
  "defend",
  "muster",
  "extract",
] as const;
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

export type ExtractableKind = Exclude<ResourceKind, "castle">;
export type Stockpile = Record<ExtractableKind, number>;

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

export const perTeam = <T>(create: (team: Team) => T) =>
  Object.fromEntries(
    TEAMS.map((team) => [team, create(team)]),
  ) as Record<Team, T>;

const startingStockpile = (): Stockpile => ({
  influence: 0,
  gold: STARTING_GOLD,
});

export const createWorld = (): World => ({
  nextEntity: 0,
  phase: "order",
  activeTeam: TEAMS[0],
  controllers: perTeam((team) =>
    team === PLAYER_TEAM ? "human" : RIVAL_CONTROLLERS[GAME_MODE],
  ),
  dominance: [...TEAMS],
  bids: perTeam(() => 0),
  outlines: new Map(),
  spots: new Map(),
  territories: new Map(),
  pieces: new Map(),
  teams: new Map(),
  orders: new Map(),
  heroes: new Map(),
  resources: new Map(),
  stockpiles: perTeam(startingStockpile),
  announcements: [],
  locations: new Map(),
  spentOrders: new Set(),
  grabbed: new Set(),
  marched: new Set(),
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
