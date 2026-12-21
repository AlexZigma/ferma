## DEVLOG
- **Этап:** 7 (карта, прогресс-бары) и разделение на модули. Не скомпилировано и не проверено.
- **Сделано:** действия вынесены из `GameStore` в `systems/{economy,placement,plotActions,factoryActions,animalActions}.ts`; из `Engine` в `app/{clicks,hint,panels}.ts`; тайлы в `core/tiles.ts`. Урожай идёт только на склад, `rewardGold` удалён.
- **Следующий шаг:** проверить сборку и игру, сделать коммит; затем этап 8 или 9.
