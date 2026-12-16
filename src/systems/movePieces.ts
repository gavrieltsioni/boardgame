import type { Entity, World } from "../ecs/world";

export const pieceAt = ({ locations }: World, territory?: Entity) =>
  [...locations.keys()].find(
    (piece) => locations.get(piece) === territory,
  );

export const destinations = (world: World): Entity[] => {
  if (world.selected === undefined) return [];
  const origin = world.locations.get(world.selected)!;
  return [...world.territories.get(origin)!].filter(
    (territory) => pieceAt(world, territory) === undefined,
  );
};

export const activateTerritory = (
  world: World,
  territory?: Entity,
) => {
  const { selected } = world;
  const destination = destinations(world).find(
    (candidate) => candidate === territory,
  );
  const piece = pieceAt(world, territory);
  if (selected !== undefined && destination !== undefined)
    world.locations.set(selected, destination);
  world.selected = piece === selected ? undefined : piece;
};
