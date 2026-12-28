import { getAnimalConfig } from "../../data/animals";
import { getBuildingConfig } from "../../data/buildings";
import type { GameStore } from "../../state/GameStore";
import { ensureRoom } from "../economy/storage";

export function buyAnimal(
  this: GameStore,
  buildingId: string,
  animalId: string,
): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b) return false;
  const penCfg = getBuildingConfig(b.configId);
  if (!penCfg || penCfg.kind !== "pen") return false;
  if (b.animalId) return false;
  const animal = getAnimalConfig(animalId);
  if (!animal || animal.penId !== b.configId) return false;
  if (this.gold < animal.costGold) return false;
  this.gold -= animal.costGold;
  b.animalId = animalId;
  b.fedAt = undefined;
  this.commit();
  return true;
}

export function feedAnimal(this: GameStore, buildingId: string): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b || !b.animalId) return false;
  if (b.fedAt) return false;
  const animal = getAnimalConfig(b.animalId);
  if (!animal) return false;
  const req: Record<string, number> = {
    [animal.feedItemId]: animal.feedAmount,
  };
  if (!this.hasItems(req)) return false;
  const left = (this.inventory[animal.feedItemId] ?? 0) - animal.feedAmount;
  if (left <= 0) delete this.inventory[animal.feedItemId];
  else this.inventory[animal.feedItemId] = left;
  b.fedAt = Date.now();
  this.commit();
  return true;
}

export function collectAnimal(this: GameStore, buildingId: string): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b || !b.animalId || !b.fedAt) return false;
  const animal = getAnimalConfig(b.animalId);
  if (!animal) return false;
  if ((Date.now() - b.fedAt) / 1000 < animal.produceTimeSec) return false;
  if (!ensureRoom(this, animal.productAmount)) return false;
  this.inventory[animal.productItemId] =
    (this.inventory[animal.productItemId] ?? 0) + animal.productAmount;
  b.fedAt = undefined;
  this.commit();
  return true;
}
