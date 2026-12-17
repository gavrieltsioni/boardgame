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

type Counter = GameObjects.Text | GameObjects.Arc;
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
  { text, team, icon: image, tint }: Announcement,
) => {
  title
    .setText(text)
    .setColor(`#${TEAM_COLORS[team].toString(16)}`)
    .setX(image ? X + iconSize / 2 : X);
  icon
    .setTexture(image ?? "gold")
    .setTint(tint ?? HIGHLIGHT_COLOR)
    .setDisplaySize(iconSize, iconSize)
    .setPosition(title.x - (title.width + iconSize) / 2 - 12, Y);
};

export const showBanner = async (
  scene: Scene,
  banner: Banner,
  announcement: Announcement,
  destination?: GameObjects.Container | Counter,
) => {
  const { strip, title, icon } = banner;
  const { isTurn, isBrief } = announcement;
  const { fade, hold, briefHold, flight } = BANNER;
  const parts = isTurn ? [strip, title] : [title];
  fillBanner(banner, announcement);
  await animate(scene, {
    targets: destination ? [...parts, icon] : parts,
    alpha: 1,
    duration: fade,
    completeDelay: isBrief ? briefHold : hold,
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
      alpha: destination.alpha,
      displayWidth: landingSize,
      displayHeight: landingSize,
      duration: flight,
      ease: "Sine.easeInOut",
    });
  await leaving;
  icon.setAlpha(0);
};
