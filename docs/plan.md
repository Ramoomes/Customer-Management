# ServiceFlow — execution plan

Реализация выполняется только по одной отдельно подтверждённой фазе.

## Phase 0 — bounded ecosystem audit

**Статус: завершён и утверждён 16 июля 2026 года.**

- Проверить текущие версии React/Vite и целесообразность `lucide-react`.
- Подтвердить, что таблица, dialog, даты, состояние и тесты закрываются нативными средствами.
- Проверить доступные skills только для UI QA, Cloudflare и GitHub.
- Рассматривать максимум три варианта на одну нерешённую задачу; записать один выбор и не возвращаться к нему без новых фактов.

Решение: React/Vite + JavaScript + CSS + `lucide-react`; `node:test`; без UI-kit, form/table/date/state/test библиотек, MCP и подагентов.

## Phase 1 — foundation

**Статус: завершён 16 июля 2026 года.**

- Создать минимальный React/Vite JavaScript проект.
- Добавить design tokens, базовый layout, Overview/Leads navigation и seed data.
- Реализовать безопасную загрузку и сохранение `localStorage`.
- Добавить favicon, title и meta description.

Проверка: dev server, загрузка seed data и production build.

## Phase 2 — Overview

**Статус: завершён 16 июля 2026 года.**

- Реализовать четыре вычисляемых показателя.
- Добавить Needs Attention и Recent Leads.
- Открывать выбранного лида из обоих списков.

Проверка: показатели совпадают с seed data и меняются после обновления лида.

## Phase 3 — Leads workspace

**Статус: завершён 16 июля 2026 года.**

- Реализовать поиск и два фильтра.
- Добавить desktop table и mobile cards.
- Добавить доступный `<dialog>` как drawer/full-screen details.

Проверка: поиск, фильтры, клавиатура, Escape и пустой результат.

## Phase 4 — lead workflow

**Статус: завершён 16 июля 2026 года.**

- Реализовать смену статуса и follow-up даты.
- Добавить заметки с timestamp.
- Обновлять показатели и сохранять изменения.
- Добавить Reset demo data с подтверждением.

Проверка: основной сценарий, reload, reset и повреждённый localStorage.

## Phase 5 — focused automated check

**Статус: завершён 16 июля 2026 года.**

- Использовать встроенный `node:test`, без тестового фреймворка.
- Проверить расчёт показателей, фильтрацию, overdue follow-up и восстановление seed data.

Проверка: `npm test` и `npm run build`.

## Phase 6 — release QA

**Статус: завершён 16 июля 2026 года.**

- Проверить 1440 px и 390 px в браузере.
- Проверить основной flow, focus, labels, contrast, empty states и консоль.
- Проверить отсутствие секретов, тестового мусора и неработающих действий.
- Исправлять только обнаруженные проблемы; не расширять MVP.

Готово: release checklist из `docs/brief.md` выполнен.

## Phase 7 — deployment

**Статус: завершён 16 июля 2026 года.**

Production: https://serviceflow-dashboard.pages.dev/
Способ публикации: Cloudflare Pages Direct Upload через Wrangler.

- Собрать `dist` и опубликовать `serviceflow-dashboard` в Cloudflare Pages.
- Если GitHub ещё не готов, использовать Wrangler Direct Upload и продолжать этот способ для данного Pages-проекта.
- Проверить публичный URL в приватном окне.

## Phase 8 — portfolio delivery

**Статус: выполняется. README и набор из 6 подписанных скриншотов завершены 16 июля 2026 года.**

- Создать README после готовности проекта.
- Подготовить обложку Overview, Leads table, lead drawer и mobile screen.
- Записать одно видео 30–45 секунд: attention list → lead details → note/follow-up → status → updated metrics.
- Подготовить английские title, role, описание, пять skills, live demo и позже GitHub link для Upwork.
