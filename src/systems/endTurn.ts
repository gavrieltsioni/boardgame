import { resolvableOrders } from "../ecs/queries";
import { TEAMS, type World } from "../ecs/world";
import { resolveBids } from "./bidDominance";
import { extractGold } from "./extractGold";
import { refreshRound } from "./refreshRound";

const turnOrder = ({ phase, dominance }: World) =>
  phase === "order" ? TEAMS : dominance;

const startNextPhase = (world: World) => {
  if (world.phase === "order") {
    resolveBids(world);
    world.phase = "march";
  } else if (world.phase === "march") world.phase = "muster";
  else {
    extractGold(world);
    refreshRound(world);
    world.phase = "order";
  }
  world.activeTeam = turnOrder(world)[0];
};

const passTurn = (world: World) => {
  world.activeOrder = undefined;
  const order = turnOrder(world);
  const next = order[order.indexOf(world.activeTeam) + 1];
  if (next) world.activeTeam = next;
  else startNextPhase(world);
};

export const skipResolvedTurns = (world: World) => {
  while (
    world.phase !== "order" &&
    resolvableOrders(world).length === 0
  )
    passTurn(world);
};

export const endTurn = (world: World) => {
  passTurn(world);
  skipResolvedTurns(world);
};
