# Контент «О себе» для shipulin.md

> Исходный материал для страниц About/CV и первых постов. Собрано из резюме,
> сопроводительных писем и обсуждений с Claude (2024–2026). Факты проверены
> по этим источникам; перед публикацией владелец делает финальную вычитку.
> Тон, который владелец предпочитает в текстах о себе: живой, открытый,
> без ИИ-шаблонов («The thing I learned... is a conviction» — антипример),
> активный голос, конкретные цифры.

---

## 1. Идентичность

- **Aleksei Shipulin / Алексей Шипулин** (в жизни — Лёша)
- Head of Product Research (UX + Market Research) в Yandex AI Search Engine
- Живёт в Париже (13-й аррондисман)
- Языки: русский (родной), английский, французский (базовый)
- Домен: shipulin.md
- 10+ лет в HCI и Human-AI Interaction; бэкграунд — научная социальная психология

## 2. Краткое позиционирование (для главной страницы)

Вариант самоописания, отточенный в переписках (EN):

> I believe AI will fundamentally shape the future of our world — and that LLMs are
> far from the final chapter. As an HCI researcher, I'm particularly interested not
> only in how people use LLMs, but also in how AI interacts with people and the
> broader environment. Today, this interaction remains largely one-directional:
> from people to AI. I believe the next frontier lies in designing interaction
> paradigms for models capable of continual learning and grounded in robust world
> models — where the flow of agency runs both ways.

Ключевой профессиональный инсайт (из cover letter к Mistral):

> We shouldn't just add AI to search. Instead, search should become a tool that
> empowers AI systems.

## 3. Текущая роль

**Head of Product Research (UX + MR), Yandex Search / AI Search Engine**
- Продукт: ~110M MAU
- Команда: 6 человек (3 UX-исследователя, 3 Market Research)
- Карьерная лестница внутри Яндекса: UX Researcher → Senior UX Researcher →
  UX Lead → Head of Product Research; уровень G17 (≈ L5/E5)
- AI-фокус: исследования интеграции AI и поиска (продукт «Нейро», позже
  ребрендинг AI-фич под «Alice»); AI-ответы достигли ~30% всех поисковых
  запросов (~570M запросов/месяц), рост общего числа запросов +7% YoY
  за счёт AI-ответов
- Направления: mixed-methods research, автоматизация исследований с помощью AI,
  HCI

## 4. Ключевые проекты (карточки для сайта)

**Grounded** — B2B SaaS «qualitative research at scale»: 1000+ запусков
исследований, ~1M обработанных ответов. Внутренние research-инструменты в сумме
сэкономили порядка 20+ человеко-лет работы.

**IAT для RLHF изображений** — флагманский научный проект. Адаптация Implicit
Association Test (психофизика, реакционное время) для неявной оценки изображений
YandexART по шести измерениям: эстетика, эмоциональный отклик, новизна, uncanny
valley, артефакты генерации, соответствие промпту. Геймифицированное веб-приложение;
валидация против explicit-RLHF данных показала сходимость и дополнительный сигнал
там, где явные оценки слепы (uncanny valley, тонкие эстетические различия).
Ключевая мысль: «humans aren't judges — they're perceivers»; неявные сигналы —
недоиспользованный источник фидбека для AI. Есть готовый длинный текст-нарратив
(из заявки в AMI Labs) — кандидат на первое эссе.

**AI Craft** (ex-Vibecrafting) — мультиагентный пайплайн для подбора и сборки
мебели (Claude Managed Agents / Scout agents + Blender). Представлен на хакатоне
Anthropic × Motier Ventures в Galeries Lafayette, июнь 2026.

**Crux** — кросс-форматный поисковик по подкастам, YouTube и рассылкам
(Astro / Mistral / Voxtral / Neon Postgres / Koyeb; дизайн-система в Figma).
В активной разработке.

**Eidetic** — автономный AI-голосовой интервьюер с обновлением гипотез
(Mistral-хакатон; дальше не развивается, но интересен как эксперимент).

**Transcribator** — пайплайн транскрибации Voxtral + Gemini.

**ИИван / MR Tracking Agent** — агент на Claude Agent SDK для коммуникаций
с панелью респондентов.

**Bot Voyage** (t.me/TestExcursoBot) — телеграм-бот с «environmental awareness»:
шеришь геопозицию — AI присылает факты, когда проходишь мимо чего-то интересного.
Пассивный, неинвазивный паттерн использования AI (в противовес камерам-очкам
и кулонам-рекордерам), без лишних проблем с приватностью.

**Papper** — iOS-приложение: сканер рукописных to-do-списков (ранний проект).

**Ранние Telegram-боты** для анализа опросов (B2B, OpenAI API).

**Обучение:** онлайн-семинар по Cursor/AI-разработке (~500 участников);
AI-воркшоп для лидерства Yandex Казахстан (Караганда, 2026).

**Хакатоны:** Telegram-хакатон (ноябрь 2024, escrow-проект), Mistral (Eidetic),
Anthropic × Motier Ventures (AI Craft), RAISE Summit Париж (июль 2026).

## 5. Более ранний опыт и образование

- **UX Researcher, USETICS (Москва), 2015** — True Intent Study для сайта
  крупнейшего российского мобильного оператора
- **UX Researcher Intern, USABILITYLAB (Москва), 2014–2015** — старт карьеры;
  проект Internet Banking Rank
- **Магистр социальной психологии, МГУ им. Ломоносова (2011–2018)**.
  Диссертация: «Модель межличностных отношений в виртуальных социальных сетях» —
  как цифровые следы предсказывают поведение пользователей
- Экспериментальная психология: годы дизайна reaction-time исследований,
  измерение когниции с миллисекундной точностью — этот инструментарий он
  перенёс в AI-продуктовые исследования

## 6. Интересы (для раздела about / тем будущих постов)

- **Европейская история искусства**: болонская школа (Карраччи, Доменикино),
  барочная живопись, архитектура; собственное провенанс-расследование картины
  Доменикино «Св. Иоанн Богослов» (Obsidian-vault с CLAUDE.md-конституцией
  исследования) — отличный материал для эссе на стыке искусствознания и AI-методов
- **Философия сознания**: Деннет, Чалмерс, Витгенштейн
- **Типографика** (отсюда и Tufte-эстетика сайта)
- **Кино** (Letterboxd; исследовал скрапер π-рейтинговых фильмов)
- **Историческая лингвистика**
- **Рационалистская эпистемология**, теория решений, вероятностное
  прогнозирование (Bayesian updating, Monte Carlo)
- Кофе: V60 pour-over, Kingrinder K6
- Инженерные хобби: личная VPN-инфраструктура (VLESS+Reality, свой CLI),
  локальная MCP-инфраструктура (Claude ↔ Telegram / Apple Mail / Calendar),
  personal knowledge base в духе Karpathy LLM Wiki / AGENTS.md

## 7. Контакты и ссылки (решение владельца 07.07.2026)

Публикуем четыре: email, Telegram, LinkedIn, GitHub. Letterboxd не публикуем.

- Email: shipaleks@gmail.com
- Telegram: [хэндл — уточнить у владельца]
- LinkedIn: [ссылка — уточнить у владельца]
- GitHub: https://github.com/shipaleks
- Colab со статтестами из USETICS-эпохи существует (ссылка была в резюме) —
  проверить актуальность

## 8. Что НЕ публиковать

Не выносить на публичный сайт: домашний адрес, детали визовых процессов
(Passeport Talent и пр.), инвестиционный портфель, семейные детали, детали
маршрутов поездок, внутренние метрики Яндекса, не согласованные к публикации.
Цифры из раздела 3 уже фигурировали в публичных резюме/письмах, но перед
публикацией стоит перепроверить, что они допустимы к раскрытию.

## 9. Идеи первых публикаций (из обсуждений)

1. «Как устроен этот блог» — мета-пост про стек и Tufte/Gwern-решения
2. Эссе про IAT-for-RLHF (perceivers vs judges) — текст почти готов
3. Provenance-расследование Доменикино — искусствознание × AI-агенты
4. Environmental awareness как паттерн AI-взаимодействия (на базе Bot Voyage)
5. «Search as a tool for AI» — инверсия парадигмы AI-поиска
