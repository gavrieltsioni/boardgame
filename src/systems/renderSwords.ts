import type { Scene } from "phaser";
import { CONDEMNED } from "../config";
import { condemnedUnits } from "../ecs/retreats";
import type { World } from "../ecs/world";
import { condemnedSpot } from "../graphics/condemnedSpot";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createToken, dressOrder } from "../graphics/orderToken";

export const renderSwords = (
  world: World,
  scene: Scene,
  swords: Sprites,
) => {
  const condemned = condemnedUnits(world);
  for (const [unit, sword] of swords) {
    if (condemned.includes(unit)) continue;
    dressOrder(scene, sword, { isReady: false, isSpent: false });
    sword.destroy();
    swords.delete(unit);
  }
  for (const unit of condemned) {
    const { x, y } = condemnedSpot(world, unit);
    const sword = glideSprite(
      scene,
      swords,
      unit,
      () => createToken(scene, "sword"),
      { x, y: y + CONDEMNED.swordDrop, size: CONDEMNED.swordSize },
    ).setInteractive({ useHandCursor: true });
    dressOrder(scene, sword, { isReady: true, isSpent: false });
    scene.children.bringToTop(sword);
  }
};
