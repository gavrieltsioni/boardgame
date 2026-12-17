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

export const haveTwoRoutes = (
  graph: TerritoryGraph,
  homes: Entity[],
) =>
  [...graph.keys()].every((blocked) => {
    const [start, ...others] = homes.filter((h) => h !== blocked);
    const reached = distancesFrom(without(graph, blocked), [start]);
    return others.every((home) => reached.has(home));
  });
