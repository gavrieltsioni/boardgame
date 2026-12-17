import { attackerWins, pendingBattles } from "../ecs/battles";
import type { Entity, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { destroyUnit, removeOrphanedOrders } from "./retreatUnits";

const defeat = (world: World, units: Entity[]) => {
  const fresh = units.filter((unit) => !world.routed.has(unit));
  for (const unit of units)
    if (world.routed.has(unit)) destroyUnit(world, unit);
  for (const unit of fresh) world.routed.add(unit);
  if (fresh.length > 0) world.retreats.push(fresh);
};

export const resolveBattles = (world: World) => {
  for (const battle of pendingBattles(world)) {
    const { territory, attackers, defenders } = battle;
    const [winners, losers] = attackerWins(battle)
      ? [attackers, defenders]
      : [defenders, attackers];
    const winner = capitalize(world.teams.get(winners[0])!);
    defeat(world, losers);
    removeOrphanedOrders(world, territory);
    world.announcements.push({
      at: territory,
      text: `${winner} Wins!`,
    });
  }
};
