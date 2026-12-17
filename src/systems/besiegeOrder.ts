import { siegeTargets } from "../ecs/actions";
import { grantedOrder } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { skipResolvedTurns } from "./endTurn";
import { spendOrder } from "./spendOrder";

export const besiegeOrder = (world: World, token: Entity) => {
  if (!siegeTargets(world).includes(token)) return;
  const team = world.teams.get(token)!;
  world.spentOrders.add(grantedOrder(world, token, "muster")!);
  if (!world.heroes.has(token)) world.locations.delete(token);
  world.announcements.push({
    text: `${capitalize(team)} Muster Destroyed`,
    team,
  });
  spendOrder(world, "siege");
  skipResolvedTurns(world);
};
