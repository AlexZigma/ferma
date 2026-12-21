export interface AnimalConfig {
  id: string;
  name: string;
  penId: string;
  costGold: number;
  feedItemId: string;
  feedAmount: number;
  produceTimeSec: number;
  productItemId: string;
  productAmount: number;
  icon: string;
}

export const ANIMALS: AnimalConfig[] = [
  {
    id: "chicken",
    name: "Курица",
    penId: "chicken_coop",
    costGold: 60,
    feedItemId: "wheat",
    feedAmount: 2,
    produceTimeSec: 20,
    productItemId: "egg",
    productAmount: 1,
    icon: "🐔",
  },
  {
    id: "cow",
    name: "Корова",
    penId: "cowshed",
    costGold: 200,
    feedItemId: "corn",
    feedAmount: 2,
    produceTimeSec: 30,
    productItemId: "milk",
    productAmount: 1,
    icon: "🐄",
  },
  {
    id: "sheep",
    name: "Овца",
    penId: "sheepfold",
    costGold: 150,
    feedItemId: "carrot",
    feedAmount: 2,
    produceTimeSec: 40,
    productItemId: "wool",
    productAmount: 1,
    icon: "🐑",
  },
];

export function getAnimalConfig(id: string): AnimalConfig | undefined {
  return ANIMALS.find((a) => a.id === id);
}

export function getAnimalsForPen(penId: string): AnimalConfig[] {
  return ANIMALS.filter((a) => a.penId === penId);
}
