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
  {
    id: "ketchup",
    factoryId: "ketchup_factory",
    name: "Кетчуп",
    inputs: [{ itemId: "tomato", amount: 5 }],
    outputItemId: "ketchup",
    outputAmount: 1,
    timeSec: 1800, // 30 минут; для проверки поставьте 10
  },
  {
    id: "coffee_drink",
    factoryId: "coffee_factory",
    name: "Кофе",
    inputs: [{ itemId: "coffee", amount: 5 }],
    outputItemId: "coffee_drink",
    outputAmount: 1,
    timeSec: 1800, // для проверки поставьте 10
  },
  ...[
    { fruit: "apple", name: "Яблочный джем" },
    { fruit: "pear", name: "Грушевый джем" },
    { fruit: "plum", name: "Сливовый джем" },
  ].map(({ fruit, name }) => ({
    id: `${fruit}_jam`,
    factoryId: "jam_factory",
    name,
    inputs: [{ itemId: fruit, amount: 5 }],
    outputItemId: `${fruit}_jam`,
    outputAmount: 1,
    timeSec: 1800, // для проверки поставьте 10
  })),
];

export function getRecipeConfig(id: string): RecipeConfig | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function getRecipesForFactory(factoryId: string): RecipeConfig[] {
  return RECIPES.filter((r) => r.factoryId === factoryId);
}
