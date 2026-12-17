import { siegeTargets } from "../ecs/actions";
import { siegeableOrder } from "../ecs/sieges";
import type { Entity, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { skipResolvedTurns } from "./endTurn";
import { spendOrder } from "./spendOrder";

export const besiegeOrder = (world: World, token: Entity) => {
  if (!siegeTargets(world).includes(token)) return;
  const order = siegeableOrder(world, token)!;
  const team = world.teams.get(token)!;
  world.spentOrders.add(order);
  if (!world.heroes.has(token)) world.locations.delete(token);
  world.announcements.push({
    text: `${capitalize(team)} ${capitalize(order.kind)} Destroyed`,
    team,
  });
  spendOrder(world, "siege");
  skipResolvedTurns(world);
};
