import { getAnimalConfig } from "../data/animals";
import { BUILDINGS, getBuildingConfig } from "../data/buildings";
import { getCropConfig } from "../data/crops";
import { getItemConfig } from "../data/items";
import { getRecipeConfig } from "../data/recipes";
import { BASE_MAP_SIZE, getNextExpansion } from "../data/map";
import { loadFromStorage, saveToStorage } from "./SaveCodec";
import { PlacementState, StoredPlotStage, WorldBuilding } from "./types";

export type { PlacementState, StoredPlotStage, WorldBuilding };

export type StoreListener = () => void;

export class GameStore {
  gold = 1000;
  rubies = 0;
  mapSize = BASE_MAP_SIZE;
  inventory: Record<string, number> = {};
  buildings: WorldBuilding[] = [];
  placement: PlacementState | null = null;
  selectedSeed: string | null = null;

  private listeners = new Set<StoreListener>();
  private nextId = 1;

  constructor() {
    const loaded = loadFromStorage();
    if (!loaded) return;
    if (typeof loaded.gold === "number") this.gold = loaded.gold;
    if (typeof loaded.rubies === "number") this.rubies = loaded.rubies;
    if (typeof loaded.mapSize === "number") this.mapSize = loaded.mapSize;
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

  subscribe(l: StoreListener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }

  private commit(): void {
    saveToStorage({
      gold: this.gold,
      rubies: this.rubies,
      mapSize: this.mapSize,
      inventory: this.inventory,
      buildings: this.buildings,
    });
    this.emit();
  }

  addGold(n: number): void {
    this.gold += n;
    this.commit();
  }

  spendGold(n: number): boolean {
    if (this.gold < n) return false;
    this.gold -= n;
    this.commit();
    return true;
  }

  addItem(itemId: string, amount: number): void {
    this.inventory[itemId] = (this.inventory[itemId] ?? 0) + amount;
    this.commit();
  }

  hasItems(required: Record<string, number>): boolean {
    for (const [id, amt] of Object.entries(required)) {
      if ((this.inventory[id] ?? 0) < amt) return false;
    }
    return true;
  }

  /** Продать `amount` штук предмета за золото по `sellGold`. */
  sellItem(itemId: string, amount: number): boolean {
    if (amount <= 0) return false;
    const have = this.inventory[itemId] ?? 0;
    if (have < amount) return false;
    const cfg = getItemConfig(itemId);
    if (!cfg || cfg.sellGold <= 0) return false;

    const left = have - amount;
    if (left <= 0) delete this.inventory[itemId];
    else this.inventory[itemId] = left;

    this.gold += cfg.sellGold * amount;
    this.commit();
    return true;
  }

  /** Продать всё, что есть на складе этого предмета. */
  sellAll(itemId: string): boolean {
    const have = this.inventory[itemId] ?? 0;
    if (have <= 0) return false;
    return this.sellItem(itemId, have);
  }

  /**
   * Демо-пополнение рубинов. Рубины — донатная валюта,
   * в игровых механиках не начисляются. Этот метод — заглушка
   * для будущей интеграции платежей / тестирования UI.
   */
  topUpRubies(amount: number): void {
    if (amount <= 0) return;
    this.rubies += amount;
    this.commit();
  }

  expandMap(): boolean {
    const next = getNextExpansion(this.mapSize);
    if (!next || this.rubies < next.costRubies) return false;
    this.rubies -= next.costRubies;
    this.mapSize = next.size;
    this.commit();
    return true;
  }

  startPlacement(configId: string): boolean {
    const cfg = getBuildingConfig(configId);
    if (!cfg || this.gold < cfg.costGold) return false;
    this.placement = { configId };
    this.selectedSeed = null;
    this.emit();
    return true;
  }

  cancelPlacement(): void {
    if (!this.placement) return;
    this.placement = null;
    this.emit();
  }

  selectSeed(cropId: string | null): void {
    this.selectedSeed = cropId;
    if (cropId) this.placement = null;
    this.emit();
  }

  canPlaceAt(
    configId: string,
    gx: number,
    gy: number,
    mapSize: number,
  ): boolean {
    const cfg = getBuildingConfig(configId);
    if (!cfg || gx < 0 || gy < 0) return false;
    if (gx + cfg.width > mapSize || gy + cfg.height > mapSize) return false;
    return !this.buildings.some((b) => {
      const bc = getBuildingConfig(b.configId);
      if (!bc) return false;
      return (
        gx < b.gx + bc.width &&
        gx + cfg.width > b.gx &&
        gy < b.gy + bc.height &&
        gy + cfg.height > b.gy
      );
    });
  }

  tryPlaceAt(gx: number, gy: number, mapSize: number): boolean {
    if (!this.placement) return false;
    const cfg = getBuildingConfig(this.placement.configId);
    if (!cfg || !this.canPlaceAt(cfg.id, gx, gy, mapSize)) return false;
    if (this.gold < cfg.costGold) return false;
    this.gold -= cfg.costGold;
    const b: WorldBuilding = {
      id: `b_${this.nextId++}`,
      configId: cfg.id,
      gx,
      gy,
    };
    if (cfg.kind === "plot") b.stage = "unplowed";
    this.buildings.push(b);
    this.placement = null;
    this.commit();
    return true;
  }

  plowPlot(buildingId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || b.configId !== "plot") return false;
    if ((b.stage ?? "unplowed") !== "unplowed") return false;
    b.stage = "plowed";
    this.commit();
    return true;
  }

  plantSeed(buildingId: string, cropId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || b.configId !== "plot" || b.stage !== "plowed") return false;
    const cfg = getCropConfig(cropId);
    if (!cfg || this.gold < cfg.costGold) return false;
    this.gold -= cfg.costGold;
    b.stage = "planted";
    b.cropId = cropId;
    b.plantedAt = Date.now();
    this.selectedSeed = null;
    this.commit();
    return true;
  }

  harvestPlot(buildingId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (
      !b ||
      b.configId !== "plot" ||
      b.stage !== "planted" ||
      !b.cropId ||
      !b.plantedAt
    )
      return false;
    const cfg = getCropConfig(b.cropId);
    if (!cfg) return false;
    if ((Date.now() - b.plantedAt) / 1000 < cfg.growTimeSec) return false;
    this.gold += cfg.rewardGold;
    this.inventory[b.cropId] =
      (this.inventory[b.cropId] ?? 0) + cfg.yieldAmount;
    b.stage = "unplowed";
    b.cropId = undefined;
    b.plantedAt = undefined;
    this.commit();
    return true;
  }

  startCraft(buildingId: string, recipeId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || b.recipeId) return false;
    const baseCfg = getBuildingConfig(b.configId);
    if (!baseCfg || baseCfg.kind !== "factory") return false;
    const recipe = getRecipeConfig(recipeId);
    if (!recipe || recipe.factoryId !== b.configId) return false;
    const req: Record<string, number> = {};
    for (const inp of recipe.inputs)
      req[inp.itemId] = (req[inp.itemId] ?? 0) + inp.amount;
    if (!this.hasItems(req)) return false;
    for (const [id, amt] of Object.entries(req)) {
      const left = (this.inventory[id] ?? 0) - amt;
      if (left <= 0) delete this.inventory[id];
      else this.inventory[id] = left;
    }
    b.recipeId = recipeId;
    b.craftStartedAt = Date.now();
    this.commit();
    return true;
  }

  collectCraft(buildingId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || !b.recipeId || !b.craftStartedAt) return false;
    const recipe = getRecipeConfig(b.recipeId);
    if (!recipe) return false;
    if ((Date.now() - b.craftStartedAt) / 1000 < recipe.timeSec) return false;
    this.inventory[recipe.outputItemId] =
      (this.inventory[recipe.outputItemId] ?? 0) + recipe.outputAmount;
    b.recipeId = undefined;
    b.craftStartedAt = undefined;
    this.commit();
    return true;
  }

  buyAnimal(buildingId: string, animalId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b) return false;
    const penCfg = getBuildingConfig(b.configId);
    if (!penCfg || penCfg.kind !== "pen") return false;
    if (b.animalId) return false;
    const animal = getAnimalConfig(animalId);
    if (!animal || animal.penId !== b.configId) return false;
    if (this.gold < animal.costGold) return false;
    this.gold -= animal.costGold;
    b.animalId = animalId;
    b.fedAt = undefined;
    this.commit();
    return true;
  }

  feedAnimal(buildingId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || !b.animalId) return false;
    if (b.fedAt) return false;
    const animal = getAnimalConfig(b.animalId);
    if (!animal) return false;
    const req: Record<string, number> = {
      [animal.feedItemId]: animal.feedAmount,
    };
    if (!this.hasItems(req)) return false;
    const left = (this.inventory[animal.feedItemId] ?? 0) - animal.feedAmount;
    if (left <= 0) delete this.inventory[animal.feedItemId];
    else this.inventory[animal.feedItemId] = left;
    b.fedAt = Date.now();
    this.commit();
    return true;
  }

  collectAnimal(buildingId: string): boolean {
    const b = this.buildings.find((x) => x.id === buildingId);
    if (!b || !b.animalId || !b.fedAt) return false;
    const animal = getAnimalConfig(b.animalId);
    if (!animal) return false;
    if ((Date.now() - b.fedAt) / 1000 < animal.produceTimeSec) return false;
    this.inventory[animal.productItemId] =
      (this.inventory[animal.productItemId] ?? 0) + animal.productAmount;
    b.fedAt = undefined;
    this.commit();
    return true;
  }

  removeBuilding(id: string): void {
    const idx = this.buildings.findIndex((b) => b.id === id);
    if (idx === -1) return;
    this.buildings.splice(idx, 1);
    this.commit();
  }

  reset(): void {
    this.gold = 1000;
    this.rubies = 0;
    this.mapSize = BASE_MAP_SIZE;
    this.inventory = {};
    this.buildings = [];
    this.placement = null;
    this.selectedSeed = null;
    this.nextId = 1;
    this.commit();
  }
}

export { BUILDINGS };
