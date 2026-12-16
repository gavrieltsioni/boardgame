import type { World } from "../ecs/world";

const rankDominance = ({ dominance, stockpiles }: World) =>
  dominance.sort(
    (a, b) => stockpiles[b].influence - stockpiles[a].influence,
  );

const returnOrders = ({ orders, locations, spentOrders }: World) => {
  spentOrders.clear();
  for (const token of orders.keys()) locations.delete(token);
};

export const refreshRound = (world: World) => {
  rankDominance(world);
  returnOrders(world);
};
