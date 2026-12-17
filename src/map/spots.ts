import {
  HOME_CASTLE_SIZE,
  PIECE_SIZE,
  PLACED_ORDER_SIZE,
  RESOURCE_SIZE,
} from "../config";
import type { TerritorySpots } from "../ecs/world";
import {
  contains,
  distance,
  distanceToEdge,
  gridOver,
  type Point,
} from "./geometry";

const PRECISION = 5;
const MARGIN = 16;
const EDGE_PENALTY = 40;
const OVERLAP_PENALTY = 4;

const shortfall = (needed: number, actual: number) =>
  Math.max(0, needed - actual);

const createClaim = (outline: Point[]) => {
  const candidates = gridOver(outline, PRECISION)
    .filter((point) => contains(outline, point))
    .map((point) => ({
      point,
      edge: distanceToEdge(outline, point),
    }));
  const taken: { point: Point; radius: number }[] = [];

  return (size: number) => {
    const radius = size / 2;
    const rate = ({ point, edge }: (typeof candidates)[number]) => {
      const gap = Math.min(
        ...taken.map((t) => distance(t.point, point) - t.radius),
      );
      return (
        Math.min(edge, gap) -
        shortfall(MARGIN, edge) * EDGE_PENALTY -
        shortfall(radius, gap) * OVERLAP_PENALTY
      );
    };
    const { point } = candidates
      .map((spot) => ({ ...spot, rating: rate(spot) }))
      .reduce((best, spot) =>
        spot.rating > best.rating ? spot : best,
      );
    taken.push({ point, radius });
    return point;
  };
};

export const findSpots = (
  outline: Point[],
  isHome: boolean,
): TerritorySpots => {
  const claim = createClaim(outline);
  const homeCastle = isHome ? claim(HOME_CASTLE_SIZE) : undefined;
  const footman = claim(PIECE_SIZE);
  const knight = claim(PIECE_SIZE);
  const resource = claim(RESOURCE_SIZE);
  const order = claim(PLACED_ORDER_SIZE);
  const extras = [claim(RESOURCE_SIZE), claim(RESOURCE_SIZE)];
  return {
    ...(homeCastle && { homeCastle }),
    footman,
    knight,
    order,
    resources: [resource, ...extras],
  };
};
