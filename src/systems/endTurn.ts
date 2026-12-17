import { availableHeroes } from "../ecs/heroes";
import { resolvableOrders } from "../ecs/queries";
import type { World } from "../ecs/world";
import { resolveBids } from "./bidDominance";
import { extractGold } from "./extractGold";
import { returnOrders } from "./returnOrders";

const finishRound = (world: World) => {
  extractGold(world);
  returnOrders(world);
  world.round++;
  world.phase = "refresh";
};

const startNextPhase = (world: World) => {
  if (world.phase === "order") {
    resolveBids(world);
    world.phase = "march";
  } else if (world.phase === "march") world.phase = "muster";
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

const hasDecision = (world: World) =>
  world.phase === "order" ||
  resolvableOrders(world).length > 0 ||
  availableHeroes(world).length > 0;

export const skipResolvedTurns = (world: World) => {
  while (!hasDecision(world)) passTurn(world);
};

export const endTurn = (world: World) => {
  passTurn(world);
  skipResolvedTurns(world);
};
