import { Geom, Scene, type GameObjects, type Input } from "phaser";
import {
  BANNER_HEIGHT,
  SHELVED_ORDER_SIZE,
  STARTING_HEROES,
} from "../config";
import {
  createWorld,
  LOCAL_PLAYER,
  ORDER_KINDS,
  PIECE_KINDS,
  RESOURCE_KINDS,
} from "../ecs/world";
import type { Sprite, Sprites } from "../graphics/glideSprite";
import { createHud } from "../graphics/hud";
import { advancePhase } from "../systems/advancePhase";
import { generateTerritories } from "../systems/generateTerritories";
import { activateTerritory } from "../systems/marchPieces";
import { placeOrder } from "../systems/placeOrder";
import { renderExtractions } from "../systems/renderExtractions";
import { renderHighlights } from "../systems/renderHighlights";
import { renderHud } from "../systems/renderHud";
import { renderOrders } from "../systems/renderOrders";
import { renderPieces } from "../systems/renderPieces";
import { renderResources } from "../systems/renderResources";
import { renderTerritories } from "../systems/renderTerritories";
import {
  setUpHeroes,
  setUpOrders,
  setUpPieces,
  setUpResources,
} from "../systems/setUpGame";

const TEXTURE_SIZE = {
  width: SHELVED_ORDER_SIZE * 2,
  height: SHELVED_ORDER_SIZE * 2,
};

export class MapScene extends Scene {
  private readonly world = createWorld();
  private readonly sprites: Sprites = new Map();

  preload() {
    const folders = {
      pieces: PIECE_KINDS,
      orders: ORDER_KINDS,
      resources: RESOURCE_KINDS,
      heroes: STARTING_HEROES.map(({ portrait }) => portrait),
    };
    for (const [folder, kinds] of Object.entries(folders))
      for (const kind of kinds)
        this.load.svg(kind, `${folder}/${kind}.svg`, TEXTURE_SIZE);
  }

  create() {
    generateTerritories(this.world);
    setUpPieces(this.world);
    setUpResources(this.world);
    setUpOrders(this.world);
    setUpHeroes(this.world);

    this.cameras.main.setScroll(0, -BANNER_HEIGHT);
    renderTerritories(this.world, this.add.graphics());
    const highlights = this.add.graphics();
    renderResources(this.world, this);
    const team = this.world.teams.get(LOCAL_PLAYER)!;
    const hud = createHud(this, team);

    const refresh = () => {
      renderHighlights(this.world, highlights);
      renderPieces(this.world, this, this.sprites);
      renderOrders(this.world, this, this.sprites);
      renderHud(this.world, hud);
      renderExtractions(this.world, this);
    };
    this.handleInput(hud.button, refresh);
    refresh();
  }

  private handleInput(
    button: GameObjects.Text,
    refresh: () => void,
  ) {
    button.on("pointerup", () => {
      advancePhase(this.world);
      refresh();
    });
    this.input.on("pointerdown", (pointer: Input.Pointer) => {
      activateTerritory(this.world, this.territoryAt(pointer));
      refresh();
    });
    this.input.on(
      "dragstart",
      (_: Input.Pointer, sprite: Sprite) => {
        this.world.selected = sprite.getData("entity");
        refresh();
      },
    );
    this.input.on(
      "drag",
      (pointer: Input.Pointer, sprite: Sprite) => {
        this.tweens.killTweensOf(sprite);
        sprite.setPosition(pointer.worldX, pointer.worldY);
        this.children.bringToTop(sprite);
      },
    );
    this.input.on(
      "dragend",
      (pointer: Input.Pointer, sprite: Sprite) => {
        const territory = this.territoryAt(pointer);
        placeOrder(this.world, sprite.getData("entity"), territory);
        refresh();
      },
    );
  }

  private territoryAt({ worldX, worldY }: Input.Pointer) {
    const { outlines } = this.world;
    return [...outlines.keys()].find((territory) =>
      new Geom.Polygon(outlines.get(territory)).contains(
        worldX,
        worldY,
      ),
    );
  }
}
