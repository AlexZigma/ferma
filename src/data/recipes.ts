export interface RecipeInput {
  itemId: string;
  amount: number;
}

export interface RecipeConfig {
  id: string;
  factoryId: string;
  name: string;
  inputs: RecipeInput[];
  outputItemId: string;
  outputAmount: number;
  timeSec: number;
}

export const RECIPES: RecipeConfig[] = [
  {
    id: "bread",
    factoryId: "bakery",
    name: "Хлеб",
    inputs: [{ itemId: "wheat", amount: 4 }],
    outputItemId: "bread",
    outputAmount: 1,
    timeSec: 15,
  },
  {
    id: "flour",
    factoryId: "mill",
    name: "Мука",
    inputs: [{ itemId: "wheat", amount: 3 }],
    outputItemId: "flour",
    outputAmount: 1,
    timeSec: 10,
  },
  {
    id: "cheese",
    factoryId: "cheese_dairy",
    name: "Сыр",
    inputs: [{ itemId: "milk", amount: 3 }],
    outputItemId: "cheese",
    outputAmount: 1,
    timeSec: 12,
  },
];

export function getRecipeConfig(id: string): RecipeConfig | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function getRecipesForFactory(factoryId: string): RecipeConfig[] {
  return RECIPES.filter((r) => r.factoryId === factoryId);
}
