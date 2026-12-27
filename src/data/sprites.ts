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
  ground: "sprites/ground/grass.png",

  plot: "sprites/crops/plot.png",
  "plot.unplowed": "",
  "plot.plowed": "",
  "plot.planted": "",
  "plot.growing": "",
  "plot.ready": "",

  flowerbed: "sprites/tomato.png",
  bench: "",
  fountain: "",
  cheese_dairy: "sprites/cheese_dairy.png",
  bakery: "sprites/buildings/bakery.png",
  mill: "sprites/buildings/mill.png",
  chicken_coop: "sprites/buildings/chicken_coop.png",
  cowshed: "sprites/buildings/cowshed.png",
  sheepfold: "sprites/buildings/sheepfold.png",
  hangar: "sprites/buildings/hangar.png",
  ketchup_factory: "sprites/buildings/ketchup_factory.png",
  coffee_factory: "sprites/buildings/coffee_factory.png",
  jam_factory: "sprites/buildings/jam_factory.png",

  apple_plant: "sprites/plants/apple_plant.png",
  "apple_plant.fruit": "sprites/plants/apple_plant_fruit.png",
};
