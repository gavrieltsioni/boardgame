import {
  FINAL_ROUND,
  PLAYER_TEAM,
  VICTORY_POINTS_TO_WIN,
} from "../config";
import {
  TEAMS,
  type Controller,
  type Entity,
  type OrderKind,
  type ResourceKind,
  type Team,
  type World,
} from "./world";

export const activeController = (
  world: World,
): Controller | undefined => {
  if (winningTeam(world)) return undefined;
  return world.phase === "extract"
    ? "computer"
    : world.controllers[world.activeTeam];
};

export const viewingTeam = (world: World) =>
  activeController(world) === "human"
    ? world.activeTeam
    : PLAYER_TEAM;

export const isPlanning = ({ phase }: World) =>
  phase === "refresh" || phase === "order";

export const isSecret = (
  world: World,
  token: Entity,
  observer: Team,
) => isPlanning(world) && world.teams.get(token) !== observer;

export const rivalTeams = (world: World) =>
  TEAMS.filter((team) => team !== viewingTeam(world));

const occupants = (
  { locations }: World,
  candidates: Map<Entity, unknown>,
  territory: Entity,
) =>
  [...candidates.keys()].filter(
    (entity) => locations.get(entity) === territory,
  );

export const unitsAt = (world: World, territory: Entity) =>
  occupants(world, world.pieces, territory);

export const alliesAt = (world: World, territory: Entity) =>
  unitsAt(world, territory).filter(
    (unit) => world.teams.get(unit) === world.activeTeam,
  );

export const enemiesAt = (world: World, territory: Entity) =>
  unitsAt(world, territory).filter(
    (unit) => world.teams.get(unit) !== world.activeTeam,
  );

export const readyAlliesAt = (world: World, territory: Entity) =>
  alliesAt(world, territory).filter(
    (unit) => !world.routed.has(unit),
  );

export const isRetreating = ({ retreats }: World, unit: Entity) =>
  retreats.some(({ units }) => units.includes(unit));

const occupyingTeam = (world: World, territory: Entity) => {
  const settled = unitsAt(world, territory).find(
    (unit) =>
      !world.marched.has(unit) && !isRetreating(world, unit),
  );
  return settled === undefined ? undefined : world.teams.get(settled);
};

export const homeTeam = ({ teams }: World, territory: Entity) =>
  teams.get(territory);

export const territoryTeam = (world: World, territory: Entity) =>
  homeTeam(world, territory) ?? occupyingTeam(world, territory);

const controllingTeam = (world: World, territory: Entity) =>
  occupyingTeam(world, territory) ?? homeTeam(world, territory);

export const hasCastle = (world: World, territory: Entity) =>
  homeTeam(world, territory) !== undefined ||
  world.castles.has(territory);

export const victoryPoints = (world: World, team: Team) =>
  [...world.territories.keys()].filter(
    (territory) =>
      hasCastle(world, territory) &&
      controllingTeam(world, territory) === team,
  ).length;

const leadingTeam = (world: World) =>
  world.dominance.reduce((leader, team) =>
    victoryPoints(world, team) > victoryPoints(world, leader)
      ? team
      : leader,
  );

export const winningTeam = (world: World) =>
  world.round > FINAL_ROUND
    ? leadingTeam(world)
    : TEAMS.find(
        (team) =>
          victoryPoints(world, team) >= VICTORY_POINTS_TO_WIN,
      );

export const goldAt = (world: World, territory: Entity) =>
  world.goldDeposits.get(territory) ?? 0;

export const resourcesAt = (
  world: World,
  territory: Entity,
): ResourceKind[] => [
  ...(world.castles.has(territory) ? ["castle" as const] : []),
  ...Array(goldAt(world, territory)).fill("gold"),
];

export const ordersAt = (world: World, territory: Entity) =>
  occupants(world, world.orders, territory);

export const activeOrders = ({ orders, teams, activeTeam }: World) =>
  [...orders.keys()].filter((o) => teams.get(o) === activeTeam);

export const hasAlliesAt = (
  world: World,
  entity: Entity,
  territory: Entity,
) =>
  unitsAt(world, territory).some(
    (unit) => world.teams.get(unit) === world.teams.get(entity),
  );

export const canCommand = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  homeTeam(world, territory) === world.teams.get(token) ||
  hasAlliesAt(world, token, territory);

export const isSecured = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  canCommand(world, token, territory) &&
  unitsAt(world, territory).every(
    (unit) => world.teams.get(unit) === world.teams.get(token),
  );

export const grantedOrder = (
  { orders }: World,
  token: Entity,
  kind: OrderKind,
) => orders.get(token)!.find((order) => order.kind === kind);

export const unspentOrder = (
  world: World,
  token: Entity,
  kind: OrderKind,
) => {
  const order = grantedOrder(world, token, kind);
  return order && !world.spentOrders.has(order) ? order : undefined;
};

export const hasPlacedOrders = (world: World) =>
  activeOrders(world).some((token) => world.locations.has(token));

const isUsableAt = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  hasCastle(world, territory) ||
  world.orders.get(token)!.some(({ kind }) => kind !== "muster");

export const orderableTerritories = (
  world: World,
  token: Entity,
): Entity[] =>
  [...world.territories.keys()].filter(
    (territory) =>
      canCommand(world, token, territory) &&
      isUsableAt(world, token, territory) &&
      !ordersAt(world, territory).some(
        (order) => world.teams.get(order) === world.teams.get(token),
      ),
  );
