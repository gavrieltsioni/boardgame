import { income, isStanding } from "../ecs/control";
import { TEAMS, type World } from "../ecs/world";

export const collectIncome = (world: World) => {
  for (const team of TEAMS) {
    if (!isStanding(world, team)) continue;
    const amount = income(world, team);
    world.gold[team] += amount;
    if (world.controllers[team] === "human")
      world.announcements.push({
        text: `Income: +${amount} Gold`,
        team,
        icon: "gold",
      });
  }
};
