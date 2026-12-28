import { getItemConfig } from "../data/items";
import { GameStore } from "../state/GameStore";
import { getCapacity, getUsed } from "../systems/economy/storage";

export interface InventoryPanelHandle {
  root: HTMLElement;
  toggle: () => void;
  close: () => void;
}

export function createInventoryPanel(store: GameStore): InventoryPanelHandle {
  const root = document.createElement("div");
  root.className = "inventory-panel hidden";

  const header = document.createElement("div");
  header.className = "panel-header";
  const title = document.createElement("span");
  title.textContent = "Склад";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "×";
  header.append(title, closeBtn);

  const list = document.createElement("div");
  list.className = "panel-list";

  const hint = document.createElement("div");
  hint.className = "panel-empty";
  hint.textContent = "Склад пуст. Вырастите урожай или соберите продукцию.";

  root.append(header, list);

  const render = (): void => {
    title.textContent = `Склад ${getUsed(store)}/${getCapacity(store)}`;
    list.innerHTML = "";
    const entries = Object.entries(store.inventory).filter(
      ([, qty]) => qty > 0,
    );
    if (entries.length === 0) {
      list.append(hint.cloneNode(true));
      return;
    }
    for (const [itemId, qty] of entries) {
      list.append(buildRow(itemId, qty));
    }
  };

  const buildRow = (itemId: string, qty: number): HTMLElement => {
    const cfg = getItemConfig(itemId);
    const row = document.createElement("div");
    row.className = "inventory-row";

    const icon = document.createElement("span");
    icon.className = "inventory-icon";
    icon.textContent = cfg?.icon ?? "❔";

    const name = document.createElement("span");
    name.className = "inventory-name";
    name.textContent = `${cfg?.name ?? itemId} ×${qty}`;

    row.append(icon, name);

    const sellOnePrice = cfg?.sellGold ?? 0;
    if (sellOnePrice > 0) {
      const sellOne = document.createElement("button");
      sellOne.className = "inv-btn";
      sellOne.textContent = `💰${sellOnePrice}`;
      sellOne.title = `Продать 1 шт. (+${sellOnePrice} 🪙)`;
      sellOne.addEventListener("click", () => {
        store.sellItem(itemId, 1);
      });

      const sellAll = document.createElement("button");
      sellAll.className = "inv-btn inv-btn-all";
      sellAll.textContent = `💰${sellOnePrice * qty}`;
      sellAll.title = `Продать всё (${qty} шт.) (+${sellOnePrice * qty} 🪙)`;
      sellAll.addEventListener("click", () => {
        store.sellAll(itemId);
      });

      row.append(sellOne, sellAll);
    }

    return row;
  };

  const toggle = (): void => {
    if (root.classList.contains("hidden")) {
      render();
      root.classList.remove("hidden");
    } else {
      root.classList.add("hidden");
    }
  };

  const close = (): void => root.classList.add("hidden");

  closeBtn.addEventListener("click", close);

  store.subscribe(() => {
    if (!root.classList.contains("hidden")) render();
  });

  return { root, toggle, close };
}
