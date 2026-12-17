import type { GameObjects } from "phaser";
import { PIECE_STRENGTH } from "../config";
import type { PieceKind, World } from "../ecs/world";
import { capitalize } from "./capitalize";
import type { Description } from "./describeOrder";

export const ICONS = {
  castle: { title: "Castle", body: "1 victory point" },
  "home-castle": { title: "Home Castle", body: "1 victory point" },
  gold: { title: "Gold" },
} satisfies Record<string, Description>;

export const describeDominance = ({
  dominance,
  dominancePot,
}: World): Description => ({
  title: "Gold in the Dominance Pot",
  body: dominance
    .map((team) => `${capitalize(team)}: ${dominancePot[team]}`)
    .join("\n"),
});

export const describePiece = (
  kind: PieceKind,
  isRouted = false,
): Description => {
  const { attack, defense } = PIECE_STRENGTH[kind];
  const name = capitalize(kind);
  return isRouted
    ? { title: `Routed ${name}` }
    : { title: name, body: `${attack} attack, ${defense} defense` };
};

export const explain = <T extends GameObjects.GameObject>(
  icon: T,
  description: Description,
) => icon.setInteractive().setData("description", description);
