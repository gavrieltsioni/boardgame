import type { Entity, TerritoryGraph } from "../ecs/world";

export const distancesFrom = (
  graph: TerritoryGraph,
  sources: Entity[],
) => {
  const queue = [...sources];
  const distances = new Map(queue.map((source) => [source, 0]));
  for (const territory of queue)
    for (const neighbor of graph.get(territory)!) {
      if (distances.has(neighbor)) continue;
      distances.set(neighbor, distances.get(territory)! + 1);
      queue.push(neighbor);
    }
  return distances;
};
