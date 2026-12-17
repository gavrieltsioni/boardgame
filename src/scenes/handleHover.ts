import type { Input, Scene } from "phaser";
import type { World } from "../ecs/world";
import { describePiece } from "../graphics/describeIcon";
import {
  describeToken,
  type Description,
} from "../graphics/describeOrder";
import type { Sprite } from "../graphics/glideSprite";
import { createTooltip } from "../graphics/tooltip";

const describeSprite = (
  { pieces, routed, heroes, orders }: World,
  sprite: Sprite,
): Description | undefined => {
  const description = sprite.getData("description");
  if (description) return description;
  const entity = sprite.getData("entity");
  const piece = pieces.get(entity);
  if (piece) return describePiece(piece, routed.has(entity));
  const hero = sprite.getData("hero") ?? heroes.get(entity);
  const granted = hero?.orders ?? orders.get(entity);
  return granted && describeToken(granted, hero);
};

export const handleHover = (scene: Scene, world: World) => {
  const tooltip = createTooltip(scene);
  scene.input.on(
    "gameobjectover",
    (pointer: Input.Pointer, sprite: Sprite) => {
      const description = describeSprite(world, sprite);
      if (!description || pointer.isDown) return;
      tooltip.show(sprite.getData("anchor") ?? sprite, description);
    },
  );
  scene.input.on("gameobjectout", tooltip.hide);
  scene.input.on("pointerdown", tooltip.hide);
};
