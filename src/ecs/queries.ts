import { CASTLES_TO_WIN, PIECE_COST, PLAYER_TEAM } from "../config";
import {
  PIECE_KINDS,
  TEAMS,
  type Entity,
  type OrderKind,
  type PieceKind,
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

export const canCommand = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  world.teams.get(territory) === world.teams.get(token) ||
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

export const hasPlacedOrders = (world: World) =>
  activeOrders(world).some((token) => world.locations.has(token));

export const orderableTerritories = (
  world: World,
  token: Entity,
): Entity[] =>
  [...world.territories.keys()].filter(
    (territory) =>
      canCommand(world, token, territory) &&
      !ordersAt(world, territory).some(
        (order) => world.teams.get(order) === world.teams.get(token),
      ),
  );

export const canAfford = (world: World, kind: PieceKind) =>
  world.stockpiles[world.activeTeam].gold >= PIECE_COST[kind];

const isResolvable = (world: World, token: Entity) => {
  const { phase, locations, spentOrders } = world;
  const territory = locations.get(token);
  return (
    phase !== "order" &&
    territory !== undefined &&
    !spentOrders.has(token) &&
    grantedOrder(world, token, phase) !== undefined &&
    (phase === "march"
      ? hasAlliesAt(world, token, territory)
      : isSecured(world, token, territory) &&
        PIECE_KINDS.some((kind) => canAfford(world, kind)))
  );
};

export const resolvableOrders = (world: World): Entity[] =>
  activeOrders(world).filter((token) => isResolvable(world, token));

export const resolvingTerritory = ({
  phase,
  activeOrder,
  locations,
}: World) =>
  phase === "order" || activeOrder === undefined
    ? undefined
    : locations.get(activeOrder);

export const marchOrigin = (world: World) =>
  world.phase === "march" ? resolvingTerritory(world) : undefined;

export const musterSite = (world: World) =>
  world.phase === "muster" ? resolvingTerritory(world) : undefined;

export const availableTerritories = (world: World): Entity[] => {
  const origin = marchOrigin(world);
  if (origin !== undefined)
    return world.grabbed.size > 0
      ? [...world.territories.get(origin)!]
      : [];
  return world.phase === "order" && world.activeOrder !== undefined
    ? orderableTerritories(world, world.activeOrder)
    : [];
};
