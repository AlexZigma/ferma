import { getPlantConfig } from "../../data/plants";
import { ensureRoom } from "../economy/storage";
import type { GameStore } from "../../state/GameStore";
import type { WorldBuilding } from "../../state/types";

export function getPlantStage(b: WorldBuilding): "growing" | "ripe" {
  const p = getPlantConfig(b.configId);
  const ripe = p && b.plantedAt && Date.now() - b.plantedAt >= p.timeSec * 1000;
  return ripe ? "ripe" : "growing";
}

export function harvestPlant(this: GameStore, id: string): void {
  const b = this.buildings.find((x) => x.id === id);
  const p = b && getPlantConfig(b.configId);
  if (!b || !p || getPlantStage(b) !== "ripe") return;
  if (!ensureRoom(this, p.amount)) return;
  this.inventory[p.itemId] = (this.inventory[p.itemId] ?? 0) + p.amount;
  this.xp += p.xp;
  b.plantedAt = Date.now(); // новый цикл
  this.commit();
}
