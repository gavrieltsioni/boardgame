import { Delaunay } from "d3-delaunay";
import { MAP } from "../config";
import { average, type Point } from "./geometry";
import { between } from "./random";

export interface Edge {
  neighbor: number;
  from: number;
  to: number;
}

export interface Cell {
  id: number;
  site: Point;
  edges: Edge[];
}

export type Cells = Map<number, Cell>;

export interface Diagram {
  cells: Cells;
  corners: Point[];
}

const triangulate = (sites: Point[]) =>
  Delaunay.from(sites, (p) => p.x, (p) => p.y);

const relax = (sites: Point[]): Point[] => {
  const voronoi = triangulate(sites).voronoi([
    0, 0, MAP.width, MAP.height,
  ]);
  return sites.map((_, i) =>
    average(
      voronoi
        .cellPolygon(i)
        .slice(1)
        .map(([x, y]) => ({ x, y })),
    ),
  );
};

const scatterSites = (): Point[] => {
  let sites = Array.from({ length: MAP.cells }, () => ({
    x: between(0, MAP.width),
    y: between(0, MAP.height),
  }));
  for (let i = 0; i < MAP.relaxations; i++) sites = relax(sites);
  return sites;
};

const triangleOf = (halfedge: number) => Math.floor(halfedge / 3);

const nextHalfedge = (halfedge: number) =>
  halfedge % 3 === 2 ? halfedge - 2 : halfedge + 1;

const closedEdges = (
  { triangles, halfedges, inedges }: Delaunay<Point>,
  site: number,
): Edge[] => {
  const edges: Edge[] = [];
  const start = inedges[site];
  let incoming = start;
  do {
    const outgoing = nextHalfedge(incoming);
    const twin = halfedges[outgoing];
    if (twin === -1) return [];
    edges.push({
      neighbor: triangles[nextHalfedge(outgoing)],
      from: triangleOf(incoming),
      to: triangleOf(twin),
    });
    incoming = twin;
  } while (incoming !== start);
  return edges;
};

const inBounds = ({ x, y }: Point) =>
  x > 0 && x < MAP.width && y > 0 && y < MAP.height;

export const createDiagram = (): Diagram => {
  const sites = scatterSites();
  const delaunay = triangulate(sites);
  const { circumcenters } = delaunay.voronoi();
  const corners = Array.from(
    { length: circumcenters.length / 2 },
    (_, i) => ({
      x: circumcenters[i * 2],
      y: circumcenters[i * 2 + 1],
    }),
  );
  const cells = sites
    .map((site, id) => ({
      id,
      site,
      edges: closedEdges(delaunay, id),
    }))
    .filter(
      ({ edges }) =>
        edges.length > 0 &&
        edges.every(({ from }) => inBounds(corners[from])),
    );
  return {
    cells: new Map(cells.map((cell) => [cell.id, cell])),
    corners,
  };
};
