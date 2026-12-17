import { Scene } from "phaser";
import {
  BANNER_HEIGHT,
  COMPUTER_STEP_DELAY,
  ROUND_TRACK,
  SHELVED_ORDER_SIZE,
} from "../config";
import { HEROES } from "../heroes";
import { activeController } from "../ecs/queries";
import {
  createWorld,
  ORDER_KINDS,
  PIECE_KINDS,
  RESOURCE_KINDS,
} from "../ecs/world";
import type { Sprites } from "../graphics/glideSprite";
import { createBanner } from "../graphics/banner";
import { createBidResults } from "../graphics/bidResults";
import { createHeroPicker } from "../graphics/heroPicker";
import { createHud } from "../graphics/hud";
import { createMusterMenu } from "../graphics/musterMenu";
import { createRoundTrack } from "../graphics/roundTrack";
import { announceTurn } from "../systems/announceTurn";
import { endTurn } from "../systems/endTurn";
import { musterUnit } from "../systems/musterUnit";
import { playAnnouncements } from "../systems/playAnnouncements";
import { playComputerStep } from "../systems/playComputerStep";
import { recruitHero } from "../systems/recruitHero";
import { renderBidResults } from "../systems/renderBidResults";
import {
  renderHeroPicker,
  renderHeroRoster,
} from "../systems/renderHeroPicker";
import { renderHiddenOrders } from "../systems/renderHiddenOrders";
import { renderHighlights } from "../systems/renderHighlights";
import { renderHud } from "../systems/renderHud";
import { renderMusterMenu } from "../systems/renderMusterMenu";
import { renderOrders } from "../systems/renderOrders";
import { renderPieces } from "../systems/renderPieces";
import { renderResources } from "../systems/renderResources";
import { renderRivalHeroes } from "../systems/renderRivalHeroes";
import { renderRoundTrack } from "../systems/renderRoundTrack";
import { renderSwords } from "../systems/renderSwords";
import { renderTerritories } from "../systems/renderTerritories";
import { setUpGame } from "../systems/setUpGame";
import { handleHover } from "./handleHover";
import { handleInput } from "./handleInput";

const TEXTURE_SIZE = {
  width: SHELVED_ORDER_SIZE * 2,
  height: SHELVED_ORDER_SIZE * 2,
};

const TOKEN_IMAGES = ["sword", "order-back", "hero-back"];

export class MapScene extends Scene {
  private readonly world = createWorld();
  private readonly sprites: Sprites = new Map();
  private readonly shadows: Sprites = new Map();
  private readonly swords: Sprites = new Map();
  private readonly backs: Sprites = new Map();
  private awaitsPlayer = false;

  preload() {
    const folders = {
      pieces: PIECE_KINDS,
      orders: [...ORDER_KINDS, ...TOKEN_IMAGES],
      resources: [...RESOURCE_KINDS, "home-castle"],
      effects: ["glow"],
      heroes: HEROES.map(({ portrait }) => portrait),
    };
    for (const [folder, kinds] of Object.entries(folders))
      for (const kind of kinds)
        this.load.svg(kind, `${folder}/${kind}.svg`, TEXTURE_SIZE);
  }

  create() {
    setUpGame(this.world);

    this.cameras.main.setScroll(-ROUND_TRACK.width, -BANNER_HEIGHT);
    const land = this.add.graphics();
    const highlights = this.add.graphics();
    renderResources(this.world, this);
    const hud = createHud(this);
    const track = createRoundTrack(this);

    const act = (change: () => void) => {
      if (!this.awaitsPlayer) return;
      change();
      refresh();
    };

    const menu = createMusterMenu(this, (kind) =>
      act(() => musterUnit(this.world, kind)),
    );
    const picker = createHeroPicker(
      this,
      "Recruit a Hero",
      (hero) => act(() => recruitHero(this.world, hero)),
    );
    const roster = createHeroPicker(this, "Heroes Roster");
    const toggleRoster = () => {
      this.world.isRosterOpen = !this.world.isRosterOpen;
      renderHeroRoster(this.world, roster);
    };
    const results = createBidResults(this, () =>
      act(() => endTurn(this.world)),
    );
    const banner = createBanner(this);

    const takeTurn = () => {
      const controller = activeController(this.world);
      this.awaitsPlayer = controller === "human";
      if (controller !== "computer") return;
      const delay = COMPUTER_STEP_DELAY[this.world.phase];
      this.time.delayedCall(delay, () => {
        playComputerStep(this.world);
        refresh();
      });
    };

    const refresh = () => {
      renderTerritories(this.world, land);
      renderHighlights(this.world, highlights);
      renderPieces(this.world, this, this.sprites);
      renderRivalHeroes(this.world, this, this.shadows);
      renderHiddenOrders(
        this.world,
        this,
        this.backs,
        this.sprites,
      );
      renderOrders(this.world, this, this.sprites);
      renderSwords(this.world, this, this.swords);
      renderMusterMenu(this.world, menu, this.sprites);
      renderBidResults(this.world, results);
      renderHeroPicker(this.world, picker);
      renderHeroRoster(this.world, roster);
      renderRoundTrack(this.world, this, track);
      renderHud(this.world, hud);
      this.children.queueDepthSort();
      announceTurn(this.world);
      if (this.world.announcements.length > 0)
        this.awaitsPlayer = false;
      playAnnouncements(
        this.world,
        this,
        banner,
        [this.backs, this.sprites],
        hud,
      ).then(takeTurn);
    };
    handleInput(this, this.world, hud, act, toggleRoster);
    handleHover(this, this.world);
    refresh();
  }
}
