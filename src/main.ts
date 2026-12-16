import { AUTO, Game, Scale } from "phaser";
import { OCEAN_COLOR, SCREEN } from "./config";
import { MapScene } from "./scenes/MapScene";

new Game({
  type: AUTO,
  ...SCREEN,
  backgroundColor: OCEAN_COLOR,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: MapScene,
});
