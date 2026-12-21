export interface ItemConfig {
  id: string;
  name: string;
  icon: string;
}

export const ITEMS: ItemConfig[] = [
  { id: "wheat", name: "Пшеница", icon: "🌾" },
  { id: "carrot", name: "Морковь", icon: "🥕" },
  { id: "corn", name: "Кукуруза", icon: "🌽" },
  { id: "tomato", name: "Помидор", icon: "🍅" },
  { id: "flour", name: "Мука", icon: "🥣" },
  { id: "bread", name: "Хлеб", icon: "🍞" },
  { id: "cheese", name: "Сыр", icon: "🧀" },
  { id: "egg", name: "Яйцо", icon: "🥚" },
  { id: "milk", name: "Молоко", icon: "🥛" },
  { id: "wool", name: "Шерсть", icon: "🧶" },
];

export function getItemConfig(id: string): ItemConfig | undefined {
  return ITEMS.find((i) => i.id === id);
}
