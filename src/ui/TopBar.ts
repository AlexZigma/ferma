import { getNextExpansion } from "../data/map";
import { GameStore } from "../state/GameStore";

export function createTopBar(store: GameStore): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "top-bar";

  const gold = document.createElement("span");
  gold.className = "money";
  const goldValue = document.createElement("span");
  const coin = document.createElement("span");
  coin.className = "coin";
  coin.textContent = "🌾"; // значок на монете
  gold.append(goldValue, coin);

  const rubies = document.createElement("span");
  rubies.className = "money";
  const rubyValue = document.createElement("span");
  const gem = document.createElement("span");
  gem.className = "coin ruby";
  gem.textContent = "💎";
  rubies.append(rubyValue, gem);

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

  const XP_PER_LEVEL = 100;
  const xp = document.createElement("span");
  xp.className = "money xp";
  const xpValue = document.createElement("span");
  const level = document.createElement("span");
  level.className = "coin";
  xp.append(xpValue, level);

  const reset = document.createElement("button");
  reset.textContent = "Сброс";
  reset.title = "Сбросить сохранение";
  reset.addEventListener("click", () => {
    if (confirm("Сбросить сохранение и начать заново?")) store.reset();
  });

  const update = (): void => {
    goldValue.textContent = store.gold.toLocaleString("ru-RU");
    rubyValue.textContent = store.rubies.toLocaleString("ru-RU");
    const next = getNextExpansion(store.mapSize);
    expand.textContent = next
      ? `Карта ${next.size}×${next.size} · 💎${next.costRubies}`
      : `Карта ${store.mapSize}×${store.mapSize} (макс.)`;

    const current = store.xp % XP_PER_LEVEL;
    xpValue.textContent = `${current} / ${XP_PER_LEVEL}`;
    level.textContent = String(Math.floor(store.xp / XP_PER_LEVEL) + 1);
    xp.style.setProperty("--fill", `${(current / XP_PER_LEVEL) * 100}%`);
    xp.title = `Всего опыта: ${store.xp}`;
    reset.before(xp);
    expand.disabled = !next || store.rubies < next.costRubies;
  };
  update();
  store.subscribe(update);

  bar.append(gold, rubies, topup, expand, reset);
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
