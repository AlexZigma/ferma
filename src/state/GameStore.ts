import { BUILDINGS } from "../data/buildings";
import { BASE_MAP_SIZE } from "../data/map";
import { clearQueue } from "../systems/actionQueue";
import { resetFarmer } from "../systems/farmer/farmer";
import * as animalActions from "../systems/animals/animalActions";
import * as economy from "../systems/economy/economy";
import * as factoryActions from "../systems/factories/factoryActions";
import * as placement from "../systems/field/placement";
import { harvestPlant } from "../systems/plants/PlantSystem";
import * as plotActions from "../systems/plots/plotActions";
import { paint, startBrush } from "../systems/field/surfacePaint";
import { loadFromStorage, saveToStorage } from "./SaveCodec";
import { createStartBuildings } from "./startLayout";
import { PlacementState, StoredPlotStage, WorldBuilding } from "./types";

export type { PlacementState, StoredPlotStage, WorldBuilding };

export type StoreListener = () => void;

export class GameStore {
  gold = 1000;
  rubies = 0;
  xp = 0;
  mapSize = BASE_MAP_SIZE;
  inventory: Record<string, number> = {};
  buildings: WorldBuilding[] = [];
  placement: PlacementState | null = null;
  selectedSeed: string | null = null;
  surfaces: Record<string, string> = {};
  brush: string | null = null;
  startBrush = startBrush;
  paint = paint;

  private listeners = new Set<StoreListener>();
  nextId = 1;

  addGold = economy.addGold;
  spendGold = economy.spendGold;
  addItem = economy.addItem;
  hasItems = economy.hasItems;
  sellItem = economy.sellItem;
  sellAll = economy.sellAll;
  topUpRubies = economy.topUpRubies;
  expandMap = economy.expandMap;
  startPlacement = placement.startPlacement;
  cancelPlacement = placement.cancelPlacement;
  selectSeed = placement.selectSeed;
  canPlaceAt = placement.canPlaceAt;
  tryPlaceAt = placement.tryPlaceAt;
  removeBuilding = placement.removeBuilding;
  sellBuilding = placement.sellBuilding;
  plowPlot = plotActions.plowPlot;
  plantSeed = plotActions.plantSeed;
  harvestPlot = plotActions.harvestPlot;
  startCraft = factoryActions.startCraft;
  collectCraft = factoryActions.collectCraft;
  buyAnimal = animalActions.buyAnimal;
  feedAnimal = animalActions.feedAnimal;
  collectAnimal = animalActions.collectAnimal;
  harvestPlant = harvestPlant;

  constructor() {
    const loaded = loadFromStorage();
    if (!loaded) {
      this.placeStartBuildings();
      return;
    }
    if (loaded.surfaces) this.surfaces = loaded.surfaces;

    if (typeof loaded.gold === "number") this.gold = loaded.gold;
    if (typeof loaded.rubies === "number") this.rubies = loaded.rubies;
    if (typeof loaded.mapSize === "number") this.mapSize = loaded.mapSize;
    if (typeof loaded.xp === "number") this.xp = loaded.xp;
    if (loaded.inventory) this.inventory = loaded.inventory;
    if (Array.isArray(loaded.buildings)) this.buildings = loaded.buildings;
    if (this.buildings.length) {
      const maxId = Math.max(
        ...this.buildings.map((b) => {
          const m = /^b_(\d+)$/.exec(b.id);
          return m ? Number(m[1]) : 0;
        }),
      );
      this.nextId = maxId + 1;
    }
  }

  private placeStartBuildings(): void {
    this.buildings = createStartBuildings(this.mapSize);
    this.nextId = this.buildings.length + 1;
  }

  subscribe(l: StoreListener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  emit(): void {
    for (const l of this.listeners) l();
  }

  commit(): void {
    saveToStorage({
      gold: this.gold,
      rubies: this.rubies,
      xp: this.xp,
      mapSize: this.mapSize,
      inventory: this.inventory,
      buildings: this.buildings,
      surfaces: this.surfaces,
    });
    this.emit();
  }

  reset(): void {
    this.gold = 1000;
    this.rubies = 0;
    clearQueue();
    resetFarmer();
    this.xp = 0;
    this.mapSize = BASE_MAP_SIZE;
    this.inventory = {};
    this.buildings = [];
    this.placement = null;
    this.selectedSeed = null;
    this.placeStartBuildings();
    this.surfaces = {};
    this.brush = null;
    this.commit();
  }
}

export { BUILDINGS };
