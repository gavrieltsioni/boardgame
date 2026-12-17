import type { Scene } from "phaser";
import { MOVE_DURATION, ROUND_TRACK } from "../config";
import { HERO_ROUNDS } from "../heroes";
import { markedRound } from "../ecs/heroes";
import type { World } from "../ecs/world";
import { roundY, type RoundTrack } from "../graphics/roundTrack";

export const renderRoundTrack = (
  world: World,
  scene: Scene,
  { marker, nodes }: RoundTrack,
) => {
  const round = markedRound(world);
  const first = Math.max(1, round - ROUND_TRACK.count + 1);
  nodes.forEach(({ number, label }, index) => {
    const shown = first + index;
    const alpha = shown < round ? 0.45 : 1;
    number.setText(`${shown}`).setAlpha(alpha);
    label
      .setText(HERO_ROUNDS.includes(shown) ? "Hero" : "")
      .setAlpha(alpha);
  });
  scene.tweens.add({
    targets: marker,
    y: roundY(round - first),
    duration: MOVE_DURATION,
    ease: "Sine.easeInOut",
  });
};
