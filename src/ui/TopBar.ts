import { getNextExpansion } from "../data/map";
import { GameStore } from "../state/GameStore";
import { createPill } from "./Pill";

const XP_PER_LEVEL = 100;

export function createTopBar(store: GameStore): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "top-bar";

  const gold = createPill("🌾");
  const rubies = createPill("💎", "ruby");
  const xp = createPill("", "xp");

  // Демо-кнопка пополнения донатной валюты.
  // Рубины нельзя заработать в игре — они покупаются только за реальные деньги.
  const topup = document.createElement("button");
  topup.className = "ruby-topup";
  topup.textContent = "+💎";
  topup.title = "Пополнить рубины (демо-заглушка). Рубины — донатная валюта.";
  topup.addEventListener("click", () => {
    store.topUpRubies(100);
  });

  const expand = document.createElement("button");
  expand.addEventListener("click", () => {
    const next = getNextExpansion(store.mapSize);
    if (!next) return;
    const q = `Расширить карту до ${next.size}×${next.size} за 💎${next.costRubies}?`;
    if (confirm(q)) store.expandMap();
  });

  const reset = document.createElement("button");
  reset.textContent = "Сброс";
  reset.title = "Сбросить сохранение";
  reset.addEventListener("click", () => {
    if (confirm("Сбросить сохранение и начать заново?")) store.reset();
  });

  const update = (): void => {
    gold.set(store.gold.toLocaleString("ru-RU"));
    rubies.set(store.rubies.toLocaleString("ru-RU"));
    const current = store.xp % XP_PER_LEVEL;
    xp.set(`${current} / ${XP_PER_LEVEL}`, current / XP_PER_LEVEL);
    xp.root.lastElementChild!.textContent = String(
      Math.floor(store.xp / XP_PER_LEVEL) + 1,
    );
    xp.root.title = `Всего опыта: ${store.xp}`;

    const next = getNextExpansion(store.mapSize);
    expand.textContent = next
      ? `Карта ${next.size}×${next.size} · 💎${next.costRubies}`
      : `Карта ${store.mapSize}×${store.mapSize} (макс.)`;

    reset.before(xp.root);
    expand.disabled = !next || store.rubies < next.costRubies;
  };
  update();
  store.subscribe(update);

  bar.append(gold.root, rubies.root, topup, expand, reset);
  if (import.meta.env.DEV) {
    const cheat = document.createElement("button");
    cheat.textContent = "💰 Тест";
    cheat.onclick = () => {
      store.addGold(100000);
      store.topUpRubies(1000);
    };
    reset.before(cheat);
  }
  return bar;
}
