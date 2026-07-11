# 03 — Архитектура и стек

> Технические решения. Исполняется в Фазе 0–1, расширяется в 3–5.
> Отступление от списка зависимостей — только с согласования владельца.

## 1. Стек (зафиксировано)

| Слой | Выбор | Примечание |
|---|---|---|
| Движок | **Astro 6** + MDX | islands, ноль JS по умолчанию |
| Стили | vanilla CSS + токены (`src/styles/`), без Tailwind | полный контроль, читаемость для агентов |
| Контент | Content Collections + zod-схема | см. `docs/06-content-i18n.md` |
| i18n | нативный роутинг Astro, `/en/` + `/ru/` | § 4 |
| Сайдноуты | rehype-плагин (сноски → маргиналии) | референс: keith.is/post/tufte-sidenotes-in-astro |
| Wiki-ссылки | `@flowershow/remark-wiki-link`, obsidian-short | Фаза 3 |
| Бэклинки | свой build-скрипт → `graph.json` | Фаза 3; тот же JSON кормит `/graph` в Фазе 5 |
| Попапы | astro-digital-garden (stereobooster) или порт gwern popups.js | Фаза 4, решает исполнитель по результатам спайка |
| Поиск | Pagefind | Фаза 4 |
| Код | Shiki, темы light/dark через CSS-переменные | Фаза 2 |
| Графики | Vega-Lite (дефолт) → Observable Plot → D3 точечно | Фаза 5 |
| Анимация | CSS + IntersectionObserver-скрипт (~2 КБ) + GSAP-остров на обложках | `docs/04-animation-spec.md` |
| RSS/sitemap | @astrojs/rss, @astrojs/sitemap | Фаза 1 |
| OG-картинки | satori + resvg (или astro-og-canvas) при сборке | Фаза 2 |
| Аналитика | Cloudflare Web Analytics (beacon, без кук) | включаем с первого деплоя (решение владельца 07.07.2026); требует beacon-токен из Cloudflare-аккаунта |
| Комментарии | — | Giscus отклонён владельцем 07.07.2026: комментарии не нужны |
| Деплой | **Cloudflare Pages**, git push → deploy | § 7 |
| Исполняемый код | marimo → WASM/HTML экспорт, iframe-остров | Фаза 5 |

> **Почему не Astro 7** (решение 07.07.2026, согласовано с владельцем): Astro 7
> (вышел 22.06.2026) заменяет remark/rehype-пайплайн Rust-процессором Sätteri,
> а наши ключевые фичи — сайдноуты, wiki-ссылки, русская типографика,
> MDX-деградация для `.md`-экспорта — построены именно на remark/rehype.
> На v7 пришлось бы сразу включать легаси-режим `@astrojs/markdown-remark`,
> теряя смысл апгрейда. Обновляемся позже через `npx @astrojs/upgrade`,
> когда плагинная экосистема догонит.

## 2. Структура репозитория (целевая)

```
/
├── CLAUDE.md                  # конституция для агентов
├── README.md
├── docs/                      # проектная документация (этот пакет)
├── astro.config.mjs
├── package.json
├── public/
│   ├── fonts/                 # woff2-сабсеты
│   └── art/                   # обработанные cut-out'ы (webp/avif/png)
├── scripts/
│   ├── build-backlinks.mjs    # [[...]] → graph.json (Фаза 3)
│   ├── export-md.mjs          # .md-экспорт + llms.txt (Фаза 1, § 5)
│   └── fetch-art.mjs          # выгрузка+обработка public-domain искусства
├── src/
│   ├── content/
│   │   ├── blog/{en,ru}/…       # посты (.mdx/.md)
│   │   ├── essays/{en,ru}/…     # эссе
│   │   ├── experiments/{en,ru}/…
│   │   └── pages/{en,ru}/…      # about и др. одиночные страницы
│   ├── data/
│   │   ├── charts/…             # Vega-Lite JSON-спеки (декларативные!)
│   │   └── art-registry.json
│   ├── components/              # Astro-компоненты (+ редкие острова)
│   ├── layouts/                 # BaseLayout, EssayLayout, CoverLayout
│   ├── styles/                  # tokens.css, typography.css, themes.css…
│   ├── i18n/                    # словари UI-строк en.json / ru.json
│   └── pages/                   # роуты (тонкие, вся логика в layouts)
└── dist/                        # сборка (в .gitignore)
```

Принцип: **content / data / presentation разделены жёстко.** Владелец правит
`src/content/` из Obsidian, не зная об Astro. Интерактив читает JSON из
`src/data/` — никакой логики в MDX.

## 3. Content Collections

Общая zod-схема (детали и примеры — `docs/06-content-i18n.md`):

```ts
{
  title: string,
  description: string,
  date: Date, updated: Date?,
  lang: 'en' | 'ru',
  translationKey: string,     // связывает en/ru версии одной страницы
  translationStatus: 'original' | 'human' | 'machine' | 'none',
  tags: string[],
  draft: boolean = false,
  cover: { art: string?, alt: string }?,   // id из art-registry
  kind-специфичное: для experiments — status, links, dataset
}
```

## 4. i18n

- Роутинг: `/en/...` и `/ru/...` сабпатами; `defaultLocale: 'en'`,
  `prefixDefaultLocale: true` (обе локали явные, симметрия).
- Корень `/` — статическая страница: мгновенный JS-редирект по
  `navigator.language` + `<link rel="alternate" hreflang>` + видимые ссылки
  на обе версии (работает без JS и понятен краулерам).
- Переключатель языка в шапке: ведёт на ту же страницу через `translationKey`;
  если перевода нет — на индекс раздела с бейджем «этой страницы нет на …»
  (стратегия частичного перевода: **показываем только существующее, никаких
  авто-заглушек**; список непереведённого доступен как build-отчёт).
- UI-строки — в `src/i18n/{en,ru}.json`, никаких строк в компонентах.
- `hreflang`-альтернаты у каждой переведённой пары; sitemap с обеими локалями.

## 5. Агенто-читаемость (первоклассное требование)

1. **`.md`-экспорт каждой контентной страницы.** Механика: Astro-эндпоинт
   `src/pages/[...slug].md.ts` (`getStaticPaths` по всем коллекциям) отдаёт
   **исходный markdown** записи + YAML-frontmatter (title, date, lang, tags,
   canonical URL). URL-конвенция: `https://shipulin.md/ru/blog/post/` ↔
   `https://shipulin.md/ru/blog/post.md`. В `<head>` HTML-версии —
   `<link rel="alternate" type="text/markdown">`.
2. **MDX-компоненты обязаны деградировать в plain markdown.** Для каждого
   компонента определён текстовый эквивалент: `<VegaChart spec="x.json">` →
   ссылка на JSON-спеку + подпись; `<Sidenote>` → обычная сноска `[^n]`;
   `<Figure>` → `![alt](src)` + подпись. Экспортёр делает это заменой на уровне
   MDX-AST (remark-плагин с картой компонент → текст).
3. **`llms.txt`** — генерируется при сборке: карта сайта со структурой,
   однострочными описаниями и ссылками на `.md`-версии. **`llms-full.txt`** —
   полный дамп всего контента одним файлом (по локалям: `llms-full.en.txt`,
   `llms-full.ru.txt`). Спека: llmstxt.org.
4. **JSON-LD** (Person на /about, BlogPosting на постах) + OpenGraph.
5. Проверка в CI: у каждой HTML-страницы контента существует валидная
   `.md`-пара; `llms.txt` ссылается только на существующие файлы.

## 6. Производительность (бюджеты)

- Эссе без интерактива: ≤ 100 КБ передано (без шрифтов), **0 КБ тяжёлого JS**.
  Санкционированные микроскрипты (каждый ≤ 1 КБ, ревизия v2 10.07.2026):
  анти-мерцание темы (инлайн), copy-as-markdown (инлайн), гейт 3D-режима
  (движок 3D грузится динамическим import'ом только по клику), глаза знака ꙮ.
- Обложки: JS ≤ 60 КБ br (GSAP-остров лениво, `client:visible`).
- Шрифты: ≤ 4 файла на страницу, суммарно ≤ 220 КБ woff2 (variable-сабсеты).
- Изображения: AVIF/WebP через `astro:assets`, lazy, точные `sizes`.
- Lighthouse: Perf ≥ 95, A11y ≥ 95, SEO = 100. CLS < 0.05 (шрифтовые
  метрики-фоллбеки обязательны).

## 7. Деплой и домен

- **Cloudflare Pages**: подключить репозиторий GitHub
  `shipaleks/mynameisaleks`, build `npm run build`, output `dist/`.
  Превью-деплой на каждый PR — обязательный канал ревью для владельца.
- DNS shipulin.md → Cloudflare. Фактический статус на 07.07.2026: NS ещё у
  InnovaHosting (dns1/dns2.innovahosting.net), переезд на Cloudflare согласован
  с владельцем; апекс shipulin.md сейчас без A-записи (сайта на нём нет).
- ⚠️ **Незыблемо при переносе DNS:** поддомен `ux.shipulin.md` живёт на
  Yandex Cloud и должен там остаться. Текущая запись:
  `ux.shipulin.md CNAME d5dplr94dh8b2v2908pd.wnq2w1o5.apigw.yandexcloud.net`
  (API Gateway). В Cloudflare её воссоздать в режиме **DNS only** (серая тучка,
  без проксирования — иначе сломается TLS Яндекса).
- `main` — продакшен. Работа агентов — в ветках + PR (превью-URL в описании).
- Секретов в репо нет и не будет; аналитика — публичный beacon-токен.

## 8. Инструменты разработки

- `npm run dev/build/preview`; `npm run check` = astro check + eslint +
  валидация контент-схем + проверка `.md`-пар (§5.5).
- Визуальная верификация — chrome-devtools MCP (скриншоты, Lighthouse,
  performance trace) по протоколу из `docs/07-roadmap.md` §V.
- astro-agent-annotate (dev-toolbar) — опционально, для сессий с владельцем.
