import { availableHeroes } from "../ecs/heroes";
import { isStanding } from "../ecs/control";
import { resolvableOrders } from "../ecs/actions";
import type { World } from "../ecs/world";
import { clearBids, resolveBids } from "./bidDominance";
import { collectIncome } from "./collectIncome";
import { routFallenTeams } from "./knockOutTeams";
import { returnOrders } from "./returnOrders";

const finishPlanning = (world: World) => {
  resolveBids(world);
  world.phase = "reveal";
};

const startActions = (world: World) => {
  world.phase = "action";
};

const finishRound = (world: World) => {
  returnOrders(world);
  clearBids(world);
  world.routed.clear();
  routFallenTeams(world);
  collectIncome(world);
  world.round++;
  world.phase = "refresh";
};

const STAGES = {
  order: { first: "refresh", finish: finishPlanning },
  reveal: { first: "reveal", finish: startActions },
  action: { first: "action", finish: finishRound },
} as const;

const passToNextTeam = (
  world: World,
  { first, finish }: (typeof STAGES)[keyof typeof STAGES],
) => {
  const { dominance, activeTeam } = world;
  const next = dominance[dominance.indexOf(activeTeam) + 1];
  if (next) world.phase = first;
  else finish(world);
  world.activeTeam = next ?? world.dominance[0];
};

const passTurn = (world: World) => {
  const { phase } = world;
  world.activeOrder = undefined;
  if (phase === "refresh") world.phase = "order";
  else passToNextTeam(world, STAGES[phase]);
};

const mustConfirmBids = ({ phase, controllers, activeTeam }: World) =>
  phase === "reveal" && controllers[activeTeam] === "human";

const hasDecision = (world: World) =>
  isStanding(world, world.activeTeam) &&
  (world.phase === "order" ||
    mustConfirmBids(world) ||
    resolvableOrders(world).length > 0 ||
    availableHeroes(world).length > 0);

export const skipResolvedTurns = (world: World) => {
  while (!hasDecision(world)) passTurn(world);
};

export const endTurn = (world: World) => {
  passTurn(world);
  skipResolvedTurns(world);
};
