export interface PlantConfig {
  id: string;
  name: string;
  icon: string;
  group: "tree" | "bush";
  costGold: number;
  itemId: string;
  amount: number;
  timeSec: number;
  xp: number;
}

const HOUR = 1; // для проверки поставьте 1

const plant = (
  id: string,
  name: string,
  icon: string,
  group: "tree" | "bush",
  costGold: number,
  hours: number,
  xp: number,
  itemId = id,
  amount = 1,
): PlantConfig => ({
  id: `${id}_plant`,
  name,
  icon,
  group,
  costGold,
  itemId,
  amount,
  timeSec: hours * HOUR,
  xp,
});

export const PLANTS: PlantConfig[] = [
  plant("apple", "Яблоня", "🍎", "tree", 1200, 9, 50, "apple", 5),
  plant("pear", "Груша", "🍐", "tree", 1100, 9, 50, "pear", 5),
  plant("lilac", "Сирень", "🌸", "bush", 450, 8, 40),
  plant("green_maple", "Зелёный клён", "🍃", "tree", 1300, 6, 50),
  plant("red_maple", "Красный клён", "🍁", "tree", 1800, 6, 50),
  plant("blackberry", "Ежевика", "🫐", "bush", 950, 5, 40),
  plant("raspberry", "Малина", "🍒", "bush", 900, 7, 35),
  plant("birch", "Берёза", "🌿", "tree", 1300, 10, 50),
  plant("yellow_maple", "Жёлтый клён", "🍂", "tree", 1500, 6, 50),
  plant("pomegranate", "Гранат", "🔴", "tree", 2500, 8, 80),
];

export const getPlantConfig = (buildingId: string) =>
  PLANTS.find((p) => p.id === buildingId);
