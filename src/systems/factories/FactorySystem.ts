import { BuildingConfig } from "../../data/buildings";
import { getRecipeConfig } from "../../data/recipes";
import { WorldBuilding } from "../../state/types";

export type FactoryStage = "idle" | "crafting" | "ready";

export function getFactoryStage(b: WorldBuilding): FactoryStage {
  if (!b.recipeId || !b.craftStartedAt) return "idle";
  const recipe = getRecipeConfig(b.recipeId);
  if (!recipe) return "idle";
  const elapsed = (Date.now() - b.craftStartedAt) / 1000;
  if (elapsed >= recipe.timeSec) return "ready";
  return "crafting";
}

export function getFactoryVisualConfig(
  stage: FactoryStage,
  base: BuildingConfig,
): BuildingConfig {
  switch (stage) {
    case "idle":
      return base;
    case "crafting":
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

export function getFactoryHint(
  stage: FactoryStage,
): { icon: string; label: string } | null {
  switch (stage) {
    case "idle":
      return { icon: "🔨", label: "Крафтить" };
    case "crafting":
      return null;
    case "ready":
      return { icon: "📦", label: "Собрать" };
  }
}
