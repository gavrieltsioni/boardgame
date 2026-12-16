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
  for (const [piece, kind] of pieces) {
    const color = TEAM_COLORS[teams.get(piece)!];
    const create = () => scene.add.image(0, 0, kind).setTint(color);
    glideSprite(scene, sprites, piece, create, {
      ...pieceSpots.get(locations.get(piece)!)!,
      size: piece === selected ? SELECTED_PIECE_SIZE : PIECE_SIZE,
    });
  }
};
