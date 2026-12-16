import {
  activeController,
  grantedOrder,
  hasPlacedOrders,
  marchOrigin,
  victoryPoints,
  viewingTeam,
  winningTeam,
} from "../ecs/queries";
import {
  attackerWins,
  pendingBattles,
  totalStrength,
  type Battle,
} from "../ecs/battles";
import { CASTLES_TO_WIN, TEAM_COLORS } from "../config";
import type { World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { formatBonus } from "../graphics/formatBonus";
import type { Hud } from "../graphics/hud";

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

const describe = (world: World) => {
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
      hint: world.bids
        ? "Place orders and bid gold to act first"
        : "Drag orders onto territories with your units",
      primary: "Done Placing Orders",
      secondary: hasPlacedOrders(world) ? "Recall All Orders" : "",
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

const renderBid = (world: World, { bid }: Hud) => {
  const { activeTeam, stockpiles } = world;
  const isBidding = activeController(world) === "human";
  const bids = isBidding ? world.bids : undefined;
  for (const part of Object.values(bid))
    part.setVisible(bids !== undefined);
  if (!bids) return;
  const amount = bids[activeTeam];
  const { gold } = stockpiles[activeTeam];
  bid.amount.setText(`${amount}`);
  bid.lower.setAlpha(amount > 0 ? 1 : 0.4);
  bid.raise.setAlpha(amount < gold ? 1 : 0.4);
};

const renderVictory = (world: World, { victory }: Hud) => {
  const winner = winningTeam(world);
  victory.setVisible(winner !== undefined);
  if (winner)
    victory
      .setText(`${capitalize(winner)} Team Wins!`)
      .setColor(`#${TEAM_COLORS[winner].toString(16)}`)
      .setStroke("#fffaf0", 14);
};

export const renderHud = (world: World, hud: Hud) => {
  const { phase, activeTeam, stockpiles, marched } = world;
  const { hint, primary, secondary } = describe(world);
  const unmoved =
    marchOrigin(world) !== undefined && marched.size === 0;
  hud.badge.disc.setFillStyle(TEAM_COLORS[activeTeam]);
  hud.badge.name.setText(`${capitalize(activeTeam)} Team's Turn`);
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  const viewer = viewingTeam(world);
  const { influence, gold } = stockpiles[viewer];
  const points = `${victoryPoints(world, viewer)}/${CASTLES_TO_WIN}`;
  hud.resources.castle.setText(`Victory Points ${points}`);
  hud.resources.influence.setText(`Influence ${influence}`);
  hud.resources.gold.setText(`Gold ${gold}`);
  world.dominance.forEach((team, rank) =>
    hud.dominance[rank].setFillStyle(TEAM_COLORS[team]),
  );
  renderBid(world, hud);
  renderVictory(world, hud);
  hud.hint.setText(hint);
  hud.primary
    .setText(primary)
    .setVisible(primary !== "")
    .setAlpha(unmoved ? 0.4 : 1);
  hud.secondary
    .setText(secondary)
    .setVisible(secondary !== "")
    .setX(hud.primary.x - hud.primary.width - 24);
};
