import { getBuildingConfig } from "../data/buildings";
import type { GameStore } from "../state/GameStore";
import type { WorldBuilding } from "../state/types";
import { getAnimalStage } from "../systems/AnimalSystem";
import { getFactoryStage } from "../systems/FactorySystem";
import { getPlotStage } from "../systems/PlotSystem";
import type { Panels } from "./panels";

export function handleBuildingClick(
  b: WorldBuilding,
  store: GameStore,
  ui: Panels,
): void {
  const kind = getBuildingConfig(b.configId)?.kind;
  if (kind === "plot") handlePlotClick(b, store, ui);
  else if (kind === "factory") handleFactoryClick(b, store, ui);
  else if (kind === "pen") handlePenClick(b, store, ui);
  else if (kind === "plant") store.harvestPlant(b.id);
}

function handlePlotClick(b: WorldBuilding, store: GameStore, ui: Panels): void {
  const stage = getPlotStage(b);
  if (stage === "unplowed") {
    store.plowPlot(b.id);
  } else if (stage === "plowed") {
    if (store.selectedSeed) store.plantSeed(b.id, store.selectedSeed);
    else ui.shop.open();
  } else if (stage === "ready") {
    store.harvestPlot(b.id);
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
    store.collectCraft(b.id);
  }
}

function handlePenClick(b: WorldBuilding, store: GameStore, ui: Panels): void {
  const stage = getAnimalStage(b);
  if (stage === "empty") {
    ui.shop.close();
    ui.recipePanel.close();
    ui.animalPanel.openFor(b.id, b.configId);
  } else if (stage === "hungry") {
    store.feedAnimal(b.id);
  } else if (stage === "ready") {
    store.collectAnimal(b.id);
  }
}
