import { Scene } from "phaser";
import { createWorld } from "../ecs/world";
import { colorTerritories } from "../systems/colorTerritories";
import { generateTerritories } from "../systems/generateTerritories";
import { renderTerritories } from "../systems/renderTerritories";

export class MapScene extends Scene {
  private readonly world = createWorld();

  create() {
    generateTerritories(this.world);
    colorTerritories(this.world);
    renderTerritories(this.world, this.add.graphics());
  }
}
