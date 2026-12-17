import type { Scene } from "phaser";
import { MOVE_DURATION } from "../config";
import { markedRound } from "../ecs/heroes";
import type { World } from "../ecs/world";
import { roundY, type RoundTrack } from "../graphics/roundTrack";

export const renderRoundTrack = (
  world: World,
  scene: Scene,
  { marker, nodes }: RoundTrack,
) => {
  const round = markedRound(world);
  nodes.forEach((texts, index) => {
    const isOver = index + 1 < round;
    for (const text of texts) text.setAlpha(isOver ? 0.45 : 1);
  });
  scene.tweens.add({
    targets: marker,
    y: roundY(round - 1),
    duration: MOVE_DURATION,
    ease: "Sine.easeInOut",
  });
};
