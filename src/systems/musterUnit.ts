import { ROUTED_COLORS } from "../config";
import { canAfford, musterSite, recruitCost } from "../ecs/actions";
import type { PieceKind, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { createUnit } from "./createUnit";
import { skipResolvedTurns } from "./endTurn";
import { spendOrder } from "./spendOrder";

export const musterUnit = (world: World, kind: PieceKind) => {
  const { activeTeam, gold, activeOrder } = world;
  const territory = musterSite(world);
  if (territory === undefined || activeOrder === undefined) return;
  if (!canAfford(world, activeOrder, kind)) return;
  gold[activeTeam] -= recruitCost(world, activeOrder, kind);
  const unit = createUnit(world, activeTeam, kind, territory);
  world.routed.add(unit);
  const text = `+1 ${capitalize(kind)}`;
  world.announcements.push({
    text,
    team: activeTeam,
    icon: kind,
    tint: ROUTED_COLORS[activeTeam],
    arrival: unit,
  });
  spendOrder(world, "muster");
  skipResolvedTurns(world);
};
