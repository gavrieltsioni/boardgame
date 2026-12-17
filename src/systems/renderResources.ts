import type { Scene } from "phaser";
import { HOME_CASTLE_SIZE, RESOURCE_SIZE } from "../config";
import type { World } from "../ecs/world";
import { explain, ICONS } from "../graphics/describeIcon";
import type { Point } from "../map/geometry";

export const renderResources = (
  { resources, spots }: World,
  scene: Scene,
) => {
  const addIcon = (
    { x, y }: Point,
    icon: keyof typeof ICONS,
    size: number,
  ) =>
    explain(
      scene.add.image(x, y, icon).setDisplaySize(size, size),
      ICONS[icon],
    );
  for (const [territory, kind] of resources)
    addIcon(spots.get(territory)!.resource, kind, RESOURCE_SIZE);
  for (const { homeCastle } of spots.values())
    if (homeCastle)
      addIcon(homeCastle, "home-castle", HOME_CASTLE_SIZE);
};
