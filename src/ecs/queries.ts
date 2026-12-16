import { CASTLES_TO_WIN, PLAYER_TEAM } from "../config";
import {
  TEAMS,
  type Entity,
  type OrderKind,
  type Team,
  type World,
} from "./world";

export const activeController = (world: World) =>
  winningTeam(world)
    ? undefined
    : world.controllers[world.activeTeam];

export const viewingTeam = (world: World) =>
  activeController(world) === "human"
    ? world.activeTeam
    : PLAYER_TEAM;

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

export const controllingTeam = (world: World, territory: Entity) => {
  const { teams, marched } = world;
  const holders = [territory, ...unitsAt(world, territory)];
  return holders
    .filter((holder) => !marched.has(holder))
    .map((holder) => teams.get(holder))
    .find((team) => team !== undefined);
};

export const victoryPoints = (world: World, team: Team) =>
  [...world.resources].filter(
    ([territory, resource]) =>
      resource === "castle" &&
      controllingTeam(world, territory) === team,
  ).length;

export const winningTeam = (world: World) =>
  TEAMS.find((team) => victoryPoints(world, team) >= CASTLES_TO_WIN);

export const extractableAt = (world: World, territory: Entity) => {
  const resource = world.resources.get(territory);
  return resource === "castle" ? undefined : resource;
};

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

export const grantedOrder = (
  { orders }: World,
  token: Entity,
  kind: OrderKind,
) => orders.get(token)!.find((order) => order.kind === kind);

export const hasPlacedOrders = (world: World) =>
  activeOrders(world).some((token) => world.locations.has(token));

export const orderableTerritories = (
  world: World,
  token: Entity,
): Entity[] =>
  [...world.territories.keys()].filter(
    (territory) =>
      ordersAt(world, territory).length === 0 &&
      hasAlliesAt(world, token, territory),
  );

const canMarch = (world: World, token: Entity) => {
  const territory = world.locations.get(token);
  return (
    territory !== undefined &&
    !world.spentOrders.has(token) &&
    grantedOrder(world, token, "march") !== undefined &&
    hasAlliesAt(world, token, territory)
  );
};

export const resolvableMarches = (world: World): Entity[] =>
  world.phase === "action" && world.activeOrder === undefined
    ? activeOrders(world).filter((token) => canMarch(world, token))
    : [];

export const marchOrigin = (world: World): Entity | undefined =>
  world.phase === "action" && world.activeOrder !== undefined
    ? world.locations.get(world.activeOrder)
    : undefined;

export const availableTerritories = (world: World): Entity[] => {
  const origin = marchOrigin(world);
  if (origin !== undefined)
    return world.grabbed.size > 0
      ? [...world.territories.get(origin)!]
      : [];
  return world.activeOrder === undefined
    ? []
    : orderableTerritories(world, world.activeOrder);
};
