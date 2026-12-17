import type { GameObjects } from "phaser";
import {
  HIGHLIGHT_COLOR,
  PANEL_COLOR,
  TEAM_COLORS,
} from "../config";
import type { Team } from "../ecs/world";

const toHex = (color: number) => `#${color.toString(16)}`;

export const styleTeamText = (
  text: GameObjects.Text,
  team: Team,
  outline: number,
) =>
  text
    .setColor(toHex(TEAM_COLORS[team]))
    .setStroke(
      toHex(team === "white" ? PANEL_COLOR : HIGHLIGHT_COLOR),
      outline,
    );
