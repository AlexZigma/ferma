import { getBuildingConfig } from "../../data/buildings";
import { FARMER_ACTIONS, FarmerAnim } from "../../data/farmer";
import type { WorldBuilding } from "../../state/types";
import { currentAction } from "../actionQueue";

let pos: { gx: number; gy: number } | null = null;
let anim: FarmerAnim = "idle";
let startedAt = 0;
let lastKey = "";

export function updateFarmer(buildings: WorldBuilding[]): void {
  const a = currentAction();
  const next = a ? FARMER_ACTIONS[a.type] : undefined;
  const key = a && next ? `${a.type}:${a.buildingId}` : "";
  if (key === lastKey) return;
  lastKey = key;
  anim = next ?? "idle";
  startedAt = Date.now();
  if (!a || !next) return;
  const b = buildings.find((x) => x.id === a.buildingId);
  const cfg = b && getBuildingConfig(b.configId);
  if (b && cfg) pos = { gx: b.gx + cfg.width + 0.4, gy: b.gy + cfg.height / 2 };
}

export function getFarmer(mapSize: number) {
  const at = pos ?? { gx: mapSize / 2, gy: mapSize / 2 };
  return { ...at, anim, startedAt };
}

export function resetFarmer(): void {
  pos = null;
  anim = "idle";
  lastKey = "";
}