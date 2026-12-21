import { getBuildingConfig } from "../data/buildings";
import { WorldBuilding } from "../state/GameStore";

/**
 * Глубина по ЦЕНТРУ основания.
 * Чем больше значение — тем ближе объект к зрителю (рисуется позже).
 * Использование центра вместо дальнего угла убирает «раздувание» ключа
 * у крупных footprint-ов и устраняет ложные наложения.
 */
export function depthOf(b: WorldBuilding): number {
  const cfg = getBuildingConfig(b.configId);
  if (!cfg) return 0;
  return b.gx + cfg.width / 2 + b.gy + cfg.height / 2;
}

/** Глубина по дальнему углу — вторичный ключ при совпадении центров. */
export function farCornerDepthOf(b: WorldBuilding): number {
  const cfg = getBuildingConfig(b.configId);
  if (!cfg) return 0;
  return b.gx + cfg.width + b.gy + cfg.height;
}

/**
 * Детерминированный компаратор painter's order:
 * сначала «дальние», потом «ближние».
 * При полном совпадении ключей — по id, чтобы результат не зависел
 * от порядка добавления зданий.
 */
export function compareByDepth(a: WorldBuilding, b: WorldBuilding): number {
  const da = depthOf(a);
  const db = depthOf(b);
  if (da !== db) return da - db;

  const fa = farCornerDepthOf(a);
  const fb = farCornerDepthOf(b);
  if (fa !== fb) return fa - fb;

  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Возвращает здание, под чьим footprint находится тайл (gx, gy).
 * Ближние к зрителю здания имеют приоритет (обратный порядок отрисовки).
 */
export function findBuildingAtGrid(
  buildings: WorldBuilding[],
  gx: number,
  gy: number,
): WorldBuilding | null {
  const sorted = [...buildings].sort((a, b) => compareByDepth(b, a));
  for (const b of sorted) {
    const cfg = getBuildingConfig(b.configId);
    if (!cfg) continue;
    if (
      gx >= b.gx &&
      gx < b.gx + cfg.width &&
      gy >= b.gy &&
      gy < b.gy + cfg.height
    ) {
      return b;
    }
  }
  return null;
}
