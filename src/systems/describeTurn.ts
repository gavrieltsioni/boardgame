import {
  attackerWins,
  pendingBattles,
  totalStrength,
  type Battle,
} from "../ecs/battles";
import {
  activeController,
  grantedOrder,
  hasPlacedOrders,
  marchOrigin,
  musterSite,
} from "../ecs/queries";
import type { World } from "../ecs/world";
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
  return `${attack} attack vs ${defense} defense: ${outcome}`;
};

const marchHint = (world: World) => {
  if (world.grabbed.size > 0) return attackHint(world);
  const battles = pendingBattles(world);
  return battles.length > 0
    ? battles.map(battleHint).join("  |  ")
    : "Click units to grab them, Shift-click to grab one";
};

const waitingHints = {
  computer: "The computer is making its move",
  remote: "Online play is not available yet",
};

export const describeTurn = (world: World) => {
  const controller = activeController(world);
  if (controller === undefined)
    return {
      hint: "Refresh the page to play again",
      primary: "",
      secondary: "",
    };
  if (controller !== "human")
    return {
      hint: waitingHints[controller],
      primary: "",
      secondary: "",
    };
  if (world.phase === "order")
    return {
      hint: "Drag orders onto your units or home, bid to act first",
      primary: "Done Placing Orders",
      secondary: hasPlacedOrders(world) ? "Recall All Orders" : "",
    };
  if (world.phase === "reveal")
    return {
      hint: "The bids are in",
      primary: "",
      secondary: "",
    };
  if (world.phase === "refresh")
    return {
      hint: "Choose a hero to join you for the rest of the game",
      primary: "",
      secondary: "",
    };
  if (world.phase === "muster")
    return {
      hint: musterSite(world) !== undefined
        ? "Choose a unit, or click elsewhere to cancel"
        : "Click a Muster order to buy a unit",
      primary: "End Turn",
      secondary: "",
    };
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
