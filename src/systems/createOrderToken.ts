import {
  createEntity,
  type Order,
  type Team,
  type World,
} from "../ecs/world";

export const createOrderToken = (
  world: World,
  team: Team,
  orders: Order[],
) => {
  const token = createEntity(world);
  world.orders.set(token, orders);
  world.teams.set(token, team);
  return token;
};
