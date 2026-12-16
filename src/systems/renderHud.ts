import type { Phase, World } from "../ecs/world";
import type { Hud } from "../graphics/hud";

const COPY: Record<Phase, { hint: string; button: string }> = {
  order: {
    hint: "Drag orders onto territories with pieces",
    button: "Done Placing Orders",
  },
  action: {
    hint: "Click a highlighted territory to march",
    button: "End Action Phase",
  },
};

export const renderHud = (
  { phase, stockpile }: World,
  hud: Hud,
) => {
  hud.phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  hud.phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  hud.stockpile.castle.setText(`Victory Points ${stockpile.castle}`);
  hud.stockpile.gold.setText(`Gold ${stockpile.gold}`);
  hud.hint.setText(COPY[phase].hint);
  hud.button.setText(COPY[phase].button);
};
