import { AUTO, Game, Scale } from "phaser";
import {
  BANNER_HEIGHT,
  MAP,
  OCEAN_COLOR,
  SHELF_HEIGHT,
} from "./config";
import { MapScene } from "./scenes/MapScene";

new Game({
  type: AUTO,
  width: MAP.width,
  height: BANNER_HEIGHT + MAP.height + SHELF_HEIGHT,
  backgroundColor: OCEAN_COLOR,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: MapScene,
});
