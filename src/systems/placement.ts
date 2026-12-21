import { getBuildingConfig } from "../data/buildings";
import type { WorldBuilding } from "../state/types";
import type { GameStore } from "../state/GameStore";

export function startPlacement(this: GameStore, configId: string): boolean {
  const cfg = getBuildingConfig(configId);
  if (!cfg || this.gold < cfg.costGold) return false;
  this.placement = { configId };
  this.selectedSeed = null;
  this.emit();
  return true;
}

export function cancelPlacement(this: GameStore): void {
  if (!this.placement) return;
  this.placement = null;
  this.emit();
}

export function selectSeed(this: GameStore, cropId: string | null): void {
  this.selectedSeed = cropId;
  if (cropId) this.placement = null;
  this.emit();
}

export function canPlaceAt(this: GameStore, configId: string,
  gx: number,
  gy: number,
  mapSize: number,
): boolean {
  const cfg = getBuildingConfig(configId);
  if (!cfg || gx < 0 || gy < 0) return false;
  if (gx + cfg.width > mapSize || gy + cfg.height > mapSize) return false;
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

export function tryPlaceAt(this: GameStore, gx: number, gy: number, mapSize: number): boolean {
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
  this.buildings.push(b);
  this.placement = null;
  this.commit();
  return true;
}

export function removeBuilding(this: GameStore, id: string): void {
  const idx = this.buildings.findIndex((b) => b.id === id);
  if (idx === -1) return;
  this.buildings.splice(idx, 1);
  this.commit();
}
