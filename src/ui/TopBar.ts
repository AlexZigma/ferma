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

  const reset = document.createElement("button");
  reset.textContent = "Сброс";
  reset.title = "Сбросить сохранение";
  reset.addEventListener("click", () => {
    if (confirm("Сбросить сохранение и начать заново?")) store.reset();
  });

  const update = (): void => {
    gold.textContent = `🪙 ${store.gold}`;
    rubies.textContent = `💎 ${store.rubies}`;
  };
  update();
  store.subscribe(update);

  bar.append(gold, rubies, topup, reset);
  return bar;
}
