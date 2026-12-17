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
type GameObject = GameObjects.GameObject;

export const handleInput = (
  { input, tweens, children }: Scene,
  world: World,
  hud: Hud,
  act: (change: () => void) => void,
  toggleRoster: () => void,
) => {
  const territoryAt = ({ worldX, worldY }: Pointer) =>
    [...world.outlines.keys()].find((territory) =>
      contains(world.outlines.get(territory)!, {
        x: worldX,
        y: worldY,
      }),
    );

  hud.primary.on("pointerup", () =>
    act(() => {
      if (marchOrigin(world) === undefined) endTurn(world);
      else commitMarch(world);
    }),
  );

  hud.secondary.on("pointerup", () =>
    act(() => {
      if (world.phase === "order") recallOrders(world);
      else cancelMarch(world);
    }),
  );

  const bidWith = (button: GameObjects.Text, change: number) =>
    button.on("pointerup", () =>
      act(() => changeBid(world, change)),
    );
  bidWith(hud.bid.lower, -1);
  bidWith(hud.bid.raise, 1);

  input.on("pointerdown", (pointer: Pointer, over: GameObject[]) => {
    const isRosterPressed = over.includes(hud.roster);
    if (isRosterPressed || world.isRosterOpen) return toggleRoster();
    act(() =>
      clickBoard(world, {
        target: over[0]?.getData("entity"),
        territory: territoryAt(pointer),
        single: pointer.event.shiftKey,
      }),
    );
  });

  input.on("dragstart", (_: Pointer, sprite: Sprite) =>
    act(() => {
      world.activeOrder = sprite.getData("entity");
    }),
  );

  input.on("drag", (pointer: Pointer, sprite: Sprite) => {
    if (world.activeOrder !== sprite.getData("entity")) return;
    tweens.killTweensOf(sprite);
    sprite.setPosition(pointer.worldX, pointer.worldY);
    children.bringToTop(sprite);
  });

  input.on("dragend", (pointer: Pointer, sprite: Sprite) => {
    const order = sprite.getData("entity");
    const territory = territoryAt(pointer);
    act(() => placeOrder(world, order, territory));
  });
};
