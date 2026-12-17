import { CASTLE_DISTANCE, CASTLES_PER_TEAM, MAP } from "../config";
import type { Entity, World } from "../ecs/world";
import { distancesFrom } from "./distances";
import { distance } from "./geometry";
import { shuffle } from "./random";

export interface Start {
  home: Entity;
  castles: Entity[];
}

const groupsOf = <T>(items: T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : items.flatMap((item, index) =>
        groupsOf(items.slice(index + 1), size - 1).map((rest) => [
          item,
          ...rest,
        ]),
      );

const measureMarches = ({ territories }: World) => {
  const reach = new Map(
    [...territories.keys()].map((territory) => [
      territory,
      distancesFrom(territories, [territory]),
    ]),
  );
  return (a: Entity, b: Entity) => reach.get(a)!.get(b)!;
};

const rankHomes = (
  { coast, spots }: World,
  marches: (a: Entity, b: Entity) => number,
  teams: number,
) => {
  const separation = ([a, b]: Entity[]) =>
    marches(a, b) +
    distance(spots.get(a)!.footman, spots.get(b)!.footman) /
      (MAP.width + MAP.height);
  return groupsOf([...coast], teams)
    .map((homes) => ({
      homes,
      gap: Math.min(...groupsOf(homes, 2).map(separation)),
    }))
    .sort((a, b) => b.gap - a.gap)
    .map(({ homes }) => homes);
};

export const findFairStarts = (world: World, teams: number) => {
  const marches = measureMarches(world);
  const territories = shuffle([...world.territories.keys()]);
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

  for (const homes of rankHomes(world, marches, teams)) {
    const starts: Start[] = homes.map((home) => ({
      home,
      castles: claimCastles(home, homes),
    }));
    if (starts.every((s) => s.castles.length === CASTLES_PER_TEAM))
      return shuffle(starts);
  }
  return undefined;
};
