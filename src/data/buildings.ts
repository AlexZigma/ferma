export type BuildingKind = "plot" | "decor" | "factory" | "pen" | "storage";

export interface BuildingConfig {
  id: string;
  name: string;
  kind: BuildingKind;
  width: number;
  height: number;
  costGold: number;
  visualHeight: number;
  topColor: string;
  sideColor: string;
  sideColorDark: string;
}

export const BUILDINGS: BuildingConfig[] = [
  // Грядки
  {
    id: "plot",
    name: "Грядка",
    kind: "plot",
    width: 3,
    height: 3,
    costGold: 50,
    visualHeight: 6,
    topColor: "#8a6a44",
    sideColor: "#6a4e2f",
    sideColorDark: "#4a351c",
  },
  // Декор
  {
    id: "flowerbed",
    name: "Клумба",
    kind: "decor",
    width: 1,
    height: 1,
    costGold: 15,
    visualHeight: 10,
    topColor: "#c76b8e",
    sideColor: "#9a4a6a",
    sideColorDark: "#6b3348",
  },
  {
    id: "bench",
    name: "Скамейка",
    kind: "decor",
    width: 1,
    height: 1,
    costGold: 20,
    visualHeight: 12,
    topColor: "#a07a4a",
    sideColor: "#7a5a32",
    sideColorDark: "#4f3a1f",
  },
  {
    id: "fountain",
    name: "Фонтан",
    kind: "decor",
    width: 2,
    height: 2,
    costGold: 120,
    visualHeight: 22,
    topColor: "#7ec8e3",
    sideColor: "#5a98b3",
    sideColorDark: "#3b6b80",
  },
  // Заводы
  {
    id: "cheese_dairy",
    name: "Сыроварня",
    kind: "factory",
    width: 2,
    height: 2,
    costGold: 300,
    visualHeight: 40,
    topColor: "#e8e0d0",
    sideColor: "#c0b8a8",
    sideColorDark: "#8f8878",
  },
  {
    id: "bakery",
    name: "Пекарня",
    kind: "factory",
    width: 2,
    height: 2,
    costGold: 350,
    visualHeight: 40,
    topColor: "#e0a870",
    sideColor: "#b8804e",
    sideColorDark: "#7d5732",
  },
  {
    id: "mill",
    name: "Мельница",
    kind: "factory",
    width: 3,
    height: 3,
    costGold: 600,
    visualHeight: 55,
    topColor: "#d8cfc0",
    sideColor: "#a89c8a",
    sideColorDark: "#726958",
  },
  // Загоны
  {
    id: "chicken_coop",
    name: "Курятник",
    kind: "pen",
    width: 2,
    height: 2,
    costGold: 250,
    visualHeight: 30,
    topColor: "#d0b880",
    sideColor: "#a08b58",
    sideColorDark: "#6f5f3a",
  },
  {
    id: "cowshed",
    name: "Коровник",
    kind: "pen",
    width: 3,
    height: 3,
    costGold: 700,
    visualHeight: 42,
    topColor: "#c8a890",
    sideColor: "#957861",
    sideColorDark: "#63503f",
  },
  {
    id: "sheepfold",
    name: "Овчарня",
    kind: "pen",
    width: 3,
    height: 3,
    costGold: 550,
    visualHeight: 36,
    topColor: "#d8d0c0",
    sideColor: "#a69e8c",
    sideColorDark: "#6f6a5c",
  },
  {
    id: "hangar",
    name: "Ангар",
    kind: "storage",
    width: 2,
    height: 2,
    costGold: 500,
    visualHeight: 40,
    topColor: "#b8c0c8",
    sideColor: "#8a939c",
    sideColorDark: "#5c646c",
  },
];

export function getBuildingConfig(id: string): BuildingConfig | undefined {
  return BUILDINGS.find((b) => b.id === id);
}
