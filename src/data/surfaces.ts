export interface SurfaceConfig {
  id: string;
  name: string;
  color: string;
  cost: number;
  currency: "gold" | "rubies";
}

const s = (
  id: string,
  name: string,
  color: string,
  cost: number,
  currency: "gold" | "rubies" = "gold",
): SurfaceConfig => ({ id, name, color, cost, currency });

export const SURFACES: SurfaceConfig[] = [
  s("grass", "Трава (убрать покрытие)", "#4a6a50", 0),
  s("water", "Вода", "#3b8fd0", 100),
  s("sand", "Песчаная дорожка", "#c8a878", 10000),
  s("yellow", "Жёлтая дорожка", "#d8b45a", 25000),
  s("snow", "Снежная дорожка", "#e8f2fa", 50000),
  s("stone", "Каменная дорожка", "#9a9a96", 13000),
  s("devil", "Дьявольская тропа", "#3c342e", 32000),
  s("love", "Дорожка любви", "#d8a09a", 20, "rubies"),
  s("emerald", "Изумрудная дорожка", "#2fae8e", 22, "rubies"),
];
