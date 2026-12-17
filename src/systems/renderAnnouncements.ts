import type { Scene } from "phaser";
import { ANNOUNCEMENT_DURATION } from "../config";
import type { World } from "../ecs/world";
import { addText } from "../graphics/addText";
import type { Sprites } from "../graphics/glideSprite";

export const renderAnnouncements = (
  { announcements, spots }: World,
  scene: Scene,
  sprites: Sprites,
) => {
  for (const { at, text } of announcements.splice(0)) {
    const sprite = sprites.get(at);
    const { x, y } = sprite
      ? { x: sprite.x, y: sprite.y - sprite.displayHeight / 2 }
      : spots.get(at)!.resource;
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
