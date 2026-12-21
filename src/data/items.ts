export interface ItemConfig {
  id: string;
  name: string;
  icon: string;
  /** Цена продажи за 1 шт. на склад-рынок (в золоте). 0 = не продаётся. */
  sellGold: number;
}

export const ITEMS: ItemConfig[] = [
  { id: "wheat", name: "Пшеница", icon: "🌾", sellGold: 5 },
  { id: "carrot", name: "Морковь", icon: "🥕", sellGold: 8 },
  { id: "corn", name: "Кукуруза", icon: "🌽", sellGold: 12 },
  { id: "tomato", name: "Помидор", icon: "🍅", sellGold: 20 },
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
