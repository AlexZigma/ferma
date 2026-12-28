import { BuildingConfig } from "../../data/buildings";
import { getCropConfig } from "../../data/crops";
import { WorldBuilding } from "../../state/GameStore";

export type PlotVisualStage =
  | "unplowed"
  | "plowed"
  | "planted"
  | "growing"
  | "ready";

/** Вычисляет визуальную стадию грядки с учётом времени. */
export function getPlotStage(b: WorldBuilding): PlotVisualStage {
  if (b.configId !== "plot") return "unplowed";
  const stage = b.stage ?? "unplowed";
  if (stage === "unplowed" || stage === "plowed") return stage;
  if (stage === "planted" && b.cropId && b.plantedAt) {
    const cfg = getCropConfig(b.cropId);
    if (!cfg) return "planted";
    const elapsed = (Date.now() - b.plantedAt) / 1000;
    if (elapsed >= cfg.growTimeSec) return "ready";
    if (elapsed >= cfg.growTimeSec / 3) return "growing";
    return "planted";
  }
  return "unplowed";
}

/** Цвета + высота грядки для каждой стадии. */
export function getPlotVisualConfig(
  stage: PlotVisualStage,
  base: BuildingConfig,
): BuildingConfig {
  switch (stage) {
    case "unplowed":
      return {
        ...base,
        topColor: "#7a5a3a",
        sideColor: "#5a3e22",
        sideColorDark: "#3e2a17",
        visualHeight: 4,
      };
    case "plowed":
      return {
        ...base,
        topColor: "#4a3520",
        sideColor: "#332415",
        sideColorDark: "#1f1409",
        visualHeight: 5,
      };
    case "planted":
      return {
        ...base,
        topColor: "#3e6a3a",
        sideColor: "#2a4a2a",
        sideColorDark: "#1c321c",
        visualHeight: 10,
      };
    case "growing":
      return {
        ...base,
        topColor: "#5a9a4a",
        sideColor: "#3e7a32",
        sideColorDark: "#2a5522",
        visualHeight: 14,
      };
    case "ready":
      return {
        ...base,
        topColor: "#e8c040",
        sideColor: "#c09828",
        sideColorDark: "#806014",
        visualHeight: 16,
      };
  }
}

/** Иконка + подпись действия при наведении. */
export function getPlotHint(
  stage: PlotVisualStage,
  hasSeed: boolean,
): { icon: string; label: string } | null {
  switch (stage) {
    case "unplowed":
      return { icon: "🟫", label: "Распахать" };
    case "plowed":
      return hasSeed
        ? { icon: "🌱", label: "Посадить" }
        : { icon: "🌱", label: "Выбрать семя" };
    case "ready":
      return { icon: "📦", label: "Собрать" };
    default:
      return null;
  }
}
