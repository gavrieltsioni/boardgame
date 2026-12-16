import {
  grabbedAttack,
  grantedOrder,
  hasPlacedOrders,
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
      primary: "Done Placing Orders",
      secondary: hasPlacedOrders(world) ? "Recall All Orders" : "",
    };
  if (marchOrigin(world) === undefined)
    return {
      hint: "Click a March order to resolve it",
      primary: "End Action Phase",
      secondary: "",
    };
  return {
    hint:
      world.grabbed.size > 0
        ? attackHint(world)
        : "Click units to grab them, Shift-click to grab one",
    primary: "Commit",
    secondary: "Cancel",
  };
};

export const renderHud = (world: World, hud: Hud) => {
  const { phase, stockpile, marched } = world;
  const { hint, primary, secondary } = describe(world);
  const unmoved =
    marchOrigin(world) !== undefined && marched.size === 0;
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  hud.stockpile.castle.setText(`Victory Points ${stockpile.castle}`);
  hud.stockpile.gold.setText(`Gold ${stockpile.gold}`);
  hud.hint.setText(hint);
  hud.primary.setText(primary).setAlpha(unmoved ? 0.4 : 1);
  hud.secondary
    .setText(secondary)
    .setVisible(secondary !== "")
    .setX(hud.primary.x - hud.primary.width - 24);
};
