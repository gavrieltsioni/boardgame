import type { Scene } from "phaser";
import {
  HOME_CASTLE_SIZE,
  RESOURCE_SIZE,
  RESOURCE_SPACING,
} from "../config";
import { resourcesAt } from "../ecs/queries";
import type { World } from "../ecs/world";
import { explain, ICONS } from "../graphics/describeIcon";
import type { Point } from "../map/geometry";

export const renderResources = (
  world: World,
  scene: Scene,
) => {
  const { spots } = world;
  const addIcon = (
    { x, y }: Point,
    icon: keyof typeof ICONS,
    size: number,
  ) =>
    explain(
      scene.add.image(x, y, icon).setDisplaySize(size, size),
      ICONS[icon],
    );
  for (const [territory, { resource }] of spots) {
    const kinds = resourcesAt(world, territory);
    const middle = (kinds.length - 1) / 2;
    kinds.forEach((kind, index) => {
      const x = resource.x + (index - middle) * RESOURCE_SPACING;
      addIcon({ x, y: resource.y }, kind, RESOURCE_SIZE);
    });
  }
  for (const { homeCastle } of spots.values())
    if (homeCastle)
      addIcon(homeCastle, "home-castle", HOME_CASTLE_SIZE);
};
