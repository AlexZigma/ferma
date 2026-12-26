import { getCropConfig } from "../data/crops";
import { GameStore } from "../state/GameStore";
import { countReady } from "../systems/Progress";

export function createBottomBar(
  store: GameStore,
  onOpenShop: () => void,
  onToggleInventory: () => void,
): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "bottom-bar";

  const btnShop = document.createElement("button");
  btnShop.className = "sprite-btn";
  btnShop.title = "Магазин";
  btnShop.setAttribute("aria-label", "Магазин");

  const shopImg = document.createElement("img");
  shopImg.src = "/ui/shop.png";
  shopImg.alt = "Магазин";
  shopImg.draggable = false;

  btnShop.append(shopImg);
  btnShop.addEventListener("click", () => onOpenShop());

  const btnInv = document.createElement("button");
  btnInv.className = "sprite-btn";
  btnInv.title = "Склад";
  btnInv.setAttribute("aria-label", "Склад");

  const invImg = document.createElement("img");
  invImg.src = "/ui/hangar_ui.png";
  invImg.alt = "Склад";
  invImg.draggable = false;

  btnInv.append(invImg);
  btnInv.addEventListener("click", () => onToggleInventory());

  const readyBadge = document.createElement("span");
  readyBadge.className = "ready-badge";

  const seedBadge = document.createElement("span");
  seedBadge.className = "seed-badge";

  const update = (): void => {
    const ready = countReady(store.buildings);
    readyBadge.textContent = String(ready);
    readyBadge.hidden = ready === 0;
    btnInv.title = ready ? `Готово к сбору: ${ready}` : "";

    if (store.selectedSeed) {
      const cfg = getCropConfig(store.selectedSeed);
      seedBadge.textContent = `🌱 ${cfg?.name ?? "?"}`;
      seedBadge.style.display = "inline-flex";
    } else {
      seedBadge.style.display = "none";
    }
  };
  update();
  store.subscribe(update);
  // Таймеры созревают без событий стора.
  window.setInterval(update, 500);

  btnInv.append(readyBadge);
  bar.append(btnShop, btnInv, seedBadge);
  return bar;
}
