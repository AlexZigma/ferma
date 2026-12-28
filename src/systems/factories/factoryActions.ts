import { getBuildingConfig } from "../../data/buildings";
import { getRecipeConfig } from "../../data/recipes";
import type { GameStore } from "../../state/GameStore";
import { ensureRoom } from "../economy/storage";

export function startCraft(
  this: GameStore,
  buildingId: string,
  recipeId: string,
): boolean {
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

export function collectCraft(this: GameStore, buildingId: string): boolean {
  const b = this.buildings.find((x) => x.id === buildingId);
  if (!b || !b.recipeId || !b.craftStartedAt) return false;
  const recipe = getRecipeConfig(b.recipeId);
  if (!recipe) return false;
  if ((Date.now() - b.craftStartedAt) / 1000 < recipe.timeSec) return false;
  if (!ensureRoom(this, recipe.outputAmount)) return false;

  this.inventory[recipe.outputItemId] =
    (this.inventory[recipe.outputItemId] ?? 0) + recipe.outputAmount;
  b.recipeId = undefined;
  b.craftStartedAt = undefined;
  this.commit();
  return true;
}
