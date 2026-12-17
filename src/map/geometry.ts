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

const distanceToSegment = (point: Point, a: Point, b: Point) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const along = (point.x - a.x) * dx + (point.y - a.y) * dy;
  const t = along / (dx * dx + dy * dy || 1);
  return distance(point, lerp(a, b, Math.min(Math.max(t, 0), 1)));
};

export const distanceToEdge = (outline: Point[], point: Point) =>
  Math.min(
    ...outline.map((a, i) =>
      distanceToSegment(point, a, outline.at(i - 1)!),
    ),
  );

export const gridOver = (outline: Point[], step: number) => {
  const xs = outline.map(({ x }) => x);
  const ys = outline.map(({ y }) => y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const columns = Math.ceil((Math.max(...xs) - left) / step);
  const rows = Math.ceil((Math.max(...ys) - top) / step);
  return Array.from({ length: columns * rows }, (_, index) => ({
    x: left + (index % columns) * step,
    y: top + Math.floor(index / columns) * step,
  }));
};

export const contains = (outline: Point[], { x, y }: Point) =>
  outline.reduce((inside, a, i) => {
    const b = outline.at(i - 1)!;
    const crosses =
      a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
    return crosses ? !inside : inside;
  }, false);
