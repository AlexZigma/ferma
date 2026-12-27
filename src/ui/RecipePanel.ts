import { getItemConfig } from "../data/items";
import { getRecipesForFactory, RecipeConfig } from "../data/recipes";
import { GameStore } from "../state/GameStore";
import { enqueue } from "../systems/actionQueue";

export interface RecipePanelHandle {
  root: HTMLElement;
  openFor: (buildingId: string, factoryId: string) => void;
  close: () => void;
}

export function createRecipePanel(store: GameStore): RecipePanelHandle {
  const root = document.createElement("div");
  root.className = "recipe-panel hidden";

  const header = document.createElement("div");
  header.className = "panel-header";
  const title = document.createElement("span");
  title.textContent = "Выбор рецепта";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "×";
  header.append(title, closeBtn);

  const list = document.createElement("div");
  list.className = "panel-list";

  root.append(header, list);

  let currentBuildingId: string | null = null;

  const renderList = (factoryId: string): void => {
    list.innerHTML = "";
    const recipes = getRecipesForFactory(factoryId);
    if (recipes.length === 0) {
      const empty = document.createElement("div");
      empty.className = "panel-empty";
      empty.textContent = "Нет рецептов";
      list.append(empty);
      return;
    }
    for (const r of recipes) {
      list.append(buildRecipeButton(r));
    }
  };

  const buildRecipeButton = (r: RecipeConfig): HTMLElement => {
    const btn = document.createElement("button");
    btn.className = "shop-item";

    const reqHtml = r.inputs
      .map((inp) => {
        const cfg = getItemConfig(inp.itemId);
        return `${cfg?.icon ?? "?"}×${inp.amount}`;
      })
      .join(" ");
    const outCfg = getItemConfig(r.outputItemId);
    const outHtml = `${outCfg?.icon ?? "?"}×${r.outputAmount}`;

    btn.innerHTML =
      `<div class="shop-item-name">${r.name}</div>` +
      `<div class="shop-item-meta">${reqHtml} → ${outHtml} · ${r.timeSec}с</div>`;

    const req: Record<string, number> = {};
    for (const inp of r.inputs)
      req[inp.itemId] = (req[inp.itemId] ?? 0) + inp.amount;
    const can = store.hasItems(req);
    btn.disabled = !can;
    btn.classList.toggle("shop-item-disabled", !can);

    btn.addEventListener("click", () => {
      if (!currentBuildingId) return;
      const bid = currentBuildingId;
      enqueue("craft", bid, () => store.startCraft(bid, r.id));
      close();
    });

    return btn;
  };

  const close = (): void => {
    root.classList.add("hidden");
    currentBuildingId = null;
  };

  const openFor = (buildingId: string, factoryId: string): void => {
    currentBuildingId = buildingId;
    renderList(factoryId);
    root.classList.remove("hidden");
  };

  closeBtn.addEventListener("click", close);

  return { root, openFor, close };
}
