import { getBuildingConfig } from "../../data/buildings";
import type { GameStore } from "../../state/GameStore";
import type { WorldBuilding } from "../../state/types";
import { removeFromQueue } from "../actionQueue";

export function startPlacement(this: GameStore, configId: string): boolean {
  const cfg = getBuildingConfig(configId);
  if (!cfg || this.gold < cfg.costGold) return false;
  this.placement = { configId };
  this.selectedSeed = null;
  this.brush = null;
  this.emit();
  return true;
}

export function cancelPlacement(this: GameStore): void {
  if (!this.placement && !this.brush) return;
  this.placement = null;
  this.brush = null;

  this.emit();
}

export function selectSeed(this: GameStore, cropId: string | null): void {
  this.selectedSeed = cropId;
  if (cropId) this.placement = null;
  this.brush = null;
  this.emit();
}

export function canPlaceAt(
  this: GameStore,
  configId: string,
  gx: number,
  gy: number,
  mapSize: number,
): boolean {
  const cfg = getBuildingConfig(configId);
  if (!cfg || gx < 0 || gy < 0) return false;
  if (gx + cfg.width > mapSize || gy + cfg.height > mapSize) return false;
  const need = cfg.surface ?? "grass";
  for (let x = gx; x < gx + cfg.width; x++)
    for (let y = gy; y < gy + cfg.height; y++)
      if ((this.surfaces[`${x},${y}`] ?? "grass") !== need) return false;
  return !this.buildings.some((b) => {
    const bc = getBuildingConfig(b.configId);
    if (!bc) return false;
    return (
      gx < b.gx + bc.width &&
      gx + cfg.width > b.gx &&
      gy < b.gy + bc.height &&
      gy + cfg.height > b.gy
    );
  });
}

export function tryPlaceAt(
  this: GameStore,
  gx: number,
  gy: number,
  mapSize: number,
): boolean {
  if (!this.placement) return false;
  const cfg = getBuildingConfig(this.placement.configId);
  if (!cfg || !this.canPlaceAt(cfg.id, gx, gy, mapSize)) return false;
  if (this.gold < cfg.costGold) return false;
  this.gold -= cfg.costGold;
  const b: WorldBuilding = {
    id: `b_${this.nextId++}`,
    configId: cfg.id,
    gx,
    gy,
  };
  if (cfg.kind === "plot") b.stage = "unplowed";
  if (cfg.kind === "plant") b.plantedAt = Date.now();
  this.buildings.push(b);
  if (this.gold < cfg.costGold) this.placement = null;
  this.commit();
  return true;
}

export function removeBuilding(this: GameStore, id: string): void {
  const idx = this.buildings.findIndex((b) => b.id === id);
  if (idx === -1) return;
  this.buildings.splice(idx, 1);
  this.commit();
}

export function getRefund(configId: string): number {
  return Math.floor((getBuildingConfig(configId)?.costGold ?? 0) / 2);
}

export function sellBuilding(this: GameStore, id: string): void {
  const b = this.buildings.find((x) => x.id === id);
  if (!b) return;
  this.gold += getRefund(b.configId);
  removeFromQueue(id);
  this.removeBuilding(id); // удаляет, сохраняет и обновляет UI
}
