import { resolvableMarches } from "../ecs/queries";
import { TEAMS, type World } from "../ecs/world";
import { extractResources } from "./extractResources";

const finishRound = (world: World) => {
  extractResources(world);
  world.phase = "order";
  world.spentOrders.clear();
  for (const token of world.orders.keys())
    world.locations.delete(token);
};

const passTurn = (world: World) => {
  const next = TEAMS[TEAMS.indexOf(world.activeTeam) + 1];
  world.activeTeam = next ?? TEAMS[0];
  if (next) return;
  if (world.phase === "order") world.phase = "action";
  else finishRound(world);
};

export const skipResolvedTurns = (world: World) => {
  while (
    world.phase === "action" &&
    resolvableMarches(world).length === 0
  )
    passTurn(world);
};

export const endTurn = (world: World) => {
  passTurn(world);
  skipResolvedTurns(world);
};
