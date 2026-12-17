import { availableHeroes } from "../ecs/heroes";
import { resolvableOrders } from "../ecs/actions";
import { isPlanning } from "../ecs/queries";
import type { Phase, World } from "../ecs/world";
import { clearBids, resolveBids } from "./bidDominance";
import { returnOrders } from "./returnOrders";

const finishPlanning = (world: World) => {
  resolveBids(world);
  world.phase = "reveal";
};

const finishRound = (world: World) => {
  returnOrders(world);
  clearBids(world);
  world.routed.clear();
  world.round++;
  world.phase = "refresh";
};

const NEXT_STEP: Partial<Record<Phase, Phase>> = {
  refresh: "order",
  reveal: "action",
  action: "extract",
};

const passToNextTeam = (world: World) => {
  const { dominance, activeTeam } = world;
  const next = dominance[dominance.indexOf(activeTeam) + 1];
  const wasPlanning = isPlanning(world);
  if (next) world.phase = wasPlanning ? "refresh" : "reveal";
  else if (wasPlanning) finishPlanning(world);
  else finishRound(world);
  world.activeTeam = next ?? world.dominance[0];
};

const passTurn = (world: World) => {
  const step = NEXT_STEP[world.phase];
  world.activeOrder = undefined;
  if (step) world.phase = step;
  else passToNextTeam(world);
};

const mustConfirmBids = ({ phase, controllers, activeTeam }: World) =>
  phase === "reveal" && controllers[activeTeam] === "human";

const hasDecision = (world: World) =>
  world.phase === "order" ||
  mustConfirmBids(world) ||
  resolvableOrders(world).length > 0 ||
  availableHeroes(world).length > 0;

export const skipResolvedTurns = (world: World) => {
  while (!hasDecision(world)) passTurn(world);
};

export const endTurn = (world: World) => {
  passTurn(world);
  skipResolvedTurns(world);
};
