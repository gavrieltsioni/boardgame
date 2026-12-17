import { TEAM_COLORS } from "../config";
import { activeController } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { BidResults } from "../graphics/bidResults";
import { capitalize } from "../graphics/capitalize";

export const renderBidResults = (
  world: World,
  { popup, rows }: BidResults,
) => {
  const { phase, dominance, bids, dominancePot } = world;
  popup.setVisible(
    phase === "reveal" && activeController(world) === "human",
  );
  dominance.forEach((team, rank) => {
    const { disc, name, bid, total } = rows[rank];
    disc.setFillStyle(TEAM_COLORS[team]);
    name.setText(`${capitalize(team)} Team`);
    bid.setText(`+${bids[team]}`);
    total.setText(`${dominancePot[team]}`);
  });
};
