import { canCommand, ordersAt } from "../ecs/queries";
import { retreatOptions } from "../ecs/retreats";
import type { Entity, World } from "../ecs/world";
import { skipResolvedTurns } from "./endTurn";

export const destroyUnit = (world: World, unit: Entity) => {
  world.pieces.delete(unit);
  world.teams.delete(unit);
  world.locations.delete(unit);
  world.routed.delete(unit);
};

export const removeOrphanedOrders = (
  world: World,
  territory: Entity,
) => {
  for (const token of ordersAt(world, territory))
    if (!canCommand(world, token, territory))
      world.locations.delete(token);
};

const retreat = (world: World, destination?: Entity) => {
  const units = world.retreats.shift()!;
  const origin = world.locations.get(units[0])!;
  for (const unit of units)
    if (destination === undefined) destroyUnit(world, unit);
    else world.locations.set(unit, destination);
  removeOrphanedOrders(world, origin);
};

export const settleRetreats = (world: World) => {
  while (world.retreats.length > 0) {
    const options = retreatOptions(world);
    if (options.length > 1) return;
    retreat(world, options[0]);
  }
  skipResolvedTurns(world);
};

export const chooseRetreat = (world: World, destination?: Entity) => {
  if (destination === undefined) return;
  if (!retreatOptions(world).includes(destination)) return;
  retreat(world, destination);
  settleRetreats(world);
};
