import { PIECE_COST } from "../config";
import { canAfford, musterSite } from "../ecs/queries";
import type { PieceKind, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { createUnit } from "./createUnit";
import { skipResolvedTurns } from "./endTurn";

export const musterUnit = (world: World, kind: PieceKind) => {
  const { activeTeam, stockpiles, activeOrder } = world;
  const territory = musterSite(world);
  if (territory === undefined || !canAfford(world, kind)) return;
  stockpiles[activeTeam].gold -= PIECE_COST[kind];
  createUnit(world, activeTeam, kind, territory);
  const text = `+1 ${capitalize(kind)}`;
  world.announcements.push({ territory, text });
  world.spentOrders.add(activeOrder!);
  world.activeOrder = undefined;
  skipResolvedTurns(world);
};
