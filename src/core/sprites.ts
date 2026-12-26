import { ANIMATIONS } from "../data/animations";
import { CROP_SPRITES } from "../data/cropSprites";
import { SPRITES } from "../data/sprites";

const cache = new Map<string, HTMLImageElement>();

function load(path: string): HTMLImageElement {
  let img = cache.get(path);
  if (!img) {
    img = new Image();
    img.onerror = () => console.warn(`Спрайт не найден: ${path}`);
    // Допускаем "public/...", "/...", "./..." и обратные слеши.
    const clean = path.replace(/\\/g, "/").replace(/^(\.?\/)?(public\/)?/, "");
    img.src = import.meta.env.BASE_URL + clean;
    cache.set(path, img);
  }
  return img;
}

const isReady = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

export function getSprite(...keys: string[]): HTMLImageElement | null {
  for (const key of keys) {
    const frames = ANIMATIONS[key]?.frames.map(load) ?? [];
    if (frames.length > 0 && frames.every(isReady)) {
      const fps = ANIMATIONS[key].fps;
      return frames[
        Math.floor((performance.now() / 1000) * fps) % frames.length
      ];
    }
    const path = SPRITES[key] || CROP_SPRITES[key];
    if (!path) continue;
    const img = load(path);
    if (isReady(img)) return img;
  }
  return null;
}
