import type { Scene } from "phaser";
import {
  PIECE_SIZE,
  SELECTED_PIECE_SIZE,
  TEAM_COLORS,
} from "../config";
import type { World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";

export const renderPieces = (
  { pieces, teams, locations, pieceSpots, selected }: World,
  scene: Scene,
  sprites: Sprites,
) => {
  for (const [piece, kind] of pieces)
    glideSprite(scene, sprites, piece, kind, {
      ...pieceSpots.get(locations.get(piece)!)!,
      size: piece === selected ? SELECTED_PIECE_SIZE : PIECE_SIZE,
    }).setTint(TEAM_COLORS[teams.get(piece)!]);
};
