import { AnimalConfig, getAnimalsForPen } from "../data/animals";
import { getItemConfig } from "../data/items";
import { GameStore } from "../state/GameStore";
import { enqueue } from "../systems/actionQueue";

export interface AnimalPanelHandle {
  root: HTMLElement;
  openFor: (buildingId: string, penId: string) => void;
  close: () => void;
}

export function createAnimalPanel(store: GameStore): AnimalPanelHandle {
  const root = document.createElement("div");
  root.className = "recipe-panel hidden";

  const header = document.createElement("div");
  header.className = "panel-header";
  const title = document.createElement("span");
  title.textContent = "Выбор животного";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "×";
  header.append(title, closeBtn);

  const list = document.createElement("div");
  list.className = "panel-list";
  root.append(header, list);

  let currentBuildingId: string | null = null;

  const renderList = (penId: string): void => {
    list.innerHTML = "";
    const animals = getAnimalsForPen(penId);
    if (animals.length === 0) {
      const empty = document.createElement("div");
      empty.className = "panel-empty";
      empty.textContent = "Нет животных для этого загона";
      list.append(empty);
      return;
    }
    for (const a of animals) list.append(buildAnimalButton(a));
  };

  const buildAnimalButton = (a: AnimalConfig): HTMLElement => {
    const btn = document.createElement("button");
    btn.className = "shop-item";

    const feed = getItemConfig(a.feedItemId);
    const prod = getItemConfig(a.productItemId);
    const feedHtml = `${feed?.icon ?? "?"}×${a.feedAmount}`;
    const prodHtml = `${prod?.icon ?? "?"}×${a.productAmount}`;

    btn.innerHTML =
      `<div class="shop-item-name">${a.icon} ${a.name}</div>` +
      `<div class="shop-item-meta">🪙 ${a.costGold} · ${feedHtml} → ${prodHtml} · ${a.produceTimeSec}с</div>`;

    const can = store.gold >= a.costGold;
    btn.disabled = !can;
    btn.classList.toggle("shop-item-disabled", !can);

    btn.addEventListener("click", () => {
      if (!currentBuildingId) return;
      const bid = currentBuildingId;
      enqueue("animal", bid, () => store.buyAnimal(bid, a.id));
      close();
    });

    return btn;
  };

  const close = (): void => {
    root.classList.add("hidden");
    currentBuildingId = null;
  };

  const openFor = (buildingId: string, penId: string): void => {
    currentBuildingId = buildingId;
    renderList(penId);
    root.classList.remove("hidden");
  };

  closeBtn.addEventListener("click", close);

  return { root, openFor, close };
}
