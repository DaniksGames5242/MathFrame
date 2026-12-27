# GMS на занятии о параболах

В режиме исследования [доска](/docs/lesson-api.md) может открыть [пример из справочника](/data/examples/vershina-paraboly.gms). Пример сразу называет вершину, поэтому его стоит открывать вне самостоятельного задания. Сцену берём из репозитория. Текст вопроса, ответ языковой модели и содержимое URL не могут стать исходником GMS.

## Подключение

```js
import { mountScene } from '/assets/js/gms-embed.js';

const response = await fetch('/data/examples/vershina-paraboly.gms');
if (!response.ok) throw new Error('Не удалось загрузить пример');
let controls;
const view = await mountScene(host, await response.text(), {
  flush: true,
  onLessonReady(lesson) {
    controls = lesson;
    controls.setParams(api.getState().params);
  },
  onVar(name, value) {
    // Публикации асинхронны. Старое значение может прибыть после новой установки.
    const values = controls?.getState()?.values;
    if (!values || values[name] !== value || api.getState().params[name] === value) return;
    api.run({ type: 'set', params: values });
  },
  onSelect(hit) {
    const round = v => Math.round(v * 10) / 10;
    api.run({ type: 'point', point: { x: round(hit.x), y: round(hit.y) } });
    if (hit.kind === 'function') api.run({ type: 'select', object: 'curve' });
  },
});
const unsubscribe = api.on(({ type, state }) => {
  if (!controls) return;
  if (type === 'pause') controls.pause();
  if (type === 'frame' || type === 'resume') controls.resume();
  const values = controls.getState()?.values;
  if (values && Object.keys(state.params).some(k => state.params[k] !== values[k])) {
    controls.setParams(state.params);
  }
});
// При закрытии примера
// unsubscribe();
// view.destroy();
```

## Границы и последовательность событий

- `mountScene` возвращает объект с `frame` и `destroy()` после компиляции и вставки iframe. Получите контроллер в `onLessonReady`, когда сцена загрузилась. Сразу после этого вызывается обычный `onLoad`. Первые `onVar` могут прийти раньше или позже, поэтому для начальной синхронизации используйте `getState()`.
- `getState()` даёт снимок `{paused, step, camera:{x,y,zoom}, values, selection}`. Поле `values` содержит числа, строки и логические значения из `new Publish`. В `selection` находится последнее нажатие или `null`.
- `setParams({h:3,k:1})` возвращает `true` при успехе. Ошибка в любом поле отменяет всю запись и возвращает `false`. На запись доступны только объявленные числовые переменные с одним одноимённым прямым `new Publish` и одним ползунком с постоянными границами. Пример принимает `a` от −2 до 2 и `h`, `k` от −5 до 5 с шагом 0,1. При `a = 0` график становится горизонтальной прямой. Изменения от ползунка и от контроллера проходят через один канал `onVar`.
- `pause()` останавливает время сценария, `Update`, `animate` и отсчёт `wait`. Переход между слайдами сразу показывает уже активный шаг. Ручное управление остаётся доступным. `resume()` продолжает ход без скачка времени. Вершина в подписи вычисляется при перерисовке, в том числе на паузе.
- `onSelect({kind,name,x,y})` срабатывает на одиночное нажатие мышью или касание. Видимые именованные точки имеют приоритет (`point`), затем проверяется близость к видимой кривой (`function`), прочие нажатия дают `field` с `name:null`. Координаты места нажатия учитывают камеру. Близость к кривой сама по себе не доказывает принадлежность точки графику.
- `destroy()` или отписка от `attachFrame` отключает контроллер. Старый `getState()` возвращает `null`, `setParams()` возвращает `false`. При замене документа в iframe повторно срабатывает `onLessonReady`.
- Интерфейс рассчитан на обычный 2D-документ GMS с тем же источником, что и страница. Варианты 3D и совмещённые 2D/3D его не подключают. Для занятия `mountScene` и `mountHtml` берут KaTeX с самого сайта. После загрузки пример работает без сети. Справочник и экспорт сохраняют обычный способ подключения.

## Проверка

С установленным Playwright запустите `node tests/lesson-gms-browser.cjs`. При необходимости задайте путь к Chromium в `CHROMIUM_PATH`. Тест проверяет мышь, касания, клавиатуру, изменение нескольких чисел, остановку и возобновление часов, работу загруженного примера без сети и прежний способ встраивания. Сборку всех примеров проверяет `node tools/check-examples.mjs`.
