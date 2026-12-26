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
  { id: "ketchup", name: "Кетчуп", icon: "🥫", sellGold: 100 },
  { id: "coffee", name: "Кофейные зёрна", icon: "🫘", sellGold: 30 },
  { id: "coffee_drink", name: "Кофе", icon: "☕", sellGold: 220 },
  { id: "plum", name: "Сливы", icon: "🟣", sellGold: 20 },
  { id: "apple_jam", name: "Яблочный джем", icon: "🍯", sellGold: 175 },
  { id: "pear_jam", name: "Грушевый джем", icon: "🍯", sellGold: 220 },
  { id: "plum_jam", name: "Сливовый джем", icon: "🍯", sellGold: 145 },

  { id: "apple", name: "Яблоки", icon: "🍎", sellGold: 24 },
  { id: "pear", name: "Груши", icon: "🍐", sellGold: 22 },
  { id: "lilac", name: "Сирень", icon: "🌸", sellGold: 170 },
  { id: "green_maple", name: "Зелёные листья", icon: "🍃", sellGold: 180 },
  { id: "red_maple", name: "Красные листья", icon: "🍁", sellGold: 250 },
  { id: "blackberry", name: "Ежевика", icon: "🫐", sellGold: 100 },
  { id: "raspberry", name: "Малина", icon: "🍒", sellGold: 100 },
  { id: "birch", name: "Берёзовые ветки", icon: "🌿", sellGold: 220 },
  { id: "yellow_maple", name: "Жёлтые листья", icon: "🍂", sellGold: 200 },
  { id: "pomegranate", name: "Гранат", icon: "🔴", sellGold: 350 },
];

export function getItemConfig(id: string): ItemConfig | undefined {
  return ITEMS.find((i) => i.id === id);
}
