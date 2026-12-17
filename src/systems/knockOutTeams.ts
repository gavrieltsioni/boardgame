import { conqueredTeams } from "../ecs/control";
import type { Team, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";

const knockOut = (world: World, team: Team) => {
  world.fallen.add(team);
  for (const token of world.orders.keys())
    if (world.teams.get(token) === team)
      world.locations.delete(token);
  world.announcements.push({
    text: `${capitalize(team)} Is Knocked Out!`,
    team,
  });
};

export const routFallenTeams = (world: World) => {
  for (const unit of world.pieces.keys())
    if (world.fallen.has(world.teams.get(unit)!))
      world.routed.add(unit);
};

export const knockOutTeams = (world: World) => {
  for (const team of conqueredTeams(world)) knockOut(world, team);
  routFallenTeams(world);
};
