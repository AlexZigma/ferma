import { getBuildingConfig } from "../data/buildings";
import type { WorldBuilding } from "../state/types";
import { KINDS, Timer } from "./kinds";

function getTimer(b: WorldBuilding): Timer | null {
  const kind = getBuildingConfig(b.configId)?.kind;
  return (kind && KINDS[kind]?.timer(b)) || null;
}

export function getProgress(b: WorldBuilding): number | null {
  const t = getTimer(b);
  return t ? (Date.now() - t.start) / 1000 / t.sec : null;
}

export function formatLeft(b: WorldBuilding, progress: number): string {
  const s = Math.ceil((getTimer(b)?.sec ?? 0) * (1 - progress));
  if (s >= 3600)
    return `${Math.floor(s / 3600)} ч ${Math.floor((s % 3600) / 60)} мин`;
  if (s >= 60) return `${Math.floor(s / 60)} мин ${s % 60} с`;
  return `${s} с`;
}

export const countReady = (buildings: WorldBuilding[]): number =>
  buildings.filter((b) => (getProgress(b) ?? 0) >= 1).length;
