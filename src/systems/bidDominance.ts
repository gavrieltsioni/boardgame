import { TEAMS, type World } from "../ecs/world";
import { shuffle } from "../map/random";

export const changeBid = (world: World, change: number) => {
  const { bids, activeTeam, stockpiles } = world;
  if (!bids) return;
  const bid = bids[activeTeam] + change;
  if (bid >= 0 && bid <= stockpiles[activeTeam].gold)
    bids[activeTeam] = bid;
};

export const resolveBids = (world: World) => {
  const { bids, stockpiles } = world;
  if (!bids) return;
  world.dominance = shuffle([...TEAMS]).sort(
    (a, b) => bids[b] - bids[a],
  );
  for (const team of TEAMS) stockpiles[team].gold -= bids[team];
  world.bids = undefined;
};
