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
  const footman = claim(PIECE_SIZE);
  const knight = claim(PIECE_SIZE);
  const resource = claim(RESOURCE_SIZE);
  const order = claim(PLACED_ORDER_SIZE);
  const extras = [claim(RESOURCE_SIZE), claim(RESOURCE_SIZE)];
  return {
    footman,
    knight,
    order,
    resources: [resource, ...extras],
  };
};
