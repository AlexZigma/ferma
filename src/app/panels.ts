import { createAnimalPanel, AnimalPanelHandle } from "../ui/AnimalPanel";
import { createInventoryPanel } from "../ui/InventoryPanel";
import { createRecipePanel, RecipePanelHandle } from "../ui/RecipePanel";
import { createShopPanel, ShopPanelHandle } from "../ui/ShopPanel";
import { createBottomBar } from "../ui/BottomBar";
import { createTopBar } from "../ui/TopBar";
import type { GameStore } from "../state/GameStore";

export interface Panels {
  shop: ShopPanelHandle;
  recipePanel: RecipePanelHandle;
  animalPanel: AnimalPanelHandle;
}

export function createPanels(store: GameStore): Panels {
  document.body.appendChild(createTopBar(store));
  const shop = createShopPanel(store);
  const recipePanel = createRecipePanel(store);
  const inventoryPanel = createInventoryPanel(store);
  const animalPanel = createAnimalPanel(store);
  document.body.appendChild(shop.root);
  document.body.appendChild(recipePanel.root);
  document.body.appendChild(inventoryPanel.root);
  document.body.appendChild(animalPanel.root);
  document.body.appendChild(
    createBottomBar(
      store,
      () => {
        if (store.placement) store.cancelPlacement();
        recipePanel.close();
        animalPanel.close();
        shop.toggle();
      },
      () => inventoryPanel.toggle(),
    ),
  );
  return { shop, recipePanel, animalPanel };
}
