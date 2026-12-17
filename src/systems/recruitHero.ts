import { availableHeroes } from "../ecs/heroes";
import type { Hero, World } from "../ecs/world";
import { createOrderToken } from "./createOrderToken";
import { endTurn } from "./endTurn";

export const recruitHero = (world: World, hero: Hero) => {
  if (!availableHeroes(world).includes(hero)) return;
  const { activeTeam, heroes } = world;
  const token = createOrderToken(world, activeTeam, hero.orders);
  heroes.set(token, hero);
  endTurn(world);
  return token;
};
