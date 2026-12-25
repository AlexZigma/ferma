import { getNextExpansion } from "../data/map";
import { GameStore } from "../state/GameStore";

export function createTopBar(store: GameStore): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "top-bar";

  const gold = document.createElement("span");
  gold.className = "stat";

  const rubies = document.createElement("span");
  rubies.className = "stat";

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

  const xp = document.createElement("span");

  const reset = document.createElement("button");
  reset.textContent = "Сброс";
  reset.title = "Сбросить сохранение";
  reset.addEventListener("click", () => {
    if (confirm("Сбросить сохранение и начать заново?")) store.reset();
  });

  const update = (): void => {
    gold.textContent = `🪙 ${store.gold}`;
    rubies.textContent = `💎 ${store.rubies}`;
    const next = getNextExpansion(store.mapSize);
    expand.textContent = next
      ? `Карта ${next.size}×${next.size} · 💎${next.costRubies}`
      : `Карта ${store.mapSize}×${store.mapSize} (макс.)`;
    xp.textContent = `⭐ ${store.xp}`;
    reset.before(xp);
    expand.disabled = !next || store.rubies < next.costRubies;
  };
  update();
  store.subscribe(update);

  bar.append(gold, rubies, topup, expand, reset);
  return bar;
}
