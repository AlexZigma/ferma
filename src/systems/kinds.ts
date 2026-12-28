import { getAnimalConfig } from "../data/animals";
import type { BuildingKind } from "../data/buildings";
import { getCropConfig } from "../data/crops";
import { getPlantConfig } from "../data/plants";
import { getRecipeConfig } from "../data/recipes";
import type { WorldBuilding } from "../state/types";
import { getAnimalStage } from "./animals/AnimalSystem";
import { getFactoryStage } from "./factories/FactorySystem";
import { getPlotStage } from "./plots/PlotSystem";

export interface Timer {
  start: number;
  sec: number;
}

interface Kind {
  spriteStage: (b: WorldBuilding) => string;
  timer: (b: WorldBuilding) => Timer | null;
}

const timer = (start?: number, sec?: number): Timer | null =>
  start && sec ? { start, sec } : null;

export const KINDS: Partial<Record<BuildingKind, Kind>> = {
  plot: {
    spriteStage: (b) => (b.cropId ? "plowed" : getPlotStage(b)),
    timer: (b) =>
      b.stage === "planted" && b.cropId
        ? timer(b.plantedAt, getCropConfig(b.cropId)?.growTimeSec)
        : null,
  },
  factory: {
    spriteStage: getFactoryStage,
    timer: (b) =>
      b.recipeId
        ? timer(b.craftStartedAt, getRecipeConfig(b.recipeId)?.timeSec)
        : null,
  },
  pen: {
    spriteStage: getAnimalStage,
    timer: (b) =>
      b.animalId
        ? timer(b.fedAt, getAnimalConfig(b.animalId)?.produceTimeSec)
        : null,
  },
  plant: {
    spriteStage: () => "",
    timer: (b) => timer(b.plantedAt, getPlantConfig(b.configId)?.timeSec),
  },
};
