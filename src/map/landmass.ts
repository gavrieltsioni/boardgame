import { MAP } from "../config";
import type { Point } from "./geometry";
import { between } from "./random";
import type { Cells } from "./voronoi";

const createCoastline = () => {
  const waves = [
    { frequency: 2, height: 0.12 },
    { frequency: 3, height: 0.1 },
    { frequency: 5, height: 0.08 },
    { frequency: 11, height: 0.05 },
  ].map((wave) => ({ ...wave, phase: between(0, Math.PI * 2) }));
  return (angle: number) =>
    waves.reduce(
      (radius, { frequency, height, phase }) =>
        radius + height * Math.sin(frequency * angle + phase),
      MAP.landReach,
    );
};

const createLandTest = () => {
  const coastline = createCoastline();
  return ({ x, y }: Point) => {
    const dx = (2 * x) / MAP.width - 1;
    const dy = (2 * y) / MAP.height - 1;
    const power = MAP.landSquareness;
    const distance =
      (Math.abs(dx) ** power + Math.abs(dy) ** power) ** (1 / power);
    return distance < coastline(Math.atan2(dy, dx));
  };
};

export const connectedTo = (start: number, cells: Cells) => {
  const reached = new Set([start]);
  for (const id of reached)
    for (const { neighbor } of cells.get(id)!.edges)
      if (cells.has(neighbor)) reached.add(neighbor);
  return reached;
};

const largestIsland = (cells: Cells): Cells => {
  let largest = new Set<number>();
  const visited = new Set<number>();
  for (const id of cells.keys()) {
    if (visited.has(id)) continue;
    const island = connectedTo(id, cells);
    island.forEach((member) => visited.add(member));
    if (island.size > largest.size) largest = island;
  }
  return new Map([...cells].filter(([id]) => largest.has(id)));
};

export const carveLandmass = (cells: Cells): Cells => {
  const isLand = createLandTest();
  return largestIsland(
    new Map([...cells].filter(([, { site }]) => isLand(site))),
  );
};
