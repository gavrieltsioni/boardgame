import { capitalize } from "../graphics/capitalize";
import { attackerWins, pendingBattles } from "../ecs/battles";
import { hasAlliesAt, ordersAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";

const destroyUnit = (world: World, unit: Entity) => {
  world.pieces.delete(unit);
  world.teams.delete(unit);
  world.locations.delete(unit);
};

const removeOrphanedOrders = (world: World, territory: Entity) => {
  for (const token of ordersAt(world, territory))
    if (!hasAlliesAt(world, token, territory))
      world.locations.delete(token);
};

export const resolveBattles = (world: World) => {
  for (const battle of pendingBattles(world)) {
    const { territory, attackers, defenders } = battle;
    const won = attackerWins(battle);
    const [survivor] = won ? attackers : defenders;
    const winner = capitalize(world.teams.get(survivor)!);
    for (const unit of won ? defenders : attackers)
      destroyUnit(world, unit);
    removeOrphanedOrders(world, territory);
    world.announcements.push({ territory, text: `${winner} Wins!` });
  }
};
