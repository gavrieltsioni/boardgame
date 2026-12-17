import {
  CASTLE_DISTANCE,
  CASTLES_PER_TEAM,
  MAP,
  MIN_HOME_DISTANCE,
} from "../config";
import type { Entity, World } from "../ecs/world";
import { distancesFrom } from "./distances";
import { average, distance } from "./geometry";
import { shuffle } from "./random";
import { measureRoutes } from "./routes";

export interface Start {
  home: Entity;
  castles: Entity[];
}

const measureMarches = ({ territories }: World) => {
  const reach = new Map(
    [...territories.keys()].map((territory) => [
      territory,
      distancesFrom(territories, [territory]),
    ]),
  );
  return (a: Entity, b: Entity) => reach.get(a)!.get(b)!;
};

const measureSeparation = (
  { outlines }: World,
  marches: (a: Entity, b: Entity) => number,
) => {
  const size = MAP.width + MAP.height;
  const centers = new Map(
    [...outlines].map(([territory, outline]) => [
      territory,
      average(outline),
    ]),
  );
  return (a: Entity, b: Entity) =>
    marches(a, b) +
    distance(centers.get(a)!, centers.get(b)!) / size;
};

export const findFairStarts = (world: World, teams: number) => {
  const marches = measureMarches(world);
  const separation = measureSeparation(world, marches);
  const haveTwoRoutes = measureRoutes(world.territories);
  const territories = shuffle([...world.territories.keys()]);
  let widestGap = MIN_HOME_DISTANCE;
  let best: Start[] | undefined;

  const claimCastles = (home: Entity, homes: Entity[]) =>
    territories
      .filter((territory) =>
        homes.every((other) =>
          other === home
            ? marches(territory, home) === CASTLE_DISTANCE
            : marches(territory, other) > CASTLE_DISTANCE,
        ),
      )
      .slice(0, CASTLES_PER_TEAM);

  const settle = (homes: Entity[], gap: number) => {
    const starts = homes.map((home) => ({
      home,
      castles: claimCastles(home, homes),
    }));
    if (starts.some((s) => s.castles.length < CASTLES_PER_TEAM))
      return;
    widestGap = gap;
    best = starts;
  };

  const extend = (
    homes: Entity[],
    candidates: Entity[],
    gap: number,
  ) => {
    if (gap <= widestGap) return;
    if (homes.length === teams) return settle(homes, gap);
    candidates.forEach((home, index) =>
      extend(
        [...homes, home],
        candidates
          .slice(index + 1)
          .filter(
            (other) =>
              separation(home, other) > widestGap &&
              haveTwoRoutes(home, other),
          ),
        Math.min(gap, ...homes.map((h) => separation(h, home))),
      ),
    );
  };

  extend([], shuffle([...world.coast]), Infinity);
  return best && shuffle(best);
};
