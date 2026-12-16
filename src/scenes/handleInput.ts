import { Geom, type Input, type Scene } from "phaser";
import { marchOrigin } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { Sprite } from "../graphics/glideSprite";
import type { Hud } from "../graphics/hud";
import { advancePhase } from "../systems/advancePhase";
import {
  cancelMarch,
  clickBoard,
  commitMarch,
} from "../systems/marchUnits";
import { placeOrder } from "../systems/placeOrder";

type Pointer = Input.Pointer;

export const handleInput = (
  { input, tweens, children }: Scene,
  world: World,
  hud: Hud,
  refresh: () => void,
) => {
  const territoryAt = ({ worldX, worldY }: Pointer) =>
    [...world.outlines.keys()].find((territory) =>
      new Geom.Polygon(world.outlines.get(territory)).contains(
        worldX,
        worldY,
      ),
    );

  hud.button.on("pointerup", () => {
    if (marchOrigin(world) === undefined) advancePhase(world);
    else commitMarch(world);
    refresh();
  });

  hud.cancel.on("pointerup", () => {
    cancelMarch(world);
    refresh();
  });

  input.on("pointerdown", (pointer: Pointer, over: Sprite[]) => {
    clickBoard(world, {
      target: over[0]?.getData("entity"),
      territory: territoryAt(pointer),
      single: pointer.event.shiftKey,
    });
    refresh();
  });

  input.on("dragstart", (_: Pointer, sprite: Sprite) => {
    world.activeOrder = sprite.getData("entity");
    refresh();
  });

  input.on("drag", (pointer: Pointer, sprite: Sprite) => {
    tweens.killTweensOf(sprite);
    sprite.setPosition(pointer.worldX, pointer.worldY);
    children.bringToTop(sprite);
  });

  input.on("dragend", (pointer: Pointer, sprite: Sprite) => {
    const territory = territoryAt(pointer);
    placeOrder(world, sprite.getData("entity"), territory);
    refresh();
  });
};
