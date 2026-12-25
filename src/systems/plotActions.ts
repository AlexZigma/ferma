import { getCropConfig } from "../data/crops";
import type { GameStore } from "../state/GameStore";
import { ensureRoom } from "./storage";

export function plowPlot(this: GameStore, buildingId: string): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b || b.configId !== "plot") return false;
  if ((b.stage ?? "unplowed") !== "unplowed") return false;
  b.stage = "plowed";
  this.commit();
  return true;
}

export function plantSeed(
  this: GameStore,
  buildingId: string,
  cropId: string,
): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b || b.configId !== "plot" || b.stage !== "plowed") return false;
  const cfg = getCropConfig(cropId);
  if (!cfg || this.gold < cfg.costGold) return false;
  this.gold -= cfg.costGold;
  b.stage = "planted";
  b.cropId = cropId;
  b.plantedAt = Date.now();
  this.selectedSeed = null;
  this.commit();
  return true;
}

export function harvestPlot(this: GameStore, buildingId: string): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (
    !b ||
    b.configId !== "plot" ||
    b.stage !== "planted" ||
    !b.cropId ||
    !b.plantedAt
  )
    return false;
  const cfg = getCropConfig(b.cropId);
  if (!cfg) return false;
  if ((Date.now() - b.plantedAt) / 1000 < cfg.growTimeSec) return false;
  if (!ensureRoom(this, cfg.yieldAmount)) return false;

  this.inventory[b.cropId] = (this.inventory[b.cropId] ?? 0) + cfg.yieldAmount;
  this.xp += cfg.xp;
  b.stage = "unplowed";
  b.cropId = undefined;
  b.plantedAt = undefined;
  this.commit();
  return true;
}
