import { CASTLE_DISTANCE, CASTLES_PER_TEAM } from "../config";
import type { Entity, TerritoryGraph } from "../ecs/world";
import { distancesFrom } from "./distances";
import { shuffle } from "./random";

const ATTEMPTS = 2000;

export interface Start {
  home: Entity;
  castles: Entity[];
}

const proposeStarts = (
  graph: TerritoryGraph,
  teams: number,
): Start[] => {
  const territories = shuffle([...graph.keys()]);
  const homes = territories.slice(0, teams);
  const reach = homes.map((home) => distancesFrom(graph, [home]));
  const isRemote = (territory: Entity, home: Entity) =>
    homes.every(
      (rival, index) =>
        rival === home ||
        reach[index].get(territory)! > CASTLE_DISTANCE,
    );
  return homes
    .filter((home) => isRemote(home, home))
    .map((home) => ({
      home,
      castles: territories
        .filter(
          (territory) =>
            reach[homes.indexOf(home)].get(territory) ===
              CASTLE_DISTANCE && isRemote(territory, home),
        )
        .slice(0, CASTLES_PER_TEAM),
    }))
    .filter(({ castles }) => castles.length === CASTLES_PER_TEAM);
};

export const findFairStarts = (
  graph: TerritoryGraph,
  teams: number,
) => {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const starts = proposeStarts(graph, teams);
    if (starts.length === teams) return starts;
  }
  return undefined;
};
