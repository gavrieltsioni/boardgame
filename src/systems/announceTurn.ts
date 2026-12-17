import type { Scene } from "phaser";
import { TEAM_COLORS, TURN_BANNER } from "../config";
import { winningTeam } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { TurnBanner } from "../graphics/turnBanner";
import { turnTitle } from "./describeTurn";

export const announceTurn = (
  world: World,
  scene: Scene,
  { banner, title }: TurnBanner,
  takeTurn: () => void,
) => {
  const { phase, activeTeam, announcedTeam } = world;
  world.announcedTeam = phase === "action" ? activeTeam : undefined;
  const isNewTurn =
    world.announcedTeam !== undefined &&
    activeTeam !== announcedTeam &&
    !winningTeam(world);
  if (!isNewTurn) return takeTurn();
  scene.input.enabled = false;
  title
    .setText(turnTitle(world))
    .setColor(`#${TEAM_COLORS[activeTeam].toString(16)}`);
  scene.tweens.add({
    targets: banner,
    alpha: 1,
    duration: TURN_BANNER.fade,
    hold: TURN_BANNER.hold,
    yoyo: true,
    onComplete: takeTurn,
  });
};
