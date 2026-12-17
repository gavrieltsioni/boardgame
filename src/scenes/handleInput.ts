import type { GameObjects, Input, Scene } from "phaser";
import { marchOrigin } from "../ecs/actions";
import type { World } from "../ecs/world";
import type { Sprite } from "../graphics/glideSprite";
import type { Hud } from "../graphics/hud";
import { contains } from "../map/geometry";
import { changeBid } from "../systems/bidDominance";
import { endTurn } from "../systems/endTurn";
import {
  cancelMarch,
  clickBoard,
  commitMarch,
} from "../systems/marchUnits";
import { placeOrder } from "../systems/placeOrder";
import { recallOrders } from "../systems/recallOrders";

type Pointer = Input.Pointer;

export const handleInput = (
  { input, tweens, children }: Scene,
  world: World,
  hud: Hud,
  refresh: () => void,
) => {
  const territoryAt = ({ worldX, worldY }: Pointer) =>
    [...world.outlines.keys()].find((territory) =>
      contains(world.outlines.get(territory)!, {
        x: worldX,
        y: worldY,
      }),
    );

  hud.primary.on("pointerup", () => {
    if (marchOrigin(world) === undefined) endTurn(world);
    else commitMarch(world);
    refresh();
  });

  hud.secondary.on("pointerup", () => {
    if (world.phase === "order") recallOrders(world);
    else cancelMarch(world);
    refresh();
  });

  const bidWith = (button: GameObjects.Text, change: number) =>
    button.on("pointerup", () => {
      changeBid(world, change);
      refresh();
    });
  bidWith(hud.bid.lower, -1);
  bidWith(hud.bid.raise, 1);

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
