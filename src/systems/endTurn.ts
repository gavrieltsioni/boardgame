import { availableHeroes } from "../ecs/heroes";
import { resolvableOrders } from "../ecs/actions";
import type { World } from "../ecs/world";
import { clearBids, resolveBids } from "./bidDominance";
import { extractGold } from "./extractGold";
import { returnOrders } from "./returnOrders";

const finishRound = (world: World) => {
  extractGold(world);
  returnOrders(world);
  clearBids(world);
  world.routed.clear();
  world.round++;
  world.phase = "refresh";
};

const startNextPhase = (world: World) => {
  if (world.phase === "order") {
    resolveBids(world);
    world.phase = "reveal";
  } else if (world.phase === "reveal") world.phase = "march";
  else if (world.phase === "march") world.phase = "muster";
  else finishRound(world);
  world.activeTeam = world.dominance[0];
};

const passToNextTeam = (world: World) => {
  const { dominance, activeTeam, phase } = world;
  const next = dominance[dominance.indexOf(activeTeam) + 1];
  if (!next) return startNextPhase(world);
  world.activeTeam = next;
  if (phase === "order") world.phase = "refresh";
};

const passTurn = (world: World) => {
  world.activeOrder = undefined;
  if (world.phase === "refresh") world.phase = "order";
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
