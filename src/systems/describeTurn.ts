import {
  attackerWins,
  pendingBattles,
  totalStrength,
  type Battle,
} from "../ecs/battles";
import {
  marchOrigin,
  musterSite,
  siegeTargets,
} from "../ecs/actions";
import {
  activeController,
  grantedOrder,
  hasPlacedOrders,
} from "../ecs/queries";
import { condemnedUnits, retreatingTeam } from "../ecs/retreats";
import { TEAMS, type Phase, type World } from "../ecs/world";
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
  return `${attack} attack vs ${defense} defense: ${outcome}`;
};

const marchHint = (world: World) => {
  if (world.grabbed.size > 0) return attackHint(world);
  if (siegeTargets(world).length > 0)
    return "Grab units to march, or click a glowing order to destroy";
  const battles = pendingBattles(world);
  return battles.length > 0
    ? battles.map(battleHint).join("  |  ")
    : "Click units to grab them, Shift-click to grab one";
};

const orderHint = (world: World) => {
  if (musterSite(world) !== undefined)
    return "Choose a unit, or click elsewhere to cancel";
  return siegeTargets(world).length > 0
    ? "Click a glowing order to destroy it"
    : "Click a glowing order to resolve it";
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

const isOnlyHuman = ({ controllers, activeTeam }: World) =>
  TEAMS.every(
    (team) =>
      (controllers[team] === "human") === (team === activeTeam),
  );

const playerName = ({ activeTeam }: World) =>
  `${capitalize(activeTeam)} Player`;

export const turnTitle = (world: World) =>
  isOnlyHuman(world) ? "Your Turn" : `${playerName(world)}'s Turn`;

const ANNOUNCEMENTS: Partial<
  Record<Phase, { own?: string; activity: string }>
> = {
  refresh: { activity: "is recruiting a hero" },
  order: {
    own: "Place Your Orders",
    activity: "is placing orders",
  },
  action: { own: "Your Turn", activity: "is taking his actions" },
};

const isSecretTurn = (world: World) =>
  world.phase === "order" && activeController(world) === "computer";

export const turnAnnouncement = (world: World) => {
  if (isSecretTurn(world)) return undefined;
  const announcement = ANNOUNCEMENTS[world.phase];
  return isOnlyHuman(world)
    ? announcement?.own
    : announcement && `${playerName(world)} ${announcement.activity}`;
};

export const describeTurn = (world: World) => {
  const controller = activeController(world);
  if (controller === undefined)
    return waiting("Refresh the page to play again");
  if (world.phase === "extract")
    return waiting("Extract orders are collecting gold");
  if (controller !== "human")
    return waiting(waitingHints[controller]);
  if (world.phase === "order")
    return {
      hint: "Drag orders onto your units or home, pay to act first",
      primary: "Done Placing Orders",
      secondary: hasPlacedOrders(world) ? "Recall All Orders" : "",
    };
  if (world.phase === "reveal")
    return waiting("The bids are in");
  if (world.phase === "refresh")
    return waiting(
      "Recruit a hero to join you for the rest of the game",
    );
  if (condemnedUnits(world).length > 0)
    return waiting("Choose a unit to destroy");
  const loser = retreatingTeam(world);
  if (loser)
    return waiting(
      `Choose where the ${capitalize(loser)} units retreat to`,
    );
  if (marchOrigin(world) === undefined)
    return {
      hint: orderHint(world),
      primary: "End Turn",
      secondary: "",
    };
  return {
    hint: marchHint(world),
    primary: "Commit",
    secondary: "Cancel",
  };
};
