import type { World } from "../ecs/world";

export const recallOrders = ({ orders, locations }: World) => {
  for (const order of orders.keys()) locations.delete(order);
};
