import {
  GAME_MODE,
  PLAYER_TEAM,
  RIVAL_CONTROLLERS,
  STARTING_GOLD,
} from "../config";
import type { Point } from "../map/geometry";

export type Entity = number;
export type TerritoryGraph = Map<Entity, Set<Entity>>;
export const TEAMS = [
  "red",
  "blue",
  "green",
  "purple",
  "orange",
  "black",
] as const;
export type Team = (typeof TEAMS)[number];
export type GameMode = "passAndPlay" | "ai" | "online";
export type Controller = "human" | "computer" | "remote";
export type Phase =
  | "refresh"
  | "order"
  | "reveal"
  | "action";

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
  "support",
  "siege",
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
  swords?: number;
}

export const RESOURCE_KINDS = ["castle", "gold"] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export type SpotKind = PieceKind | "order";
export type TerritorySpots = Record<SpotKind, Point> & {
  resources: Point[];
  homeCastle?: Point;
};

export interface Announcement {
  text: string;
  team: Team;
  icon?: string;
  tint?: number;
  arrival?: Entity;
  isTurn?: boolean;
}

export interface Retreat {
  units: Entity[];
  swords: number;
}

export interface World {
  nextEntity: Entity;
  round: number;
  phase: Phase;
  activeTeam: Team;
  announcedTurn?: string;
  isRosterOpen: boolean;
  controllers: Record<Team, Controller>;
  dominance: Team[];
  bids: Record<Team, number>;
  dominancePot: Record<Team, number>;
  outlines: Map<Entity, Point[]>;
  spots: Map<Entity, TerritorySpots>;
  territories: TerritoryGraph;
  coast: Set<Entity>;
  pieces: Map<Entity, PieceKind>;
  teams: Map<Entity, Team>;
  orders: Map<Entity, Order[]>;
  heroes: Map<Entity, Hero>;
  castles: Set<Entity>;
  goldDeposits: Map<Entity, number>;
  gold: Record<Team, number>;
  announcements: Announcement[];
  locations: Map<Entity, Entity>;
  spentOrders: Set<Order>;
  activeOrder?: Entity;
  grabbed: Set<Entity>;
  marched: Set<Entity>;
  routed: Set<Entity>;
  fallen: Set<Team>;
  retreats: Retreat[];
}

export const perTeam = <T>(create: (team: Team) => T) =>
  Object.fromEntries(
    TEAMS.map((team) => [team, create(team)]),
  ) as Record<Team, T>;

export const createWorld = (): World => ({
  nextEntity: 0,
  round: 1,
  phase: "order",
  isRosterOpen: false,
  activeTeam: TEAMS[0],
  controllers: perTeam((team) =>
    team === PLAYER_TEAM ? "human" : RIVAL_CONTROLLERS[GAME_MODE],
  ),
  dominance: [...TEAMS],
  bids: perTeam(() => 0),
  dominancePot: perTeam(() => 0),
  outlines: new Map(),
  spots: new Map(),
  territories: new Map(),
  coast: new Set(),
  pieces: new Map(),
  teams: new Map(),
  orders: new Map(),
  heroes: new Map(),
  castles: new Set(),
  goldDeposits: new Map(),
  gold: perTeam(() => STARTING_GOLD),
  announcements: [],
  locations: new Map(),
  spentOrders: new Set(),
  grabbed: new Set(),
  marched: new Set(),
  routed: new Set(),
  fallen: new Set(),
  retreats: [],
});

export const createEntity = (world: World): Entity =>
  world.nextEntity++;
