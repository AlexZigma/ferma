import { BUILDINGS } from "../data/buildings";
import { CROP_SPRITES } from "../data/cropSprites";
import { CROPS } from "../data/crops";
import { getItemConfig } from "../data/items";
import { PLANTS } from "../data/plants";
import { SPRITES } from "../data/sprites";
import { SURFACES } from "../data/surfaces";
import { GameStore } from "../state/GameStore";
import { closeModal, el, isModalOpen, openModal, refreshModal } from "./Modal";

export interface ShopPanelHandle {
  root: HTMLElement;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const GROUPS: [string, string][] = [
  ["plot", "Грядки"],
  ["factory", "Заводы"],
  ["pen", "Загоны"],
  ["decor", "Декор"],
  ["storage", "Хранение"],
  ["bonus", "Бонусы"],
];

function card(
  name: string,
  path: string | undefined,
  icon: string,
  info: string,
  price: number,
  enabled: boolean,
  buy: () => void,
): HTMLElement {
  const root = el("div", "card");
  const image = el("div", "card-image", path ? "" : icon);
  if (path) {
    const img = document.createElement("img");
    img.src = import.meta.env.BASE_URL + path;
    img.onerror = () => {
      image.textContent = icon;
    };
    image.append(img);
  }
  const button = el("button", "", `🪙 ${price}`) as HTMLButtonElement;
  button.disabled = !enabled;
  button.onclick = buy;
  root.append(
    el("div", "card-name", name),
    image,
    el("div", "card-info", info),
    button,
  );
  return root;
}

export function createShopPanel(store: GameStore): ShopPanelHandle {
  const seeds = () =>
    CROPS.map((c) =>
      card(
        c.name,
        CROP_SPRITES[`plot.ready.${c.id}`],
        getItemConfig(c.id)?.icon ?? "🌱",
        `Урожай: ${c.yieldAmount} шт.\nРост: ${c.growTimeSec / 3600} ч\nОпыт: ${c.xp}`,
        c.costGold,
        store.gold >= c.costGold,
        () => {
          store.selectSeed(c.id);
          closeModal();
        },
      ),
    );

  const buildings = (kind: string) => () =>
    BUILDINGS.filter((b) => b.kind === kind).map((b) =>
      card(
        b.name,
        SPRITES[b.id],
        "🏠",
        `Размер: ${b.width}×${b.height}`,
        b.costGold,
        store.gold >= b.costGold,
        () => {
          if (store.startPlacement(b.id)) closeModal();
        },
      ),
    );

  const headerExtra = el("div", "modal-header-extra");

  const rubies = el("span", "money");
  const rubyValue = el("span");
  const gem = el("span", "coin ruby", "💎");
  rubies.append(rubyValue, gem);

  const gold = el("span", "money");
  const goldValue = el("span");
  const coin = el("span", "coin", "🌾");
  gold.append(goldValue, coin);

  const buyCoinsBtn = el(
    "button",
    "modal-buy-coins",
    "Купить монеты",
  ) as HTMLButtonElement;
  buyCoinsBtn.onclick = () => {
    alert("Покупка монет пока в разработке (заглушка).");
  };

  headerExtra.append(rubies, gold, buyCoinsBtn);

  const syncHeader = (): void => {
    rubyValue.textContent = store.rubies.toLocaleString("ru-RU");
    goldValue.textContent = store.gold.toLocaleString("ru-RU");
  };

  const open = (): void => {
    syncHeader();
    openModal(
      "shop",
      "Магазин",
      [
        { label: "Семена", render: seeds },
        {
          label: "Растения",
          sub: [
            ["all", "Весь список"],
            ["tree", "Деревья"],
            ["bush", "Кусты"],
          ].map(([group, label]) => ({
            label,
            render: () =>
              PLANTS.filter((p) => group === "all" || p.group === group).map(
                (p) =>
                  card(
                    p.name,
                    SPRITES[p.id],
                    p.icon,
                    `Выручка: ${p.amount * (getItemConfig(p.itemId)?.sellGold ?? 0)}\nГотовность: ${p.timeSec / 3600} ч\nОпыт: ${p.xp}`,
                    p.costGold,
                    store.gold >= p.costGold,
                    () => {
                      if (store.startPlacement(p.id)) closeModal();
                    },
                  ),
              ),
          })),
        },
        {
          label: "Постройки",
          sub: GROUPS.filter(([kind]) =>
            BUILDINGS.some((b) => b.kind === kind),
          ).map(([kind, label]) => ({ label, render: buildings(kind) })),
        },
        {
          label: "Покрытие",
          render: () =>
            SURFACES.map((s) => {
              const node = card(
                s.name,
                SPRITES[`surface.${s.id}`],
                "🟫",
                "За одну клетку",
                s.cost,
                store[s.currency] >= s.cost,
                () => {
                  store.startBrush(s.id);
                  closeModal();
                },
              );
              if (s.currency === "rubies")
                node.querySelector("button")!.textContent = `💎 ${s.cost}`;
              return node;
            }),
        },
      ],
      headerExtra,
    );
  };
  const close = (): void => {
    if (isModalOpen("shop")) closeModal();
  };
  const toggle = (): void => (isModalOpen("shop") ? close() : open());

  store.subscribe(() => {
    if (isModalOpen("shop")) {
      syncHeader();
      refreshModal();
    }
  });

  store.subscribe(() => {
    if (isModalOpen("shop")) refreshModal();
  });

  return { root: document.createElement("div"), open, close, toggle };
}
