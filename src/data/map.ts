export const BASE_MAP_SIZE = 100;

/** Ступени расширения карты и их цена в рубинах. */
export const MAP_EXPANSIONS = [
  { size: 24, costRubies: 200 },
  { size: 32, costRubies: 500 },
  { size: 100, costRubies: 500 },
];

export function getNextExpansion(size: number) {
  return MAP_EXPANSIONS.find((e) => e.size > size);
}
