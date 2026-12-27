export type ActionType =
  | "plow"
  | "plant"
  | "harvest"
  | "collect"
  | "feed"
  | "craft"
  | "animal";

const sec = 0.1;

export const ACTIONS: Record<ActionType, { label: string; sec: number }> = {
  plow: { label: "Вспашка", sec: 3 * sec },
  plant: { label: "Посадка", sec: 2 * sec },
  harvest: { label: "Сбор урожая", sec: 3 * sec },
  collect: { label: "Сбор", sec: 2 * sec },
  feed: { label: "Кормление", sec: 2 * sec },
  craft: { label: "Загрузка", sec: 2 * sec },
  animal: { label: "Заселение", sec: 2 * sec },
};

interface Action {
  type: ActionType;
  buildingId: string;
  run: () => unknown;
}

let queue: Action[] = [];
let startedAt = 0;

export const queuePosition = (buildingId: string): number =>
  queue.findIndex((a) => a.buildingId === buildingId);

export function enqueue(
  type: ActionType,
  buildingId: string,
  run: () => unknown,
): void {
  if (queuePosition(buildingId) >= 0) return; // одно действие на объект
  if (queue.length === 0) startedAt = Date.now();
  queue.push({ type, buildingId, run });
}

export function currentAction() {
  const a = queue[0];
  if (!a) return null;
  const progress = Math.min(
    1,
    (Date.now() - startedAt) / (ACTIONS[a.type].sec * 1000),
  );
  return { ...a, progress };
}

export function updateQueue(): void {
  const a = currentAction();
  if (!a || a.progress < 1) return;
  queue.shift();
  startedAt = Date.now();
  a.run();
}

export function removeFromQueue(buildingId: string): void {
  if (queuePosition(buildingId) === 0) startedAt = Date.now();
  queue = queue.filter((a) => a.buildingId !== buildingId);
}

export const clearQueue = (): void => {
  queue = [];
};
