# Decision log — redesign/editorial-v2

Формат: дата · решение · обоснование · источник конфликта (если был).

## 2026-07-12 (M0–M2)

1. **eslint ignores += .claude/, screens/, src/pages/dev/**. Базовая ветка имела
   красный `npm run check` (parsing error dev/engraving.astro — astro-идиома
   top-level return, не подавляется комментом); .claude/ добавила моя установка
   скиллов. Без зелёного check ratchet-ворота бессмысленны.
2. **Astro dev toolbar отключён** (`npx astro preferences disable devToolbar`,
   пишет в .astro/settings.json, dev-only). Тулбар фотобомбил скриншоты и был
   ошибочно принят за элемент сайта в первичном осмотре.
3. **Диалы: VARIANCE 5 / MOTION 3 / DENSITY 3**, чтение −2 по всем. Обоснование
   в 01-dials-and-read.md; не меняются до конца ветки.
4. **Cormorant и тёплая бумага остаются** — identity-override обоих скиллов
   (reflex-reject списки применяются к new-choices, не к принятому бренду).
5. **Ask-the-User шаги critique/shape выполнены автономно** — владелец явно
   разрешил работу без него; скоуп: все P0–P2 + D13–D16; вопрос «латиница
   в роли на RU-странице» отложен владельцу (финальный отчёт).
6. **Визуальные пробы shape**: image-gen в среде нет (объявленный skip по
   правилу shape.md) → живые CSS-инъекции на tokens-sample. Кандидат A победил
   B и контроль: radius 10/4, paper-raised #faf8f1 (= docs/02 §2.1; #ffffff
   был дрейфом ревизии 10.07), card-edge rgba(29,26,46,0.10) в light,
   step-5 cap 5.75rem, space-section 5–8rem. Скрины: screens/M2-probes/.
   Мотив: плоскость определяется гранью, а не сиянием; 10px читается
   «печатной плитой», а не SaaS-карточкой; B (без грани) тает в бумаге.
7. **Proof-строка вместо stat-row** (D4б): метрики остаются (санкционированный
   proof), меняется форма — одна тихая Label-строка. Конфликт «hero-metric ban
   vs proof» решён формой, не удалением.
8. **Ordinal изымается из секций, остаётся год-маркером листингов** (step-3,
   gild, без zero-padding) — бан numbered-eyebrows при сохранении
   «крупной гравюрной цифры» docs/02 §3.2.
9. **Experiments переходят со строя 3 карточек на строчную ленту** (унификация
   с blog) — снимает identical-card-grid и пустой низ (D8/D15). Карточки
   остаются только на home (двери, writing, lab).
10. **Reveal-закон L5**: `.is-in { animation: … both }` — дефолт видимый.
    Источник: D1 + impeccable «Reveal animations must enhance an already-visible
    default».
11. **G2 контраст-отчёт (все PASS)**: ink/paper 14.74, ink/raised 15.94,
    ink-soft/paper 6.59, ink-soft/raised 7.13, accent/paper 6.07,
    accent/raised 6.57, gild/paper 4.26 (декор ≥3), leaf/raised 4.70;
    dark: ink 14.54/12.29, ink-soft 6.95, accent 5.85, leaf 10.47, gild 8.91.
    Пороги: body ≥7, мета/ссылки ≥4.5, крупный декор ≥3. Шрифты: семейства
    не меняются → ≤4 файла/страницу сохраняется автоматически.
12. **Чекер дал ложную тревогу?** Нет: baseline 101 нарушение честно
    отражает scoped-хардкоды; SpatialNav (39) и font-sample (36) — exempt-
    кандидаты, остальные файлы доводятся до 0 по мере milestone'ов.
