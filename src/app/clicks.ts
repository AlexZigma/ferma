import { getBuildingConfig } from "../data/buildings";
import type { GameStore } from "../state/GameStore";
import type { WorldBuilding } from "../state/types";
import { enqueue, queuePosition } from "../systems/actionQueue";
import { getAnimalStage } from "../systems/animals/AnimalSystem";
import { getFactoryStage } from "../systems/factories/FactorySystem";
import { getPlotStage } from "../systems/plots/PlotSystem";
import type { Panels } from "./panels";
import { getPlantStage } from "../systems/plants/PlantSystem";

const CLICKS = {
  plot: handlePlotClick,
  factory: handleFactoryClick,
  pen: handlePenClick,
  plant: (b: WorldBuilding, store: GameStore) =>
    getPlantStage(b) === "ripe" ? enqueue("harvest", b.id, () => store.harvestPlant(b.id)) : undefined,
};

export function handleBuildingClick(
  b: WorldBuilding,
  store: GameStore,
  ui: Panels,
): void {
  if (queuePosition(b.id) >= 0) return;
  const kind = getBuildingConfig(b.configId)?.kind;
  if (kind && kind in CLICKS) CLICKS[kind as keyof typeof CLICKS](b, store, ui);
}

function handlePlotClick(b: WorldBuilding, store: GameStore, ui: Panels): void {
  const stage = getPlotStage(b);
  const seed = store.selectedSeed;
  if (stage === "unplowed") enqueue("plow", b.id, () => store.plowPlot(b.id));
  else if (stage === "ready")
    enqueue("harvest", b.id, () => store.harvestPlot(b.id));
  else if (stage === "plowed") {
    if (seed) enqueue("plant", b.id, () => store.plantSeed(b.id, seed));
    else ui.shop.open();
  }
}

function handleFactoryClick(
  b: WorldBuilding,
  store: GameStore,
  ui: Panels,
): void {
  const stage = getFactoryStage(b);
  if (stage === "idle") {
    ui.shop.close();
    ui.animalPanel.close();
    ui.recipePanel.openFor(b.id, b.configId);
  } else if (stage === "ready") {
    enqueue("collect", b.id, () => store.collectCraft(b.id));
  }
}

function handlePenClick(b: WorldBuilding, store: GameStore, ui: Panels): void {
  const stage = getAnimalStage(b);
  if (stage === "empty") {
    ui.shop.close();
    ui.recipePanel.close();
    ui.animalPanel.openFor(b.id, b.configId);
  } else if (stage === "hungry") {
    enqueue("feed", b.id, () => store.feedAnimal(b.id));
  } else if (stage === "ready") {
    enqueue("collect", b.id, () => store.collectAnimal(b.id));
  }
}
