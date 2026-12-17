import type { GameObjects } from "phaser";
import { PIECE_STRENGTH, VICTORY_POINTS_TO_WIN } from "../config";
import type { PieceKind } from "../ecs/world";
import { capitalize } from "./capitalize";
import type { Description } from "./describeOrder";

const WORTH = `Worth 1 of the ${VICTORY_POINTS_TO_WIN} points to win`;

export const ICONS = {
  castle: { title: "Castle", body: `${WORTH}, hold it with a unit` },
  "home-castle": {
    title: "Home Castle",
    body: `${WORTH}, its team holds it until a rival moves in`,
  },
  gold: {
    title: "Gold",
    body: "Buys units and dominance, collect it with Extract",
  },
  dominance: {
    title: "Dominance",
    body: "Teams take turns in this order, " +
      "ranked by all the gold each has ever put in the pot",
  },
} satisfies Record<string, Description>;

export const describePiece = (
  kind: PieceKind,
  isRouted = false,
): Description => {
  const { attack, defense } = PIECE_STRENGTH[kind];
  const name = capitalize(kind);
  return isRouted
    ? {
        title: `${name} (Routed)`,
        body:
          "Cannot move, attack or defend, destroyed if it loses. " +
          "Recovers in the Refresh phase",
      }
    : { title: name, body: `${attack} attack, ${defense} defense` };
};

export const explain = <T extends GameObjects.GameObject>(
  icon: T,
  description: Description,
) => icon.setInteractive().setData("description", description);
