import { victoryPoints } from "../ecs/queries";
import { perTeam, TEAMS, type World } from "../ecs/world";
import { shuffle } from "../map/random";

export const changeBid = (world: World, change: number) => {
  const { phase, bids, activeTeam, gold } = world;
  const bid = bids[activeTeam] + change;
  if (phase === "order" && bid >= 0 && bid <= gold[activeTeam])
    bids[activeTeam] = bid;
};

export const resolveBids = (world: World) => {
  const { bids, gold } = world;
  world.dominance = shuffle([...TEAMS]).sort(
    (a, b) =>
      bids[b] - bids[a] ||
      victoryPoints(world, b) - victoryPoints(world, a),
  );
  for (const team of TEAMS) gold[team] -= bids[team];
};

export const clearBids = (world: World) => {
  world.bids = perTeam(() => 0);
};
