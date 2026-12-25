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

/** Первый загруженный спрайт из списка ключей или null (рисуем заглушку). */
export function getSprite(...keys: string[]): HTMLImageElement | null {
  for (const key of keys) {
    const path = SPRITES[key] || CROP_SPRITES[key];
    if (!path) continue;
    const img = load(path);
    if (img.complete && img.naturalWidth > 0) return img;
  }
  return null;
}
