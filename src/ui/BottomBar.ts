import { getCropConfig } from "../data/crops";
import { GameStore } from "../state/GameStore";

export function createBottomBar(
  store: GameStore,
  onOpenShop: () => void,
  onToggleInventory: () => void,
): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "bottom-bar";

  const btnShop = document.createElement("button");
  btnShop.textContent = "Магазин";
  btnShop.addEventListener("click", () => onOpenShop());

  const btnInv = document.createElement("button");
  btnInv.textContent = "Склад";
  btnInv.addEventListener("click", () => onToggleInventory());

  const seedBadge = document.createElement("span");
  seedBadge.className = "seed-badge";

  const update = (): void => {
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

  bar.append(btnShop, btnInv, seedBadge);
  return bar;
}
