import { AUTO, Game, Scale } from "phaser";
import { MAP, OCEAN_COLOR } from "./config";
import { MapScene } from "./scenes/MapScene";

new Game({
  type: AUTO,
  width: MAP.width,
  height: MAP.height,
  backgroundColor: OCEAN_COLOR,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: MapScene,
});
