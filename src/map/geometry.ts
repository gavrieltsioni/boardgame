import polylabel from "polylabel";

export interface Point {
  x: number;
  y: number;
}

export const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const average = (points: Point[]): Point => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

export const smooth = (path: Point[], passes: number): Point[] => {
  if (passes === 0) return path;
  const rounded = path
    .slice(1)
    .flatMap((point, i) => [
      lerp(path[i], point, 0.25),
      lerp(path[i], point, 0.75),
    ])
    .slice(1, -1);
  return smooth([path[0], ...rounded, path.at(-1)!], passes - 1);
};

export const roomiestPoint = (...rings: Point[][]): Point => {
  const [x, y] = polylabel(
    rings.map((ring) => ring.map((p) => [p.x, p.y])),
  );
  return { x, y };
};

export const squareAround = ({ x, y }: Point, size: number) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([dx, dy]) => ({
    x: x + (dx * size) / 2,
    y: y + (dy * size) / 2,
  }));

export const contains = (outline: Point[], { x, y }: Point) =>
  outline.reduce((inside, a, i) => {
    const b = outline.at(i - 1)!;
    const crosses =
      a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
    return crosses ? !inside : inside;
  }, false);
