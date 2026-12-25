export interface ItemConfig {
  id: string;
  name: string;
  icon: string;
  /** Цена продажи за 1 шт. на склад-рынок (в золоте). 0 = не продаётся. */
  sellGold: number;
}

export const ITEMS: ItemConfig[] = [
  { id: "potato", name: "Картофель", icon: "🥔", sellGold: 49 },
  { id: "tomato", name: "Помидоры", icon: "🍅", sellGold: 14 },
  { id: "cucumber", name: "Огурцы", icon: "🥒", sellGold: 30 },
  { id: "carrot", name: "Морковь", icon: "🥕", sellGold: 40 },
  { id: "tulip", name: "Тюльпаны", icon: "🌷", sellGold: 138 },
  { id: "strawberry", name: "Клубника", icon: "🍓", sellGold: 14 },
  { id: "wheat", name: "Пшеница", icon: "🌾", sellGold: 28 },
  { id: "corn", name: "Кукуруза", icon: "🌽", sellGold: 56 },
  { id: "pumpkin", name: "Тыквы", icon: "🎃", sellGold: 24 },
  { id: "eggplant", name: "Баклажаны", icon: "🍆", sellGold: 30 },
  { id: "flour", name: "Мука", icon: "🥣", sellGold: 25 },
  { id: "bread", name: "Хлеб", icon: "🍞", sellGold: 40 },
  { id: "cheese", name: "Сыр", icon: "🧀", sellGold: 220 },
  { id: "egg", name: "Яйцо", icon: "🥚", sellGold: 25 },
  { id: "milk", name: "Молоко", icon: "🥛", sellGold: 60 },
  { id: "wool", name: "Шерсть", icon: "🧶", sellGold: 50 },
];

export function getItemConfig(id: string): ItemConfig | undefined {
  return ITEMS.find((i) => i.id === id);
}
