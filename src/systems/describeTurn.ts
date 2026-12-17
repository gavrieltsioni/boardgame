import {
  attackerWins,
  pendingBattles,
  totalStrength,
  UNDEFENDED,
  type Battle,
} from "../ecs/battles";
import { marchOrigin, musterSite } from "../ecs/actions";
import {
  activeController,
  grantedOrder,
  hasPlacedOrders,
} from "../ecs/queries";
import { retreatingTeam } from "../ecs/retreats";
import type { World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { formatBonus } from "../graphics/formatBonus";

const attackHint = (world: World) => {
  const { bonus } = grantedOrder(world, world.activeOrder!, "march")!;
  const strength = totalStrength(world, world.grabbed, "attack");
  const attack = `${strength} (${formatBonus(bonus)})`;
  return `Attack ${attack}: click a neighboring territory`;
};

const battleHint = (battle: Battle) => {
  const { attack, defense } = battle;
  const outcome = attackerWins(battle) ? "you win" : "you lose";
  if (defense === UNDEFENDED)
    return "Routed units cannot defend: you win";
  return `${attack} attack vs ${defense} defense: ${outcome}`;
};

const marchHint = (world: World) => {
  if (world.grabbed.size > 0) return attackHint(world);
  const battles = pendingBattles(world);
  return battles.length > 0
    ? battles.map(battleHint).join("  |  ")
    : "Click units to grab them, Shift-click to grab one";
};

const waiting = (hint: string) => ({
  hint,
  primary: "",
  secondary: "",
});

const waitingHints = {
  computer: "The computer is making its move",
  remote: "Online play is not available yet",
};

export const describeTurn = (world: World) => {
  const controller = activeController(world);
  if (controller === undefined)
    return waiting("Refresh the page to play again");
  if (controller !== "human")
    return waiting(waitingHints[controller]);
  if (world.phase === "order")
    return {
      hint: "Drag orders onto your units or home, bid to act first",
      primary: "Done Placing Orders",
      secondary: hasPlacedOrders(world) ? "Recall All Orders" : "",
    };
  if (world.phase === "reveal")
    return waiting("The bids are in");
  if (world.phase === "refresh")
    return waiting(
      "Choose a hero to join you for the rest of the game",
    );
  if (world.phase === "muster")
    return {
      hint: musterSite(world) !== undefined
        ? "Choose a unit, or click elsewhere to cancel"
        : "Click a Muster order to buy a unit",
      primary: "End Turn",
      secondary: "",
    };
  const loser = retreatingTeam(world);
  if (loser)
    return waiting(
      `Choose where the ${capitalize(loser)} units retreat to`,
    );
  if (marchOrigin(world) === undefined)
    return {
      hint: "Click a March order to resolve it",
      primary: "End Turn",
      secondary: "",
    };
  return {
    hint: marchHint(world),
    primary: "Commit",
    secondary: "Cancel",
  };
};
