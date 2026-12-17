import { NEUTRAL_GOLD } from "../config";
import type { Entity, TerritoryGraph } from "../ecs/world";
import { distancesFrom } from "./distances";
import { between, shuffle } from "./random";

type Deposits = Map<Entity, number>;

const DEALS = 5000;
const REACH = 2;
const REACH_WEIGHT = 10;

const spread = (amounts: number[]) =>
  Math.max(...amounts) - Math.min(...amounts);

export const dealFairGold = (
  graph: TerritoryGraph,
  homes: Entity[],
): Deposits => {
  const marches = homes.map((home) => distancesFrom(graph, [home]));
  const toNearestHome = distancesFrom(graph, homes);
  const vacant = [...graph.keys()].filter(
    (territory) => !homes.includes(territory),
  );
  const { total, fewestDoubles, mostDoubles } = NEUTRAL_GOLD;

  const deal = (): Deposits => {
    const doubles = Math.floor(
      between(fewestDoubles, mostDoubles + 1),
    );
    const shuffled = shuffle(vacant);
    const rich = shuffled
      .filter((territory) => toNearestHome.get(territory)! > 1)
      .slice(0, doubles);
    const plain = shuffled
      .filter((territory) => !rich.includes(territory))
      .slice(0, total - doubles * 2);
    return new Map([
      ...rich.map((territory) => [territory, 2] as const),
      ...plain.map((territory) => [territory, 1] as const),
    ]);
  };

  const unfairness = (deposits: Deposits) => {
    const spreadWithin = (reach: number) =>
      spread(
        marches.map((distances) =>
          [...deposits]
            .filter(([spot]) => distances.get(spot)! <= reach)
            .reduce((sum, [, amount]) => sum + amount, 0),
        ),
      );
    return spreadWithin(REACH) * REACH_WEIGHT + spreadWithin(1);
  };

  return Array.from({ length: DEALS }, deal)
    .map((deposits) => ({ deposits, rank: unfairness(deposits) }))
    .reduce((best, next) => (next.rank < best.rank ? next : best))
    .deposits;
};
