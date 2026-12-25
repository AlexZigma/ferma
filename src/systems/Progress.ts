import { getAnimalConfig } from "../data/animals";
import { getCropConfig } from "../data/crops";
import { getRecipeConfig } from "../data/recipes";
import { WorldBuilding } from "../state/types";

/** Доля готовности (может быть > 1) или null, если таймер не идёт. */
export function getProgress(b: WorldBuilding): number | null {
  let start: number | undefined;
  let duration: number | undefined;
  if (b.stage === "planted" && b.cropId) {
    start = b.plantedAt;
    duration = getCropConfig(b.cropId)?.growTimeSec;
  } else if (b.recipeId) {
    start = b.craftStartedAt;
    duration = getRecipeConfig(b.recipeId)?.timeSec;
  } else if (b.animalId) {
    start = b.fedAt;
    duration = getAnimalConfig(b.animalId)?.produceTimeSec;
  }
  if (!start || !duration) return null;
  return (Date.now() - start) / 1000 / duration;
}

/** Подпись оставшегося времени, например "6 ч 59 мин". */
export function formatLeft(b: WorldBuilding, progress: number): string {
  const duration = b.cropId
    ? getCropConfig(b.cropId)?.growTimeSec
    : b.recipeId
      ? getRecipeConfig(b.recipeId)?.timeSec
      : b.animalId
        ? getAnimalConfig(b.animalId)?.produceTimeSec
        : 0;
  const s = Math.ceil((duration ?? 0) * (1 - progress));
  if (s >= 3600)
    return `${Math.floor(s / 3600)} ч ${Math.floor((s % 3600) / 60)} мин`;
  if (s >= 60) return `${Math.floor(s / 60)} мин ${s % 60} с`;
  return `${s} с`;
}

export function countReady(buildings: WorldBuilding[]): number {
  return buildings.filter((b) => (getProgress(b) ?? 0) >= 1).length;
}
