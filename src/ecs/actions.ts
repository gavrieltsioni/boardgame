import { PIECE_COST } from "../config";
import {
  activeOrders,
  grantedOrder,
  isSecured,
  orderableTerritories,
  readyAlliesAt,
} from "./queries";
import { retreatOptions } from "./retreats";
import {
  PIECE_KINDS,
  type Entity,
  type PieceKind,
  type World,
} from "./world";

export const canAfford = (world: World, kind: PieceKind) =>
  world.gold[world.activeTeam] >= PIECE_COST[kind];

const isResolvable = (world: World, token: Entity) => {
  const { phase, locations, spentOrders, retreats } = world;
  const territory = locations.get(token);
  return (
    retreats.length === 0 &&
    (phase === "march" || phase === "muster") &&
    territory !== undefined &&
    !spentOrders.has(token) &&
    grantedOrder(world, token, phase) !== undefined &&
    (phase === "march"
      ? readyAlliesAt(world, territory).length > 0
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
  if (world.retreats.length > 0) return retreatOptions(world);
  const origin = marchOrigin(world);
  if (origin !== undefined)
    return world.grabbed.size > 0
      ? [...world.territories.get(origin)!]
      : [];
  return world.phase === "order" && world.activeOrder !== undefined
    ? orderableTerritories(world, world.activeOrder)
    : [];
};
