import { attackerWins, pendingBattles } from "../ecs/battles";
import type { Entity, World } from "../ecs/world";

const destroyUnit = (world: World, unit: Entity) => {
  world.pieces.delete(unit);
  world.teams.delete(unit);
  world.locations.delete(unit);
};

export const resolveBattles = (world: World) => {
  for (const battle of pendingBattles(world)) {
    const { territory, attackers, defenders } = battle;
    const won = attackerWins(battle);
    for (const unit of won ? defenders : attackers)
      destroyUnit(world, unit);
    world.announcements.push({
      territory,
      text: won ? "Victory!" : "Defeat!",
    });
  }
};
