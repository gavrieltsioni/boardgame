import { isSecret, viewingTeam } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";

export const presentToken = (
  world: World,
  token: Entity,
  isBrief = false,
) => {
  const hero = world.heroes.get(token);
  const [{ kind }] = world.orders.get(token)!;
  const isPlaced = world.locations.has(token);
  const isHidden =
    isPlaced && isSecret(world, token, viewingTeam(world));
  const back = hero
    ? { text: "Hero", icon: "hero-back" }
    : { text: "Order", icon: "order-back" };
  const front = {
    text: hero?.name ?? capitalize(kind),
    icon: hero?.portrait ?? kind,
  };
  world.announcements.push({
    ...(isHidden ? back : front),
    team: world.teams.get(token)!,
    arrival: token,
    isBrief,
  });
};
