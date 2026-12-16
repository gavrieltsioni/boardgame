import type { Phase, World } from "../ecs/world";
import type { Hud } from "../graphics/hud";

const COPY: Record<Phase, { hint: string; button: string }> = {
  order: {
    hint: "Drag orders onto territories",
    button: "Done Placing Orders",
  },
  action: {
    hint: "Click a highlighted territory to march",
    button: "End Action Phase",
  },
};

export const renderHud = (
  { phase }: World,
  { phases, hint, button }: Hud,
) => {
  phases.order.setAlpha(phase === "order" ? 1 : 0.35);
  phases.action.setAlpha(phase === "action" ? 1 : 0.35);
  hint.setText(COPY[phase].hint);
  button.setText(COPY[phase].button);
};
