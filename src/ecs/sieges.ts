import { ordersAt, unspentOrder } from "./queries";
import type { Entity, World } from "./world";

export const siegeableOrder = (world: World, token: Entity) =>
  unspentOrder(world, token, "muster") ??
  unspentOrder(world, token, "extract");

export const siegeableFrom = (world: World, territory: Entity) =>
  [...world.territories.get(territory)!]
    .flatMap((neighbor) => ordersAt(world, neighbor))
    .filter(
      (token) =>
        world.teams.get(token) !== world.activeTeam &&
        siegeableOrder(world, token) !== undefined,
    );
