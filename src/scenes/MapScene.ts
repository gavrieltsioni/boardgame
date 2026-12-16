import { Scene } from "phaser";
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
import type { Sprites } from "../graphics/glideSprite";
import { createHud } from "../graphics/hud";
import { generateTerritories } from "../systems/generateTerritories";
import { renderAnnouncements } from "../systems/renderAnnouncements";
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
import { handleHover } from "./handleHover";
import { handleInput } from "./handleInput";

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
      renderAnnouncements(this.world, this);
    };
    handleInput(this, this.world, hud, refresh);
    handleHover(this, this.world);
    refresh();
  }
}
