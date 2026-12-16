import {
  PIECE_SIZE,
  PLACED_ORDER_SIZE,
  RESOURCE_SIZE,
} from "../config";
import type { TerritorySpots } from "../ecs/world";
import { roomiestPoint, squareAround, type Point } from "./geometry";

export const findSpots = (outline: Point[]): TerritorySpots => {
  const taken: Point[][] = [];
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
