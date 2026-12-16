import { MAP } from "../config";
import { connectedTo } from "./landmass";
import { findBorders, OCEAN, type Border } from "./outlines";
import { shuffle } from "./random";
import type { Regions } from "./regions";
import type { Cells } from "./voronoi";

const isCoastal = (borders: Border[]) =>
  borders.some(({ beyond }) => beyond === OCEAN);

const isInland = (borders: Border[]) => !isCoastal(borders);

const isConnected = (land: Cells, regions: Regions) => {
  const dry = new Map([...land].filter(([id]) => regions.has(id)));
  const [start] = dry.keys();
  return connectedTo(start, dry).size === dry.size;
};

const floodOne = (
  land: Cells,
  regions: Regions,
  isCandidate: (borders: Border[]) => boolean,
): Regions => {
  const candidates = [...findBorders(land, regions)]
    .filter(([, borders]) => isCandidate(borders))
    .map(([region]) => region);
  for (const flooded of shuffle(candidates)) {
    const remaining = new Map(
      [...regions].filter(([, region]) => region !== flooded),
    );
    if (isConnected(land, remaining)) return remaining;
  }
  return regions;
};

export const floodRegions = (land: Cells, regions: Regions) => {
  let remaining = regions;
  for (let i = 0; i < MAP.bays; i++)
    remaining = floodOne(land, remaining, isCoastal);
  for (let i = 0; i < MAP.lakes; i++)
    remaining = floodOne(land, remaining, isInland);
  return remaining;
};
