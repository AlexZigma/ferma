/**
 * Пути к спрайтам относительно папки public/, например "sprites/mill.png".
 * Пустая строка или отсутствующий файл означают заглушку.
 *
 * Ключи, от точного к общему:
 *   plot.ready.wheat → plot.ready → plot
 *   mill.crafting → mill
 * Стадии грядки: unplowed, plowed, planted, growing, ready.
 * Стадии завода: idle, crafting, ready. Загона: empty, hungry, producing, ready.
 */
export const SPRITES: Record<string, string> = {
  ground: "sprites/grass.png",

  plot: "sprites/plot.png",
  "plot.unplowed": "",
  "plot.plowed": "",
  "plot.planted": "",
  "plot.growing": "",
  "plot.ready": "",

  flowerbed: "sprites/tomato.png",
  bench: "",
  fountain: "",
  cheese_dairy: "sprites/cheese_dairy.png",
  bakery: "",
  mill: "sprites/mill.png",
  chicken_coop: "sprites/chicken_coop.png",
  cowshed: "sprites/cowshed.png",
  sheepfold: "sprites/sheepfold.png",
  hangar: "sprites/hangar.png",
  ketchup_factory: "sprites/ketchup_factory.png",
  coffee_factory: "sprites/coffee_factory.png",
  jam_factory: "sprites/jam_factory.png",

  apple_plant: "sprites/apple_plant.png",
  "apple_plant.fruit": "sprites/apple_plant_fruit.png",
};
