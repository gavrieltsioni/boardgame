import {
  grantedOrder,
  hasPlacedOrders,
  marchOrigin,
} from "../ecs/queries";
import {
  attackerWins,
  pendingBattles,
  totalStrength,
  type Battle,
} from "../ecs/battles";
import { TEAM_COLORS } from "../config";
import { RESOURCE_KINDS, type World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import { formatBonus } from "../graphics/formatBonus";
import type { Hud } from "../graphics/hud";

const RESOURCE_LABELS = {
  castle: "Victory Points",
  influence: "Influence",
  gold: "Gold",
};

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

const describe = (world: World) => {
  if (world.phase === "order")
    return {
      hint: "Drag orders onto territories with your units",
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

export const renderHud = (world: World, hud: Hud) => {
  const { phase, activeTeam, stockpiles, marched } = world;
  const { hint, primary, secondary } = describe(world);
  const unmoved =
    marchOrigin(world) !== undefined && marched.size === 0;
  hud.badge.disc.setFillStyle(TEAM_COLORS[activeTeam]);
  hud.badge.name.setText(`${capitalize(activeTeam)} Team's Turn`);
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  for (const kind of RESOURCE_KINDS) {
    const amount = stockpiles[activeTeam][kind];
    hud.stockpile[kind].setText(`${RESOURCE_LABELS[kind]} ${amount}`);
  }
  world.dominance.forEach((team, rank) =>
    hud.dominance[rank].setFillStyle(TEAM_COLORS[team]),
  );
  hud.hint.setText(hint);
  hud.primary.setText(primary).setAlpha(unmoved ? 0.4 : 1);
  hud.secondary
    .setText(secondary)
    .setVisible(secondary !== "")
    .setX(hud.primary.x - hud.primary.width - 24);
};
