import { CASTLES_TO_WIN, TEAM_COLORS } from "../config";
import {
  activeController,
  marchOrigin,
  rivalTeams,
  victoryPoints,
  viewingTeam,
  winningTeam,
} from "../ecs/queries";
import type { World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import type { Hud } from "../graphics/hud";
import { describeTurn } from "./describeTurn";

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
  const { hint, primary, secondary } = describeTurn(world);
  const unmoved =
    marchOrigin(world) !== undefined && marched.size === 0;
  hud.badge.disc.setFillStyle(TEAM_COLORS[activeTeam]);
  hud.badge.name.setText(`${capitalize(activeTeam)} Team's Turn`);
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase !== "order" ? 1 : 0.35);
  const viewer = viewingTeam(world);
  const { influence, gold } = stockpiles[viewer];
  const points = `${victoryPoints(world, viewer)}/${CASTLES_TO_WIN}`;
  hud.resources.castle.setText(`Victory Points ${points}`);
  hud.resources.influence.setText(`Influence ${influence}`);
  hud.resources.gold.setText(`Gold ${gold}`);
  rivalTeams(world).forEach((team, rival) => {
    const { disc, name } = hud.rivals[rival];
    disc.setFillStyle(TEAM_COLORS[team]);
    name.setText(`${capitalize(team)} Team`);
  });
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
