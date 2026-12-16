import { MAP } from "../config";
import { distance } from "./geometry";
import { pick } from "./random";
import type { Cell, Cells } from "./voronoi";

export type Regions = Map<number, number>;

interface Territory {
  region: number;
  size: number;
  frontier: number[];
}

const SEED_CANDIDATES = 10;

const isolation = ({ site }: Cell, seeds: Cell[]) =>
  Math.min(...seeds.map((seed) => distance(site, seed.site)));

const spreadSeeds = (cells: Cell[]): Cell[] => {
  const seeds = [pick(cells)];
  while (seeds.length < MAP.territories) {
    const candidates = Array.from({ length: SEED_CANDIDATES }, () =>
      pick(cells),
    );
    seeds.push(
      candidates.reduce((best, cell) =>
        isolation(cell, seeds) > isolation(best, seeds) ? cell : best,
      ),
    );
  }
  return seeds;
};

export const growRegions = (cells: Cells): Regions => {
  const regions: Regions = new Map();
  const claim = (territory: Territory, id: number) => {
    regions.set(id, territory.region);
    territory.size++;
    for (const { neighbor } of cells.get(id)!.edges)
      if (cells.has(neighbor)) territory.frontier.push(neighbor);
  };
  const stillGrowing = (territories: Territory[]) =>
    territories
      .map((territory) => ({
        ...territory,
        frontier: territory.frontier.filter((n) => !regions.has(n)),
      }))
      .filter(({ frontier }) => frontier.length > 0);

  const seeded = spreadSeeds([...cells.values()]).map(
    ({ id }, region) => {
      const territory = { region, size: 0, frontier: [] };
      claim(territory, id);
      return territory;
    },
  );
  let growing = stillGrowing(seeded);
  while (growing.length > 0) {
    const smallest = growing.reduce((a, b) =>
      b.size < a.size ? b : a,
    );
    claim(smallest, pick(smallest.frontier));
    growing = stillGrowing(growing);
  }
  return regions;
};
