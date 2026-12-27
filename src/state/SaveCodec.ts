import type { WorldBuilding } from "./types";

export interface SaveData {
  gold: number;
  rubies: number;
  xp: number;
  mapSize: number;
  inventory: Record<string, number>;
  buildings: WorldBuilding[];
  surfaces?: Record<string, string>;
}

const STORAGE_KEY = "farmandia.save.v1";

export function saveToStorage(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota / private mode
  }
}

export function loadFromStorage(): Partial<SaveData> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<SaveData>;
  } catch {
    return null;
  }
}
