export interface Animation {
  fps: number; // кадров в секунду
  frames: string[]; // по порядку: 1, 2, 3, 4
}

export const ANIMATIONS: Record<string, Animation> = {
  "mill.crafting": { fps: 6, frames: [] },
  "bakery.crafting": { fps: 6, frames: [] },
  "cheese_dairy.crafting": { fps: 6, frames: [] },
  "ketchup_factory.crafting": {
    fps: 3,
    frames: [
      "sprites/ketchup_factory1.png",
      "sprites/ketchup_factory2.png",
      // "sprites/ketchup_factory3.png",
      "sprites/ketchup_factory4.png",
    ],
  },
  "coffee_factory.crafting": { fps: 6, frames: [] },
  "jam_factory.crafting": { fps: 6, frames: [] },
};
