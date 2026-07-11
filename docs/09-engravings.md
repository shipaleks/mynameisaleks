# 09 — Трек «Обогащение гравюрами»

> Цель: сайт наконец показывает свой образный мир — серафимы, офанимы,
> небесные сферы, старая печать. Трек ведёт материал по конвейеру
> `candidate → approved → processed → placed`; после итерации 1 вайб
> становится видимым на живых страницах. Контекст: `docs/08` §2
> (художественный слой), `docs/02` §4 (правила работы с искусством),
> палитра и токены — `src/styles/tokens.css`.

## 0. Статусы и легенда

| Статус | Значение |
|---|---|
| `candidate` | найден, есть URL и метаданные; владелец ещё не смотрел |
| `approved` | владелец выбрал (процедура §3); можно скачивать сырьё |
| `rejected` | владелец отверг — остаётся в таблице с причиной, повторно не предлагать |
| `processed` | прошёл пайплайн §4, лежит в `src/assets/art/<id>/`, внесён в registry |
| `placed` | стоит на странице, скриншоты приняты |

Итерация 1 примерки прошла 11.07.2026 (владелец: «бери любые и примеряй,
потом поправим»): DORE-01, MAP-01, EZEK-03, HIER-02 — `placed`
(гало за знаком на главной, фон Lab-панели, 404, медальон яруса «О себе»);
DORE-02 и MAP-02 скачаны — `approved`. Остальные позиции — `candidate`.
Реестр — `src/assets/art/registry.json`; деливераблы — `public/art/*.webp`;
пайплайн — `scripts/art/process.py` (Pillow; мастера НЕ коммитятся —
воспроизводятся скриптом из gitignored `art/raw/`).

## 1. Критерии отбора

1. **Лицензия.** PD / CC0 — без ограничений; CC BY / CC BY-SA — допустимо
   (кредит в колофоне обязателен, для BY-SA помнить о share-alike на
   производные). Лицензию проверять НА КАЖДОМ файле, не на категории:
   в одной категории Commons соседствуют PD-сканы и CC-фото.
   ⚠ Фото мозаик в интерьере (Айя-София, Чефалу, Монреале) — почти всегда
   авторские фото под CC BY-SA, это не PD-Art; кредит фотографа обязателен.
2. **Разрешение.** Для hero/фонов — ≥ 2000px по длинной стороне; для
   виньеток/404 хватает 1000px. Низкое разрешение = искать другой скан того
   же листа (Internet Archive, Gallica), не апскейлить.
3. **Штрих дружит с дуотоном.** Гравюра/ксилография/схема — идеальны
   (линия → `--ink`). Мозаики — отдельный режим («свет свечей», §4.3).
4. **Тематическое попадание**: многоочитость, ангельские чины, колёса,
   сферы, звёздное небо, старая печать. Красивое, но мимо темы — не берём.

## 2. Кандидаты (24 позиции)

### 2.1. Доре — Данте, «Рай» (круги ангелов, Эмпирей)

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| DORE-01 | **Rosa Celeste** — Данте и Беатриче перед Белой розой Эмпирея (Paradiso, Canto 31) | Гюстав Доре, ок. 1867 | [Commons: Paradiso Canto 31.jpg](https://commons.wikimedia.org/wiki/File:Paradiso_Canto_31.jpg); варианты выше качеством в той же категории и в IA-сканах «Göttliche Komödie, 1871» | PD (автор умер 1883) | 858×952 — маловато; проверить варианты категории и IA | **hero главной** (концентрические круги из-под знака ꙮ), 3D-сцена |
| DORE-02 | **The Ninth Heaven** — точка света и девять огненных колец ангельских чинов (Canto 28) | Гюстав Доре, ок. 1867 | [Commons: plate 133, The Ninth Heaven](https://commons.wikimedia.org/wiki/File:Gustove_Dore,_The_Divine_Comedy,_Paradise,_plate_133,_The_Ninth_Heaven.jpg); там же `Par 28.jpg` | PD | уточнить на файле | обложка **Lab** (буквально «колёса в колёсах»), референс орбит 3D-режима |
| DORE-03 | Резерв: вся категория Paradiso — 16 канто-подкатегорий (Canto 01–33), в т.ч. Canto 14 (крест света), Canto 27 | Гюстав Доре | [Commons: Category:Gustave Doré - Paradiso](https://commons.wikimedia.org/wiki/Category:Gustave_Dor%C3%A9_-_Paradiso) | PD (сканы) | разные | обложки эссе, OG-образы |

### 2.2. Доре — «Потерянный рай» (ангельские сонмы)

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| DORE-04 | «Heaven rung with jubilee…» (Book III) — кольца ликующих ангелов вокруг света | Гюстав Доре, 1866 (Cassell) | [Commons: Category:Illustrations of Paradise Lost by Gustave Doré](https://commons.wikimedia.org/wiki/Category:Illustrations_of_Paradise_Lost_by_Gustave_Dor%C3%A9); hi-res сканы книги: [Internet Archive](https://archive.org/details/paradiselostillu00miltuoft) | PD | из IA-скана — высокое | hero-альтернатива DORE-01, тёмные «чернильные» секции |
| DORE-05 | «The heavenly bands down from a sky of jasper…» (Book XI) — сошествие воинств | Гюстав Доре, 1866 | те же категория + IA-скан | PD | из IA-скана | обложка Writing или тёмная секция |
| DORE-06 | Old Book Illustrations: плиты Paradise Lost с чистыми hi-res выкачками («Dreadful Was the Din», «High on a Throne») | Гюстав Доре, 1866 | [OBI: галерея Milton's Paradise Lost](https://www.oldbookillustrations.com/titles/miltons-paradise-lost/) | PD | 1500–2000px, вычищенные | 404 (адские плиты — с иронией), маргиналии |

### 2.3. Офанимы / видение Иезекииля («колёса в колёсах»)

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| EZEK-01 | **Видение Иезекииля** (меркава, колёса, тетраморф) | Маттеус Мериан, 1-я пол. XVII в. | [Commons: Ezekiel's vision.jpg](https://commons.wikimedia.org/wiki/File:Ezekiel%27s_vision.jpg) | PD | ⚠ 417×323 — только референс; hi-res искать в сканах «Icones Biblicae» на Internet Archive | **404** («семь глаз искали — не нашли») |
| EZEK-02 | Видение Иезекииля, Цюрихская Библия (ксилография школы Гольбейна) | Ганс Гольбейн мл. (круг), XVI в. | [Commons: Ezekiel's vision Zurich Bible.jpg](https://commons.wikimedia.org/wiki/File:Ezekiel%27s_vision_Zurich_Bible.jpg) | PD (PD-old-100) | уточнить на файле | 404-альтернатива, виньетка Lab |
| EZEK-03 | **Ezekiel's Wheels** — вихрь колёс, глаза в ободьях | Уильям Блейк, ок. 1803–05 (Boston MFA) | [Commons: William Blake Ezekiel's Vision](https://commons.wikimedia.org/wiki/File:William_Blake_Ezekiel%27s_Vision_ca_1803-5_Boston_Museum.jpg) | PD | уточнить на файле | about-ярус / эссе про восприятие; акварель — дуотон посадит в тон |
| EZEK-04 | Visioen van Ezechiël (⚠ это Иез. 37, долина костей, не колёса — брать только если понравится пластика) | Ян Колларт II по Мартену де Восу, изд. 1643 | [Rijksmuseum RP-P-1976-30-445-1](https://www.rijksmuseum.nl/en/collection/RP-P-1976-30-445-1) | PD/CC0 (Rijksstudio) | hi-res с сайта музея | маргиналии, резерв |

### 2.4. Небесные карты и сферы

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| MAP-01 | Harmonia Macrocosmica — **Planisphaerium Arateum** (сферы по Арату) | Андреас Целлариус, 1660/1708 | [Commons: файл](https://commons.wikimedia.org/wiki/File:Cellarius_Harmonia_Macrocosmica_-_Planisphaerium_Arateum.jpg); вся категория (125 файлов): [Category:Cellarius Harmonia Macrocosmica](https://commons.wikimedia.org/wiki/Category:Cellarius_Harmonia_Macrocosmica); hi-res Стэнфорд: [Public Domain Review](https://publicdomainreview.org/collection/the-celestial-atlas-of-andreas-cellarius-1660/) | PD (⚠ отдельные CC BY-SA фото в категории) | ~2900×2400 у лучших сканов | фон тёмной секции экспериментов, обложка Lab, декор 3D |
| MAP-02 | Harmonia Macrocosmica — **Haemisphaerium Stellatum Boreale Antiquum** (звёздное полушарие с фигурами созвездий) | Целлариус, 1660 | та же категория | PD | 2884×2428 | параллакс-слой звёзд 3D-режима, OG-фон |
| MAP-03 | **Firmamentum Sobiescianum sive Uranographia** — гравированные созвездия (полушария, отдельные таблицы) | Ян Гевелий, 1690 | [Commons: Category:Firmamentum Sobiescianum, sive uranographia](https://commons.wikimedia.org/wiki/Category:Firmamentum_Sobiescianum,_sive_uranographia) (54 листа + 2 полушария) | PD (⚠ выборочно CC BY-SA — смотреть файл) | до ~3200×2600 | тёмные секции, эксперименты, звёздный граф контента (стадия B 3D) |
| MAP-04 | **Urania's Mirror** — карточки созвездий с проколами-звёздами | Сидни Холл, 1824–25 | [Commons: Category:Urania's Mirror](https://commons.wikimedia.org/wiki/Category:Urania%27s_Mirror) (163 файла); первоисточник: [LoC item 2013645050](https://www.loc.gov/item/2013645050/) | PD (PD-old-100-expired) | высокое (Featured Pictures) | цветные акценты Lab-карточек; «дырки-звёзды на просвет» — метафора для hover |
| MAP-05 | **Птолемеевы сферы** — схема из Cosmographia | Пётр Апиан, 1524/1539 | [Commons: Ptolemaicsystem-small.png](https://commons.wikimedia.org/wiki/File:Ptolemaicsystem-small.png) (⚠ маленький); hi-res — сканы Cosmographia на [Internet Archive](https://archive.org/details/dr_text-page-to-prima-pars-huius-libri-de-cosmographi--geographi-principi-14336009) | PD | small → брать IA-скан | референс орбит 3D-режима, виньетка about-яруса |

### 2.5. Схемы небесных иерархий

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| HIER-01 | **Scivias I.6 «Хоры ангелов»** — девять чинов концентрическими кольцами (Рупертсбергский кодекс, fol. 38r) | Хильдегарда Бингенская, ок. 1151–79 (факсимиле — оригинал утрачен в 1945) | [Commons: 07angels-hildegard von bingen.jpg](https://commons.wikimedia.org/wiki/File:07angels-hildegard_von_bingen.jpg); категория [Scivias](https://commons.wikimedia.org/wiki/Category:Scivias) | PD | уточнить на файле | about-ярус («многоглазое восприятие»); кольца рифмуются со знаком ꙮ |
| HIER-02 | **Utriusque Cosmi** — гравированный титул (человек-микрокосм в сферах) | Роберт Фладд, 1617 | [Commons: Robert Fludd Utriusque cosmi.jpg](https://commons.wikimedia.org/wiki/File:Robert_Fludd_Utriusque_cosmi.jpg); категория [Utriusque Cosmi](https://commons.wikimedia.org/wiki/Category:Utriusque_Cosmi); контекст: [Public Domain Review](https://publicdomainreview.org/essay/robert-fludd-and-his-images-of-the-divine/) | PD | hi-res TIFF у [Science History Institute](https://digital.sciencehistory.org/works/fvm4tyd) | обложка Lab (схема = «декларативные данные» задолго до JSON) |
| HIER-03 | **Integra Naturae Speculum Artisque Imago** — зеркало природы и искусства, концентрический космос | Роберт Фладд, 1617–18 (скан Wellcome) | в той же категории Utriusque Cosmi | PD | высокое (Wellcome) | фоновый ornament обложек, OG |

### 2.6. Византийские мозаики серафимов

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| MOS-01 | **Серафим на парусе Айя-Софии** (шестикрылый, XIV в.) | мозаика, Константинополь | [Commons: Category:Seraphim in Hagia Sophia](https://commons.wikimedia.org/wiki/Category:Seraphim_in_Hagia_Sophia) (64 файла; есть 6016×4016) | ⚠ фото интерьера — как правило CC BY-SA; выбрать файл с чистой лицензией, кредит в колофон | до 6016×4016 | тёмная «чернильная» секция главной, about-ярус |
| MOS-02 | **Серафим собора в Чефалу** (свод пресвитерия, ок. 1148) | мозаика, Сицилия | [Category:Cefalù cathedral mosaics](https://commons.wikimedia.org/wiki/Category:Cefal%C3%B9_cathedral_mosaics) (есть вырезанный PNG 629×888) | проверить файл (PNG-вырезка — производная от фото) | 629×888 — на виньетку хватит | колофон, буквица-медальон |
| MOS-03 | **Серафим Неа Мони** (Хиос, XI в.) | мозаика | [Commons: Category:Seraphim in mosaics](https://commons.wikimedia.org/wiki/Category:Seraphim_in_mosaics) | проверить файл | уточнить | резерв для about-яруса |
| MOS-04 | **Серафимы и херувимы Монреале** (вокруг Пантократора, 1180-е) | мозаика, Сицилия | искать от [Category:Seraphim in mosaics](https://commons.wikimedia.org/wiki/Category:Seraphim_in_mosaics) и Duomo di Monreale; обзор: [Monreale Cathedral mosaics](https://en.wikipedia.org/wiki/Monreale_Cathedral_mosaics) | ⚠ CC BY-SA фото | разные | резерв; золото Монреале = калибровка `--gild` |

### 2.7. Рукопись с ꙮ и старая печать

| ID | Работа | Автор/год | Источник | Лицензия | Разрешение | Куда просится |
|---|---|---|---|---|---|---|
| MS-01 | **Псалтирь с восследованием, РГБ ф.304/I №308** — лист 243 об. со словом «серафими многоꙮчитїи» (родина глифа ꙮ), писец Игнатий, 1429 | Троице-Сергиева лавра | [lib-fond.ru: описание + полный PDF 186 МБ](https://lib-fond.ru/lib-rgb/304-i/f-304i-308/) (проверено, живо) | рукопись PD; скан РГБ — де-факто свободен для фрагмента с указанием шифра; кредит «РГБ ф.304/I №308, л. 243 об.» обязателен | PDF-скан среднего качества — вырезать разворот | **about-ярус / страница «что такое ꙮ»**, колофон, маргиналия на главной (заметка про ꙮ уже там) |
| MS-02 | **Св. Иоанн перед Богом и старцами** (престол, радуга, светильники — из «Апокалипсиса») | Альбрехт Дюрер, 1498 | [Met Open Access, объект 372969](https://www.metmuseum.org/art/collection/search/372969) — CC0, hi-res; вся серия: [Commons: Albrecht Dürer — Apocalypse](https://commons.wikimedia.org/wiki/Category:Albrecht_D%C3%BCrer_woodcut_series_-_Apocalypse) | **CC0** (Met OA) | высокое (Met) | обложка Writing (книга! старцы с книгами!), эссе-иллюстрации |

**Приоритет для итерации 1** (если владелец утвердит): DORE-01, DORE-02,
MAP-01/MAP-03, EZEK-01 (или EZEK-03), MOS-01, MS-01.

## 3. Процедура выбора владельцем

1. Агент делает **контактный лист**: dev-страница `/dev/art-preview` (за
   `import.meta.env.DEV`, в прод не попадает), на ней все `candidate` из §2
   рендерятся в дуотоне обеих тем, с ID и предполагаемым местом. Сырьё для
   превью — временные выкачки в `art/raw/` (в `.gitignore`); скачивание —
   после отмашки владельца.
2. Владелец проходит страницу и называет ID: «беру / не беру / беру, но не
   туда». Решения фиксируются в таблице §2 (статус + причина отказа).
3. `approved` → пайплайн §4. Владелец смотрит уже обработанный вариант в
   месте назначения (скриншоты обеих тем) → `placed` или доработка.
4. Порог итерации 1: **10–12 approved** (docs/08 §8 п.2), в прод идут 4–6.

## 4. Пайплайн обработки

Инструменты: ImageMagick + potrace (brew, локально; артефакты коммитятся —
**в npm и CI ничего не добавляем**, Astro-сборка получает готовые мастера).
Скрипты — `scripts/art/*.sh` (рукописные, по одному шагу).

Структура:

```
art/raw/<id>.<ext>            # сырьё как скачано — в .gitignore
scripts/art/process.py        # весь пайплайн (Pillow); мастера воспроизводимы
src/assets/art/registry.json  # реестр (§5)
public/art/<id>-*.webp        # деливераблы: маски (альфа!) и дуотон-бейки
```

⚠ Урок примерки 11.07: CSS `mask-image` с растром по умолчанию работает в
режиме `match-source` = АЛЬФА-маска; маска без альфа-канала даёт сплошной
прямоугольник. Пайплайн печёт маски как RGBA-webp с гравюрой в альфе
(+гамма >1 прореживает полутона) — `mask-mode: luminance` не нужен.

### 4.1. Нормализация (все кандидаты)

```sh
# грейскейл, срез желтизны бумаги и слабого фона, ограничение размера
magick art/raw/dore-01.jpg -colorspace Gray -level 6%,94% -resize 2400x2400\> \
  src/assets/art/dore-01/gray.png
```

Проценты `-level` калибруются на глаз по каждому листу: цель — бумага
уходит в чистый белый, штрих остаётся плотным.

### 4.2. Основной режим — «маска»: цвет отдаём CSS-токенам

Гравюра запекается **не в цвет, а в маску яркости**; красит её CSS. Светлая
тема даёт линии `--ink` на `--paper`, тёмная — автоматически «мел», без
второго ассета и без JS:

```sh
# белое = линия (для mask-mode: luminance)
magick src/assets/art/dore-01/gray.png -negate public/art/dore-01-mask.png
magick public/art/dore-01-mask.png -quality 82 public/art/dore-01-mask.webp
```

```css
.engraving {
  background-color: var(--ink); /* в тёмной теме сам станет «мелом» */
  -webkit-mask-image: url('/art/dore-01-mask.webp');
  mask-image: url('/art/dore-01-mask.webp');
  mask-mode: luminance;
  mask-repeat: no-repeat;
  mask-size: contain;
}
/* приглушённый фоновый слой hero:
   background-color: color-mix(in srgb, var(--ink) 20%, transparent) */
```

Компонент — `src/components/ArtCutout.astro` (заложен в docs/02):
принимает `id` из registry, ставит маску, подпись-этикетку и alt; без JS.
В `.md`-экспорте обязан деградировать в `<img src=duo-light>` с alt.

### 4.3. Режим «дуотон-бейк» (мозаики, OG-образы, RSS)

Там, где CSS-маска недоступна (OG-картинки, письма) или материал тональный
(мозаики), запекаем два варианта в цвета токенов:

```sh
# light: тени -> --ink #1d1a2e, света -> --paper #f2efe6
magick gray.png \( -size 1x256 gradient:'#f2efe6'-'#1d1a2e' -rotate 90 \) -clut duo-light.png
# dark: для мозаик — «свет свечей»: света -> «мел» #e9e5d9, тени -> #16131f + виньетка
magick gray.png \( -size 1x256 gradient:'#16131f'-'#e9e5d9' -rotate 90 \) -clut duo-dark-raw.png
magick duo-dark-raw.png \( +clone -fill black -colorize 100 -fill white \
  -draw 'circle %[fx:w/2],%[fx:h/2] %[fx:w/2],%[fx:h*0.08]' -blur 0x120 \) \
  -compose Multiply -composite duo-dark.png   # радиус/размытие калибровать
```

Направление градиента в `-clut` проверить на первом же файле (какой конец
попадает на тени) и зафиксировать в скрипте. Мозаики в светлой теме — только
содержательные иллюстрации с этикеткой, не фоны.

### 4.4. Зерно / растр (опционально, по месту)

```sh
magick gray.png -ordered-dither h4x4a halftone.png   # газетный растр
# или мягкое зерно: -attenuate 0.35 +noise Gaussian
```

Тест из конституции: «страница без него хуже?» — если нет, растр не нужен.

### 4.5. Cut-out по контуру

Первый проход — бесплатно через маску (§4.2): бумага сама исчезает.
Силуэтные вырезки — ручной контур поверх `gray.png`; автоматика (rembg
и пр.) на гравюрах рвёт штрих — не использовать.

### 4.6. Гравюра → SVG-пути (line-art для 3D-сцены)

```sh
brew install potrace   # включает mkbitmap
magick src/assets/art/dore-02/gray.png -resize 3000x pnm:- \
  | mkbitmap -f 8 -s 1 -t 0.45 - -o /tmp/dore-02.pbm
potrace /tmp/dore-02.pbm -s --tight -t 8 -O 0.4 -o src/assets/art/dore-02/line.svg
```

- Чистка SVG — рукописным node-скриптом `scripts/art/svg-clean.mjs`
  (метаданные, схлопнуть группы; **svgo не ставим** — запрет на новые
  npm-зависимости).
- В SVG никаких зашитых цветов: `fill="currentColor"`.
- Для контурных линий под stroke-dasharray-прорисовку — `autotrace
  -centerline` (brew) или вручную; бюджет line-art SVG ≤ 60 КБ, грузится
  только внутри 3D-чанка. Процедурный серафим стадии A уже живёт без
  трассировки — этот маршрут для фигур созвездий стадии B.

### 4.7. Форматы и Astro

- Контентные изображения — через `astro:assets` (`<Image>`/`getImage`):
  AVIF + WebP + fallback, ширины 480/960/1440/2400, `loading="lazy"`,
  `decoding="async"`; sharp уже внутри Astro — новых зависимостей нет.
- Маски в `public/art/`, WebP q80; бюджет маски hero ≤ 120 КБ, виньетки ≤ 40 КБ.
- Hero-фон не роняет LCP: слой декоративный (`aria-hidden`), в DOM после
  текста, `fetchpriority="low"`. Приёмка — Lighthouse ≥ 95.

## 5. Registry и колофон

`src/assets/art/registry.json` — единственный источник правды о материале.
Схема записи:

```json
{
  "id": "dore-01",
  "title": { "en": "Rosa Celeste (Paradiso, Canto 31)", "ru": "Небесная роза (Рай, песнь XXXI)" },
  "artist": "Gustave Doré",
  "date": "c. 1867",
  "source": "Wikimedia Commons",
  "sourceUrl": "https://commons.wikimedia.org/wiki/File:Paradiso_Canto_31.jpg",
  "license": "PD",
  "credit": "Gustave Doré, c. 1867 · Wikimedia Commons · PD",
  "status": "candidate",
  "files": { "gray": "…", "mask": "/art/dore-01-mask.webp", "duoLight": "…", "duoDark": "…", "line": null },
  "placements": ["home-hero"]
}
```

- Страница-колофон `/{lang}/colophon` генерируется из registry на билде:
  этикетка «автор, год · источник · лицензия» со ссылкой на оригинал.
  Для CC BY / BY-SA кредит фотографа обязателен.
- Дешёвый линтер в check-скрипт: `placed`-запись без license/credit валит
  `npm run build`.

## 6. Точки интеграции

### Итерация 1 — «вайб становится видимым» (максимум 4 места)

1. **Hero главной**: за/под знаком ꙮ — приглушённый фрагмент DORE-01
   (концентрические круги Розы), маска + цвет на уровне `--ink` 15–25%
   непрозрачности. Знак остаётся главным; гравюра — ореол вокруг него.
2. **Тёмный ряд экспериментов на главной**: фон — MAP-01 или MAP-03 в
   режиме «свет свечей» (§4.3), поверх — карточки.
3. **404**: EZEK-01/EZEK-03 (колёса) + строка «семь глаз искали — не нашли».
4. **About-ярус главной**: серафим MOS-01 как открывающий образ секции
   (дуотон-бейк, этикетка «Айя-София, XIV в.»).

### Итерация 2

- Обложки разделов Writing/Lab (MS-02 Дюрер / HIER-02 Фладд) и cover-этикетки.
- OG-образы из того же материала (docs/02 §4, Фаза 4).
- Разворот псалтыри MS-01 с подсветкой слова (страница «что такое ꙮ»).
- Колофон-страница из registry (§5).
- Гравюрные фигуры созвездий в 3D-сцене (стадия B звёздного графа, §4.6).
- Маргиналии и буквицы: виньетки из MOS-02, картуши Rijksstudio (CC0).

## 7. Чек-лист приёмки размещения

- [ ] лицензия файла проверена, запись в registry полная, кредит в колофоне;
- [ ] скриншоты light/dark × EN/RU × 375px/1440px;
- [ ] `prefers-reduced-motion` не ломается (образы статичны по умолчанию);
- [ ] Lighthouse ≥ 95 на затронутой странице, LCP не вырос;
- [ ] `.md`-экспорт страницы деградирует осмысленно (alt/подпись, без масок);
- [ ] тест сдержанности: «страница без этого образа хуже?» — да.

## 8. Открытые вопросы владельцу

1. DORE-01 против DORE-04 в hero: Данте (круги, узнаваемо) или Милтон
   (плотнее сонмы)? Можно оба на контактный лист.
2. Мозаики: достаточно одной (about-ярус) или пускаем и в тёмные секции?
   CC BY-SA кредиты фотографов в колофоне — ок?
3. Псалтырный лист: отдельная страница «что такое ꙮ» (кандидат в Writing)
   или только about-ярус?
4. Растр/зерно (§4.4) — пробовать вообще или сразу нет?
