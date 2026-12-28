import { getItemConfig } from "../../data/items";
import { getNextExpansion } from "../../data/map";
import type { GameStore } from "../../state/GameStore";

export function addGold(this: GameStore, n: number): void {
  this.gold += n;
  this.commit();
}

export function spendGold(this: GameStore, n: number): boolean {
  if (this.gold < n) return false;
  this.gold -= n;
  this.commit();
  return true;
}

export function addItem(this: GameStore, itemId: string, amount: number): void {
  this.inventory[itemId] = (this.inventory[itemId] ?? 0) + amount;
  this.commit();
}

export function hasItems(this: GameStore, required: Record<string, number>): boolean {
  for (const [id, amt] of Object.entries(required)) {
    if ((this.inventory[id] ?? 0) < amt) return false;
  }
  return true;
}

/** Продать `amount` штук предмета за золото по `sellGold`. */
export function sellItem(this: GameStore, itemId: string, amount: number): boolean {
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
export function sellAll(this: GameStore, itemId: string): boolean {
  const have = this.inventory[itemId] ?? 0;
  if (have <= 0) return false;
  return this.sellItem(itemId, have);
}

/**
 * Демо-пополнение рубинов. Рубины — донатная валюта,
 * в игровых механиках не начисляются. Этот метод — заглушка
 * для будущей интеграции платежей / тестирования UI.
 */
export function topUpRubies(this: GameStore, amount: number): void {
  if (amount <= 0) return;
  this.rubies += amount;
  this.commit();
}

export function expandMap(this: GameStore): boolean {
  const next = getNextExpansion(this.mapSize);
  if (!next || this.rubies < next.costRubies) return false;
  this.rubies -= next.costRubies;
  this.mapSize = next.size;
  this.commit();
  return true;
}
