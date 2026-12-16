import { MAP } from "../config";
import {
  distance,
  lerp,
  midpoint,
  type Point,
} from "./geometry";
import { between } from "./random";
import type { Cell, Diagram, Edge } from "./voronoi";

const roughen = (
  start: Point,
  end: Point,
  left: Point,
  right: Point,
  detail: number,
): Point[] => {
  if (detail === 0) return [start];
  const bend = lerp(left, right, between(0.2, 0.8));
  const roughenHalf = (a: Point, b: Point, corner: Point) =>
    roughen(
      a,
      b,
      midpoint(corner, left),
      midpoint(corner, right),
      detail - 1,
    );
  return [
    ...roughenHalf(start, bend, start),
    ...roughenHalf(bend, end, end),
  ];
};

export const createBorderTracer = ({ corners }: Diagram) => {
  const borders = new Map<string, Point[]>();

  const trace = (site: Point, { from, to }: Edge) => {
    const start = corners[from];
    const end = corners[to];
    const center = midpoint(start, end);
    const reach = distance(start, end) / distance(center, site);
    const inward = lerp(center, site, Math.min(reach * 0.3, 0.5));
    const outward = lerp(center, inward, -1);
    return [
      ...roughen(start, end, inward, outward, MAP.borderDetail),
      end,
    ];
  };

  const borderOf = (site: Point, edge: Edge) => {
    const shared = borders.get(`${edge.to}:${edge.from}`);
    if (shared) return shared.toReversed();
    const border = trace(site, edge);
    borders.set(`${edge.from}:${edge.to}`, border);
    return border;
  };

  return ({ site, edges }: Cell) =>
    edges.flatMap((edge) => borderOf(site, edge).slice(1));
};
