import { TERRITORY_PALETTE } from "../config";
import type { World } from "../ecs/world";
import { pick } from "../map/random";

export const colorTerritories = ({ territories, colors }: World) => {
  const mostConnectedFirst = [...territories].sort(
    ([, a], [, b]) => b.size - a.size,
  );
  for (const [entity, neighbors] of mostConnectedFirst) {
    const taken = new Set([...neighbors].map((n) => colors.get(n)));
    const free = TERRITORY_PALETTE.filter((c) => !taken.has(c));
    colors.set(entity, pick(free.length ? free : TERRITORY_PALETTE));
  }
};
