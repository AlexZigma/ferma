import { getAnimalConfig } from "../../data/animals";
import { BuildingConfig } from "../../data/buildings";
import { WorldBuilding } from "../../state/types";

export type AnimalStage = "empty" | "hungry" | "producing" | "ready";

export function getAnimalStage(b: WorldBuilding): AnimalStage {
  if (!b.animalId) return "empty";
  if (!b.fedAt) return "hungry";
  const animal = getAnimalConfig(b.animalId);
  if (!animal) return "hungry";
  const elapsed = (Date.now() - b.fedAt) / 1000;
  if (elapsed >= animal.produceTimeSec) return "ready";
  return "producing";
}

export function getAnimalVisualConfig(
  stage: AnimalStage,
  base: BuildingConfig,
): BuildingConfig {
  switch (stage) {
    case "empty":
      return base;
    case "hungry":
      return {
        ...base,
        topColor: "#b0a080",
        sideColor: "#8a7a5c",
        sideColorDark: "#5c5038",
      };
    case "producing":
      return {
        ...base,
        topColor: "#6a8aa8",
        sideColor: "#4a6a88",
        sideColorDark: "#2e4a66",
      };
    case "ready":
      return {
        ...base,
        topColor: "#e8c040",
        sideColor: "#c09828",
        sideColorDark: "#806014",
      };
  }
}

export function getAnimalHint(
  stage: AnimalStage,
): { icon: string; label: string } | null {
  switch (stage) {
    case "empty":
      return { icon: "🐾", label: "Купить животное" };
    case "hungry":
      return { icon: "🌾", label: "Покормить" };
    case "producing":
      return null;
    case "ready":
      return { icon: "📦", label: "Собрать" };
  }
}
