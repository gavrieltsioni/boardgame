import {
  PANEL_COLOR,
  TEAM_COLORS,
  VICTORY_POINTS_TO_WIN,
} from "../config";
import { marchOrigin } from "../ecs/actions";
import { heroRoster, teamPhase } from "../ecs/heroes";
import { victoryPoints, winningTeam } from "../ecs/control";
import {
  activeController,
  rivalTeams,
  viewingTeam,
} from "../ecs/queries";
import type { Team, World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";
import {
  describeDominance,
  explain,
} from "../graphics/describeIcon";
import type { Hud } from "../graphics/hud";
import { styleTeamText } from "../graphics/styleTeamText";
import { describeTurn, turnTitle } from "./describeTurn";

const PHASE_LABELS = {
  order: "order",
  reveal: "action",
  action: "action",
  refresh: "refresh",
};

const FALLEN_ALPHA = 0.3;

const isDominanceSettled = ({ round, phase }: World) =>
  round > 1 || phase !== "order";

const renderBid = (world: World, { bid }: Hud) => {
  const { phase, activeTeam, bids, gold, dominancePot } = world;
  const isBidding =
    phase === "order" && activeController(world) === "human";
  for (const part of Object.values(bid)) part.setVisible(isBidding);
  const amount = bids[activeTeam];
  bid.title.setText(`Dominance Pot: ${dominancePot[activeTeam]}`);
  bid.amount.setText(`+${amount}`);
  bid.lower.setAlpha(amount > 0 ? 1 : 0.4);
  bid.raise.setAlpha(amount < gold[activeTeam] ? 1 : 0.4);
};

const renderVictory = (world: World, { victory }: Hud) => {
  const winner = winningTeam(world);
  victory.setVisible(winner !== undefined);
  if (winner)
    styleTeamText(victory, winner, 14).setText(
      `${capitalize(winner)} Team Wins!`,
    );
};

export const renderHud = (world: World, hud: Hud) => {
  const { activeTeam, gold, marched } = world;
  const { hint, primary, secondary } = describeTurn(world);
  const unmoved =
    marchOrigin(world) !== undefined && marched.size === 0;
  const viewer = viewingTeam(world);
  const phase = teamPhase(world, viewer);
  const isActing = phase === "action";
  hud.badge.disc.setFillStyle(
    TEAM_COLORS[isActing ? activeTeam : viewer],
  );
  hud.badge.name.setText(
    isActing ? turnTitle(world) : `${capitalize(viewer)} Team`,
  );
  for (const [label, text] of Object.entries(hud.phases))
    text.setAlpha(label === PHASE_LABELS[phase] ? 1 : 0.35);
  const points = victoryPoints(world, viewer);
  hud.resources.castle.setText(
    `Victory Points ${points}/${VICTORY_POINTS_TO_WIN}`,
  );
  hud.resources.gold.setText(`Gold ${gold[viewer]}`);
  const presence = (team: Team) =>
    world.fallen.has(team) ? FALLEN_ALPHA : 1;
  rivalTeams(world).forEach((team, rival) => {
    const { disc, name, castle, gold: coins } = hud.rivals[rival];
    disc.setFillStyle(TEAM_COLORS[team]).setAlpha(presence(team));
    name.setText(capitalize(team)).setAlpha(presence(team));
    castle.setText(`${victoryPoints(world, team)}`);
    coins.setText(`${gold[team]}`);
  });
  const standings = describeDominance(world);
  world.dominance.forEach((team, rank) =>
    explain(hud.dominance[rank], standings)
      .setAlpha(presence(team))
      .setFillStyle(
        isDominanceSettled(world) ? TEAM_COLORS[team] : PANEL_COLOR,
      ),
  );
  const turn = world.dominance.indexOf(activeTeam);
  hud.turnGlow.setX(hud.dominance[turn].x);
  renderBid(world, hud);
  renderVictory(world, hud);
  hud.hint.setText(hint);
  hud.roster.setText(`Heroes: ${heroRoster(world).length}`);
  hud.primary
    .setText(primary)
    .setVisible(primary !== "")
    .setAlpha(unmoved ? 0.4 : 1);
  hud.secondary
    .setText(secondary)
    .setVisible(secondary !== "")
    .setX(hud.primary.x - hud.primary.width - 24);
};
