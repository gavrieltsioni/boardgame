import {
  HOME_CASTLE_SIZE,
  PIECE_SIZE,
  PLACED_ORDER_SIZE,
  RESOURCE_SIZE,
} from "../config";
import type { TerritorySpots } from "../ecs/world";
import { roomiestPoint, squareAround, type Point } from "./geometry";

export const findHomeSpots = (outline: Point[]): TerritorySpots => {
  const homeCastle = roomiestPoint(outline);
  const taken = squareAround(homeCastle, HOME_CASTLE_SIZE);
  return { homeCastle, ...findSpots(outline, taken) };
};

export const findSpots = (
  outline: Point[],
  ...obstacles: Point[][]
): TerritorySpots => {
  const taken = [...obstacles];
  const claim = (size: number) => {
    const spot = roomiestPoint(outline, ...taken);
    taken.push(squareAround(spot, size));
    return spot;
  };
  return {
    footman: claim(PIECE_SIZE),
    knight: claim(PIECE_SIZE),
    resource: claim(RESOURCE_SIZE),
    order: claim(PLACED_ORDER_SIZE),
  };
};
