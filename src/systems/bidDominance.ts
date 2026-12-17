import { victoryPoints } from "../ecs/control";
import { perTeam, TEAMS, type World } from "../ecs/world";
import { shuffle } from "../map/random";

export const changeBid = (world: World, change: number) => {
  const { phase, bids, activeTeam, gold } = world;
  const bid = bids[activeTeam] + change;
  if (phase === "order" && bid >= 0 && bid <= gold[activeTeam])
    bids[activeTeam] = bid;
};

export const resolveBids = (world: World) => {
  const { bids, gold, dominancePot, fallen } = world;
  for (const team of TEAMS) {
    gold[team] -= bids[team];
    dominancePot[team] += bids[team];
  }
  world.dominance = shuffle([...TEAMS]).sort(
    (a, b) =>
      Number(fallen.has(a)) - Number(fallen.has(b)) ||
      dominancePot[b] - dominancePot[a] ||
      victoryPoints(world, b) - victoryPoints(world, a),
  );
};

export const clearBids = (world: World) => {
  world.bids = perTeam(() => 0);
};
