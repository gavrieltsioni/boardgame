import type { Scene } from "phaser";
import { TEAM_COLORS, TURN_BANNER } from "../config";
import { winningTeam } from "../ecs/queries";
import type { Phase, World } from "../ecs/world";
import type { TurnBanner } from "../graphics/turnBanner";
import { turnAnnouncement } from "./describeTurn";

const ANNOUNCED_PHASES: Phase[] = ["order", "action"];

export const announceTurn = (
  world: World,
  scene: Scene,
  { banner, title }: TurnBanner,
  takeTurn: () => void,
) => {
  const { phase, activeTeam, announcedTurn } = world;
  const turn = ANNOUNCED_PHASES.includes(phase)
    ? turnAnnouncement(world)
    : undefined;
  const isNewTurn = turn !== announcedTurn && !winningTeam(world);
  world.announcedTurn = turn;
  if (!turn || !isNewTurn) return takeTurn();
  scene.input.enabled = false;
  title
    .setText(turn)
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
