import { BUILDINGS, getBuildingConfig } from "../data/buildings";
import { CROPS, getCropConfig } from "../data/crops";
import { GameStore } from "../state/GameStore";

const GROUP_LABELS: Record<string, string> = {
  plot: "Грядки",
  decor: "Декор",
  factory: "Заводы",
  pen: "Загоны",
  storage: "Склады",
};

export interface ShopPanelHandle {
  root: HTMLElement;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export function createShopPanel(store: GameStore): ShopPanelHandle {
  const root = document.createElement("div");
  root.className = "shop-panel hidden";

  const header = document.createElement("div");
  header.className = "shop-header";
  const title = document.createElement("span");
  title.textContent = "Магазин";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "×";
  header.append(title, closeBtn);

  const list = document.createElement("div");
  list.className = "shop-list";

  // --- Семена ---
  const seedsHeader = document.createElement("div");
  seedsHeader.className = "shop-group-header";
  seedsHeader.textContent = "Семена";
  list.append(seedsHeader);

  for (const crop of CROPS) {
    const item = document.createElement("button");
    item.className = "shop-item";
    item.innerHTML =
      `<div class="shop-item-name">${crop.name}</div>` +
      `<div class="shop-item-meta">🪙 ${crop.costGold} → ${crop.yieldAmount} шт. · ${crop.growTimeSec / 3600} ч · ⭐ ${crop.xp}</div>`;
    item.addEventListener("click", () => {
      store.selectSeed(crop.id);
      close();
    });
    const refresh = (): void => {
      const c = getCropConfig(crop.id);
      if (!c) return;
      const afford = store.gold >= c.costGold;
      item.disabled = !afford;
      item.classList.toggle("shop-item-disabled", !afford);
      item.classList.toggle(
        "shop-item-selected",
        store.selectedSeed === crop.id,
      );
    };
    refresh();
    store.subscribe(refresh);
    list.append(item);
  }

  // --- Здания ---
  for (const [kind, label] of Object.entries(GROUP_LABELS)) {
    const groupHeader = document.createElement("div");
    groupHeader.className = "shop-group-header";
    groupHeader.textContent = label;
    list.append(groupHeader);

    for (const cfg of BUILDINGS.filter((b) => b.kind === kind)) {
      const item = document.createElement("button");
      item.className = "shop-item";
      item.innerHTML =
        `<div class="shop-item-name">${cfg.name}</div>` +
        `<div class="shop-item-meta">${cfg.width}×${cfg.height} · 🪙 ${cfg.costGold}</div>`;
      item.addEventListener("click", () => {
        const ok = store.startPlacement(cfg.id);
        if (ok) close();
      });
      const refresh = (): void => {
        const c = getBuildingConfig(cfg.id);
        if (!c) return;
        const affordable = store.gold >= c.costGold;
        item.disabled = !affordable;
        item.classList.toggle("shop-item-disabled", !affordable);
      };
      refresh();
      store.subscribe(refresh);
      list.append(item);
    }
  }

  root.append(header, list);

  const open = (): void => root.classList.remove("hidden");
  const close = (): void => root.classList.add("hidden");
  const toggle = (): void => {
    root.classList.toggle("hidden");
  };

  closeBtn.addEventListener("click", close);

  return { root, open, close, toggle };
}
