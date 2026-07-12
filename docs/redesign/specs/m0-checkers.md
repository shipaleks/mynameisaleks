# Спека: два детерминированных чекера CSS-дисциплины (M0)

Исполнитель: codex. Написать два Node-скрипта и вшить их в `npm run check`.
НИЧЕГО кроме перечисленных файлов не менять. Никаких `npm install` — ноль зависимостей,
только Node 22 stdlib (ESM, `.mjs`). Образец стиля кода и вывода: `scripts/check-md-pairs.mjs`
(прочитать перед началом). Комментарии в коде — английский.

## Файл 1: `scripts/check-css-discipline.mjs`

Назначение: гарантировать, что дизайн-значения берутся из токенов (`var(--…)`),
а не хардкодятся в scoped-стилях. Это главная защита от «кривых отступов и
несочетающихся кеглей».

### Что сканировать
- Все `<style>`-блоки (включая `is:global`) во всех `src/**/*.astro`.
- Все `src/styles/*.css` КРОМЕ `tokens.css`, `themes.css`, `fonts.css` (это
  единственные легальные дома для литералов).

Парсинг CSS — простым построчным/регексп-разбором деклараций `prop: value;`
внутри блоков (без вложенного парсера): достаточно точности уровня деклараций.
Игнорировать содержимое комментариев `/* … */`.

### Правило A — размерные литералы запрещены
Для деклараций со свойствами из семейств:
`font-size, letter-spacing, line-height, margin*, padding*, gap, row-gap, column-gap,
inset*, top, right, bottom, left, border-radius, border*-radius, transition, transition-duration,
transition-delay, animation, animation-duration, animation-delay`
значение обязано быть композицией из `var(--…)`, `calc()` над var(), и разрешённых литералов.

Разрешённые литералы (закрытый список):
- `0`, `0px`, `auto`, `none`, `normal`, `inherit`, `initial`, `unset`, `revert`
- проценты (`50%`), viewport-юниты (`vh vw dvh svh lvh vmin vmax`), `fr`
- ключевые слова свойств (`fit-content, min-content, max-content, ease, linear, infinite,
  forwards, backwards, both, alternate, running, paused` и имена анимаций/шрифтов не проверяем)
- числа без юнитов внутри `transition`/`animation` не бывают длительностями — но `Ns`/`Nms`
  литералы (`0.3s`, `200ms`) ЗАПРЕЩЕНЫ: длительности только `var(--dur-*)`. Исключение: `0s`, `0ms`.
- unitless line-height ЗАПРЕЩЁН как литерал (например `line-height: 1.4`) — только `var(--leading-*)`
  или разрешённые ключевые слова. (Дрейф интерлиньяжа — часть боли.)

### Правило B — цветовые литералы запрещены
Во всех сканируемых файлах запрещены: hex-цвета (`#fff`, `#f2efe6`), `rgb()/rgba()/hsl()/hsla()/oklch()/oklab()`
с числовыми аргументами, именованные цвета из CSS-палитры как значения color-несущих свойств
(`white, black, red …` — проверять по списку из ~20 частых имён, не по полному реестру).
Разрешены: `var(--…)`, `currentColor`, `transparent`, `inherit`, и `color-mix()` у которого
ЦВЕТОВЫЕ аргументы — только `var(--…)` или `transparent`.

### Правило C — px в @media только из множества брейкпоинтов
Собрать все `@media`-условия; любые `px`-значения в них обязаны принадлежать
константе `ALLOWED_BREAKPOINTS` в начале скрипта. Инициализировать константу
фактическим множеством, найденным в текущем коде (сначала прогнать сбор и
посмотреть, какие значения реально используются, перечислить их в константе
с комментарием `// trimmed in M2 blueprint`).

### Ratchet-механика
- Файл `scripts/css-discipline-baseline.json`: `{ "<relative path>": <violationCount> }`.
- Обычный запуск: посчитать нарушения per file; если для файла счётчик > baseline
  (отсутствие в baseline = 0) → перечислить нарушения этого файла (file:line,
  property, value, правило) и выйти с кодом 1. Если счётчик ≤ baseline — ок
  (но при < baseline напечатать подсказку «ratchet can be tightened: run --update-baseline»).
- `--update-baseline`: пересчитать и перезаписать baseline-файл текущими значениями.
- `--report`: подробный режим — для каждого файла: счётчик нарушений + СПИСОК
  использованных `var(--step-*)` и `var(--space-*)` (какие ступени шкалы и спейсинги
  файл употребляет) — нужен для сверки с «бюджетом шкалы» страницы.
- Первый запуск: сгенерировать baseline (`--update-baseline`) и оставить файл в репо.

### Вывод
Как в check-md-pairs: краткая строка `[check-css-discipline] OK — …` при успехе;
при провале — таблица нарушений и ненулевой exit.

## Файл 2: `scripts/check-theme-sync.mjs`

Назначение: тёмная палитра продублирована в двух местах и обязана совпадать дословно.

- Источник A: блок `[data-theme='dark'] { … }` в `src/styles/tokens.css`.
- Источник B: блок `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { … } }`
  в `src/styles/themes.css`.
- Распарсить оба в мапы `имя → значение` (нормализовать пробелы/переводы строк,
  многострочные значения типа box-shadow склеивать). В B игнорировать декларацию
  `color-scheme`.
- Сравнить: расхождение значений, отсутствующие или лишние ключи → напечатать
  постранично diff и exit 1.
- Дополнительно: каждый ключ тёмного блока обязан существовать в светлом
  `:root, [data-theme='light']` блоке tokens.css (dark ⊆ light по множеству имён);
  нарушение → exit 1.
- Успех: `[check-theme-sync] OK — N dark tokens mirrored.`

## Интеграция

В `package.json` дописать оба скрипта В КОНЕЦ существующей команды `check`
(после check-md-pairs), через `&&`:
`node scripts/check-css-discipline.mjs && node scripts/check-theme-sync.mjs`

## Верификация (обязательно выполнить)

1. `node scripts/check-css-discipline.mjs --update-baseline` → baseline создан.
2. `node scripts/check-css-discipline.mjs` → exit 0.
3. `node scripts/check-css-discipline.mjs --report` → показывает карту step/space per file.
4. `node scripts/check-theme-sync.mjs` → exit 0 (сейчас блоки синхронны).
5. Временно изменить одно значение в themes.css → чекер падает с diff → вернуть как было
   (проверить `git diff --stat`, что themes.css чист).
6. `npm run check` → exit 0.

В финальном ответе: перечислить созданные/изменённые файлы, привести итоговые
baseline-счётчики per file (топ-10) и вывод обоих чекеров.
