import {
  grabbedAttack,
  grantedOrder,
  marchOrigin,
} from "../ecs/queries";
import type { World } from "../ecs/world";
import { formatBonus } from "../graphics/formatBonus";
import type { Hud } from "../graphics/hud";

const attackHint = (world: World) => {
  const { bonus } = grantedOrder(world, world.activeOrder!, "march")!;
  const attack = `${grabbedAttack(world)} (${formatBonus(bonus)})`;
  return `Attack ${attack}: click a neighboring territory`;
};

const describe = (world: World) => {
  if (world.phase === "order")
    return {
      hint: "Drag orders onto territories with units",
      button: "Done Placing Orders",
    };
  if (marchOrigin(world) === undefined)
    return {
      hint: "Click a March order to resolve it",
      button: "End Action Phase",
    };
  return {
    hint:
      world.grabbed.size > 0
        ? attackHint(world)
        : "Click units to grab them, Shift-click to grab one",
    button: "Commit",
  };
};

export const renderHud = (world: World, hud: Hud) => {
  const { phase, stockpile, marched } = world;
  const { hint, button } = describe(world);
  const marching = marchOrigin(world) !== undefined;
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  hud.stockpile.castle.setText(`Victory Points ${stockpile.castle}`);
  hud.stockpile.gold.setText(`Gold ${stockpile.gold}`);
  hud.hint.setText(hint);
  hud.button
    .setText(button)
    .setAlpha(marching && marched.size === 0 ? 0.4 : 1);
  hud.cancel.setVisible(marching);
};
