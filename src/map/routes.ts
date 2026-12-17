import type { Entity, TerritoryGraph } from "../ecs/world";
import { distancesFrom } from "./distances";

const without = (graph: TerritoryGraph, blocked: Entity) =>
  new Map(
    [...graph]
      .filter(([territory]) => territory !== blocked)
      .map(([territory, neighbors]) => [
        territory,
        neighbors.difference(new Set([blocked])),
      ]),
  );

export const measureRoutes = (graph: TerritoryGraph) => {
  const territories = [...graph.keys()];
  const obstructed = territories.map((blocked) => ({
    blocked,
    rest: without(graph, blocked),
  }));
  const cutOffFrom = (start: Entity) =>
    new Set(
      obstructed
        .filter(({ blocked }) => blocked !== start)
        .flatMap(({ blocked, rest }) => {
          const reached = distancesFrom(rest, [start]);
          return territories.filter(
            (other) => other !== blocked && !reached.has(other),
          );
        }),
    );
  const cutOff = new Map(
    territories.map((start) => [start, cutOffFrom(start)]),
  );
  return (a: Entity, b: Entity) => !cutOff.get(a)!.has(b);
};
