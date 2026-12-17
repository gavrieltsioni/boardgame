import type { Entity, OrderKind, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";

export const openOrder = (
  world: World,
  token: Entity,
  kind: OrderKind,
) => {
  world.activeOrder = token;
  world.announcements.push({
    text: capitalize(kind),
    team: world.activeTeam,
  });
};
