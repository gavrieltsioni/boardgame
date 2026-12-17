import type { GameObjects, Scene, Types } from "phaser";
import {
  BANNER,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  TEAM_COLORS,
} from "../config";
import type { Announcement } from "../ecs/world";
import { addText } from "./addText";

const { height, fontSize, iconSize, landingSize } = BANNER;
const X = MAP.width / 2;
const Y = MAP.height / 2;

export type Banner = ReturnType<typeof createBanner>;

export const createBanner = (scene: Scene) => {
  const strip = scene.add
    .rectangle(X, Y, MAP.width, height, PANEL_COLOR, 0.9);
  const title = addText(scene, X, Y, "", fontSize).setStroke(
    `#${HIGHLIGHT_COLOR.toString(16)}`,
    8,
  );
  const icon = scene.add.image(X, Y, "gold");
  for (const part of [strip, title, icon])
    part.setDepth(1).setAlpha(0);
  return { strip, title, icon };
};

const animate = (
  { tweens }: Scene,
  config: Types.Tweens.TweenBuilderConfig,
) =>
  new Promise<void>((resolve) => {
    tweens.add({ ...config, onComplete: () => resolve() });
  });

const fillBanner = (
  { title, icon }: Banner,
  { text, team, piece }: Announcement,
  hasIcon: boolean,
) => {
  const color = TEAM_COLORS[team];
  title
    .setText(text)
    .setColor(`#${color.toString(16)}`)
    .setX(hasIcon ? X + iconSize / 2 : X);
  icon
    .setTexture(piece ?? "gold")
    .setTint(piece ? color : HIGHLIGHT_COLOR)
    .setDisplaySize(iconSize, iconSize)
    .setPosition(title.x - (title.width + iconSize) / 2 - 12, Y);
};

export const showBanner = async (
  scene: Scene,
  banner: Banner,
  announcement: Announcement,
  destination?: GameObjects.Components.Transform,
) => {
  const { strip, title, icon } = banner;
  const { fade, hold, flight } = BANNER;
  const parts = [strip, title];
  fillBanner(banner, announcement, destination !== undefined);
  await animate(scene, {
    targets: destination ? [...parts, icon] : parts,
    alpha: 1,
    duration: fade,
    completeDelay: hold,
  });
  const leaving = animate(scene, {
    targets: parts,
    alpha: 0,
    duration: fade,
  });
  if (destination)
    await animate(scene, {
      targets: icon,
      x: destination.x,
      y: destination.y,
      displayWidth: landingSize,
      displayHeight: landingSize,
      duration: flight,
      ease: "Sine.easeInOut",
    });
  await leaving;
  icon.setAlpha(0);
};
