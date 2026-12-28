import { getBuildingConfig } from "../data/buildings";
import { gridToWorld } from "../engine/iso";
import type { HoverHint } from "../render/HoverHint";
import type { GameStore } from "../state/GameStore";
import type { WorldBuilding } from "../state/types";
import {
  getAnimalHint,
  getAnimalStage,
  getAnimalVisualConfig,
} from "../systems/animals/AnimalSystem";
import {
  getFactoryHint,
  getFactoryStage,
  getFactoryVisualConfig,
} from "../systems/factories/FactorySystem";
import {
  getPlotHint,
  getPlotStage,
  getPlotVisualConfig,
} from "../systems/plots/PlotSystem";

export function computeHint(
  store: GameStore,
  b: WorldBuilding,
): HoverHint | null {
  const baseCfg = getBuildingConfig(b.configId);
  if (!baseCfg) return null;

  let h: { icon: string; label: string } | null = null;
  let visualHeight = baseCfg.visualHeight;

  if (baseCfg.kind === "plot") {
    const s = getPlotStage(b);
    h = getPlotHint(s, store.selectedSeed !== null);
    visualHeight = getPlotVisualConfig(s, baseCfg).visualHeight;
  } else if (baseCfg.kind === "factory") {
    const s = getFactoryStage(b);
    h = getFactoryHint(s);
    visualHeight = getFactoryVisualConfig(s, baseCfg).visualHeight;
  } else if (baseCfg.kind === "pen") {
    const s = getAnimalStage(b);
    h = getAnimalHint(s);
    visualHeight = getAnimalVisualConfig(s, baseCfg).visualHeight;
  } else {
    return null;
  }

  if (!h) return null;

  const center = gridToWorld(
    b.gx + baseCfg.width / 2,
    b.gy + baseCfg.height / 2,
  );
  return {
    worldX: center.x,
    worldY: center.y - visualHeight - 30,
    icon: h.icon,
    label: h.label,
  };
}
