import { MAP } from "../config";
import { smooth, type Point } from "./geometry";
import type { Regions } from "./regions";
import type { Cells, Edge } from "./voronoi";

export const OCEAN = -1;

export interface Border extends Edge {
  region: number;
  beyond: number;
}

export const findBorders = (land: Cells, regions: Regions) => {
  const borders = [...regions].flatMap(([id, region]) =>
    land.get(id)!.edges.map((edge) => ({
      ...edge,
      region,
      beyond: regions.get(edge.neighbor) ?? OCEAN,
    })),
  );
  return Map.groupBy(
    borders.filter(({ region, beyond }) => region !== beyond),
    ({ region }) => region,
  );
};

export const traceLoop = (borders: Border[]): Border[] => {
  const byStart = new Map(borders.map((b) => [b.from, b]));
  const loop = [borders[0]];
  while (loop.at(-1)!.to !== borders[0].from)
    loop.push(byStart.get(loop.at(-1)!.to)!);
  return loop;
};

export const findCoast = (
  borders: Map<number, Border[]>,
  corners: Point[],
) => {
  const shores = [...borders.values()]
    .flat()
    .filter(({ beyond }) => beyond === OCEAN)
    .sort((a, b) => corners[a.from].x - corners[b.from].x);
  return new Set(traceLoop(shores).map(({ region }) => region));
};

const splitAtJunctions = (loop: Border[]): Border[][] => {
  const start = loop.findIndex(
    ({ beyond }, i) => beyond !== loop.at(i - 1)!.beyond,
  );
  const stretches: Border[][] = [];
  for (const border of [
    ...loop.slice(start),
    ...loop.slice(0, start),
  ]) {
    const current = stretches.at(-1);
    if (current?.[0].beyond === border.beyond) current.push(border);
    else stretches.push([border]);
  }
  return stretches;
};

export const smoothOutline = (
  loop: Border[],
  corners: Point[],
): Point[] =>
  splitAtJunctions(loop).flatMap((stretch) => {
    const path = [stretch[0].from, ...stretch.map(({ to }) => to)];
    return smooth(
      path.map((corner) => corners[corner]),
      MAP.borderSmoothing,
    ).slice(1);
  });
