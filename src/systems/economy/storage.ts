import { getBuildingConfig } from "../../data/buildings";
import type { GameStore } from "../../state/GameStore";

export function getCapacity(store: GameStore): number {
  const barns = store.buildings.filter(
    (b) => getBuildingConfig(b.configId)?.kind === "storage",
  );
  return 200 + barns.length * 200;
}

export function getUsed(store: GameStore): number {
  return Object.values(store.inventory).reduce((sum, n) => sum + n, 0);
}

export function ensureRoom(store: GameStore, amount: number): boolean {
  if (getUsed(store) + amount <= getCapacity(store)) return true;
  alert("Склад полон: продайте что-нибудь или постройте ангар.");
  return false;
}
