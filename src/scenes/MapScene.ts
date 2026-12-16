import { Geom, Scene, type Input } from "phaser";
import { PIECE_SIZE } from "../config";
import { createWorld, PIECE_KINDS } from "../ecs/world";
import { colorTerritories } from "../systems/colorTerritories";
import { generateTerritories } from "../systems/generateTerritories";
import { activateTerritory } from "../systems/movePieces";
import { placePieces } from "../systems/placePieces";
import { renderHighlights } from "../systems/renderHighlights";
import { renderPieces, type Sprites } from "../systems/renderPieces";
import { renderTerritories } from "../systems/renderTerritories";

export class MapScene extends Scene {
  private readonly world = createWorld();
  private readonly sprites: Sprites = new Map();

  preload() {
    const size = { width: PIECE_SIZE * 2, height: PIECE_SIZE * 2 };
    for (const kind of PIECE_KINDS)
      this.load.svg(kind, `pieces/${kind}.svg`, size);
  }

  create() {
    generateTerritories(this.world);
    colorTerritories(this.world);
    placePieces(this.world);
    renderTerritories(this.world, this.add.graphics());

    const highlights = this.add.graphics();
    const refresh = () => {
      renderHighlights(this.world, highlights);
      renderPieces(this.world, this, this.sprites);
    };
    this.input.on("pointerdown", ({ x, y }: Input.Pointer) => {
      activateTerritory(this.world, this.territoryAt(x, y));
      refresh();
    });
    refresh();
  }

  private territoryAt(x: number, y: number) {
    return [...this.world.outlines.keys()].find((territory) =>
      new Geom.Polygon(this.world.outlines.get(territory)).contains(
        x,
        y,
      ),
    );
  }
}
