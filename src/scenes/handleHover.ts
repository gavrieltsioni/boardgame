import type { Input, Scene } from "phaser";
import type { World } from "../ecs/world";
import { describeToken } from "../graphics/describeOrder";
import type { Sprite } from "../graphics/glideSprite";
import { createTooltip } from "../graphics/tooltip";

export const handleHover = (scene: Scene, world: World) => {
  const tooltip = createTooltip(scene);
  scene.input.on(
    "gameobjectover",
    (pointer: Input.Pointer, sprite: Sprite) => {
      const token = sprite.getData("entity");
      const hero = sprite.getData("hero") ?? world.heroes.get(token);
      const orders = hero?.orders ?? world.orders.get(token);
      if (!orders || pointer.isDown) return;
      tooltip.show(sprite, describeToken(orders, hero));
    },
  );
  scene.input.on("gameobjectout", tooltip.hide);
  scene.input.on("pointerdown", tooltip.hide);
};
