import { PIECE_COST } from "../config";
import { canAfford, musterSite } from "../ecs/actions";
import type { PieceKind, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { createUnit } from "./createUnit";
import { skipResolvedTurns } from "./endTurn";

export const musterUnit = (world: World, kind: PieceKind) => {
  const { activeTeam, gold, activeOrder } = world;
  const territory = musterSite(world);
  if (territory === undefined || !canAfford(world, kind)) return;
  gold[activeTeam] -= PIECE_COST[kind];
  const unit = createUnit(world, activeTeam, kind, territory);
  world.routed.add(unit);
  const text = `+1 ${capitalize(kind)}`;
  world.announcements.push({ territory, text });
  world.spentOrders.add(activeOrder!);
  world.activeOrder = undefined;
  skipResolvedTurns(world);
};
