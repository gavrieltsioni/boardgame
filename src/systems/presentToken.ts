import type { Entity, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";

export const presentToken = (
  world: World,
  token: Entity,
  isBrief = false,
) => {
  const hero = world.heroes.get(token);
  const [{ kind }] = world.orders.get(token)!;
  world.announcements.push({
    text: hero?.name ?? capitalize(kind),
    team: world.teams.get(token)!,
    icon: hero?.portrait ?? kind,
    arrival: token,
    isBrief,
  });
};
