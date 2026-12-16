import type { Scene } from "phaser";
import { ANNOUNCEMENT_DURATION } from "../config";
import type { World } from "../ecs/world";
import { addText } from "../graphics/addText";

export const renderAnnouncements = (
  { announcements, spots }: World,
  scene: Scene,
) => {
  for (const { territory, text } of announcements.splice(0)) {
    const { x, y } = spots.get(territory)!.resource;
    const label = addText(scene, x, y - 20, text, 22)
      .setStroke("#2f2a25", 5)
      .setDepth(1);
    scene.tweens.add({
      targets: label,
      y: y - 70,
      alpha: { from: 1, to: 0 },
      duration: ANNOUNCEMENT_DURATION,
      ease: "Quad.easeIn",
      onComplete: () => label.destroy(),
    });
  }
};
