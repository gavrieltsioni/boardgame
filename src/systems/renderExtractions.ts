import type { Scene } from "phaser";
import { EXTRACTION_DURATION } from "../config";
import type { World } from "../ecs/world";
import { addText } from "../graphics/addText";

const UNITS = { castle: "VP", gold: "Gold" };

export const renderExtractions = (
  { extractions, resourceSpots }: World,
  scene: Scene,
) => {
  for (const extraction of extractions.splice(0)) {
    const { territory, resource, amount } = extraction;
    const { x, y } = resourceSpots.get(territory)!;
    const gain = `+${amount} ${UNITS[resource]}`;
    const label = addText(scene, x, y - 20, gain, 22).setStroke(
      "#2f2a25",
      5,
    );
    scene.tweens.add({
      targets: label,
      y: y - 70,
      alpha: { from: 1, to: 0 },
      duration: EXTRACTION_DURATION,
      ease: "Quad.easeIn",
      onComplete: () => label.destroy(),
    });
  }
};
