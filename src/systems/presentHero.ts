import type { Entity, World } from "../ecs/world";

export const presentHero = (world: World, token: Entity) => {
  const { name, portrait } = world.heroes.get(token)!;
  world.announcements.push({
    text: name,
    icon: portrait,
    team: world.teams.get(token)!,
    arrival: token,
  });
};
