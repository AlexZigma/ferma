export interface CropConfig {
  id: string;
  name: string;
  costGold: number;
  growTimeSec: number;
  rewardGold: number;
  yieldAmount: number;
}

export const CROPS: CropConfig[] = [
  {
    id: "wheat",
    name: "Пшеница",
    costGold: 10,
    growTimeSec: 20,
    rewardGold: 20,
    yieldAmount: 3,
  },
  {
    id: "carrot",
    name: "Морковь",
    costGold: 15,
    growTimeSec: 30,
    rewardGold: 35,
    yieldAmount: 3,
  },
  {
    id: "corn",
    name: "Кукуруза",
    costGold: 25,
    growTimeSec: 45,
    rewardGold: 60,
    yieldAmount: 3,
  },
  {
    id: "tomato",
    name: "Помидор",
    costGold: 40,
    growTimeSec: 60,
    rewardGold: 100,
    yieldAmount: 4,
  },
];

export function getCropConfig(id: string): CropConfig | undefined {
  return CROPS.find((c) => c.id === id);
}
