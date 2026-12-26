export interface CropConfig {
  id: string;
  name: string;
  costGold: number;
  growTimeSec: number;
  yieldAmount: number;
  xp: number;
}

/** Секунд в игровом часе. Для быстрой проверки поставьте 1. */
const HOUR = 1;

export const CROPS: CropConfig[] = [
  {
    id: "potato",
    name: "Картофель",
    costGold: 135,
    growTimeSec: 7 * HOUR,
    yieldAmount: 5,
    xp: 4,
  },
  {
    id: "tomato",
    name: "Помидоры",
    costGold: 30,
    growTimeSec: 4 * HOUR,
    yieldAmount: 5,
    xp: 2,
  },
  {
    id: "cucumber",
    name: "Огурцы",
    costGold: 90,
    growTimeSec: 8 * HOUR,
    yieldAmount: 5,
    xp: 7,
  },
  {
    id: "carrot",
    name: "Морковь",
    costGold: 110,
    growTimeSec: 12 * HOUR,
    yieldAmount: 5,
    xp: 7,
  },
  {
    id: "tulip",
    name: "Тюльпаны",
    costGold: 475,
    growTimeSec: 18 * HOUR,
    yieldAmount: 5,
    xp: 9,
  },
  {
    id: "strawberry",
    name: "Клубника",
    costGold: 10,
    growTimeSec: 2 * HOUR,
    yieldAmount: 5,
    xp: 2,
  },
  {
    id: "wheat",
    name: "Пшеница",
    costGold: 95,
    growTimeSec: 3 * HOUR,
    yieldAmount: 5,
    xp: 1,
  },
  {
    id: "corn",
    name: "Кукуруза",
    costGold: 150,
    growTimeSec: 10 * HOUR,
    yieldAmount: 5,
    xp: 5,
  },
  {
    id: "pumpkin",
    name: "Тыквы",
    costGold: 30,
    growTimeSec: 6 * HOUR,
    yieldAmount: 5,
    xp: 7,
  },
  {
    id: "eggplant",
    name: "Баклажаны",
    costGold: 25,
    growTimeSec: 10 * HOUR,
    yieldAmount: 5,
    xp: 5,
  },
  {
    id: "coffee",
    name: "Кофе",
    costGold: 80,
    growTimeSec: 6 * HOUR,
    yieldAmount: 5,
    xp: 5,
  },
  {
    id: "apple",
    name: "Яблоки",
    costGold: 60,
    growTimeSec: 4 * HOUR,
    yieldAmount: 5,
    xp: 4,
  },
  {
    id: "pear",
    name: "Груши",
    costGold: 80,
    growTimeSec: 5 * HOUR,
    yieldAmount: 5,
    xp: 5,
  },
  {
    id: "plum",
    name: "Сливы",
    costGold: 50,
    growTimeSec: 3 * HOUR,
    yieldAmount: 5,
    xp: 3,
  },
];

export function getCropConfig(id: string): CropConfig | undefined {
  return CROPS.find((c) => c.id === id);
}
