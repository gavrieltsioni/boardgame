import type { Scene } from "phaser";
import { HOME_CASTLE_SIZE, RESOURCE_SIZE } from "../config";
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
  for (const [territory, { resources, homeCastle }] of spots) {
    resourcesAt(world, territory).forEach((kind, index) =>
      addIcon(resources[index], kind, RESOURCE_SIZE),
    );
    if (homeCastle)
      addIcon(homeCastle, "home-castle", HOME_CASTLE_SIZE);
  }
};
