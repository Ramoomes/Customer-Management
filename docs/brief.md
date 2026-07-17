# ServiceFlow — product brief

## Цель

Создать самостоятельный портфолио-проект для Upwork: лёгкую панель обработки входящих заявок небольшой сервисной компании. Проект должен доказать, что разработчик умеет превращать понятную бизнес-проблему в аккуратный рабочий интерфейс.

## Пользователь и проблема

Основной пользователь — владелец небольшой клининговой компании с 2–15 сотрудниками. Он сам следит за заявками и рискует забыть ответить клиенту или назначить следующий контакт.

Главная ценность продукта: новые и просроченные заявки невозможно потерять среди остальных.

## Брендинг

- Продукт: **ServiceFlow**.
- Демонстрационная компания: **BrightNest Cleaning**.
- Рабочее название портфолио: **Service Business Lead Management Dashboard**.
- Cloudflare Pages project: `serviceflow-dashboard`.

## Главный сценарий

1. Владелец открывает Overview и видит заявки, требующие внимания.
2. Переходит в Leads или открывает заявку из Overview.
3. Находит клиента через поиск или фильтр.
4. Открывает подробности заявки.
5. Добавляет внутреннюю заметку.
6. Назначает дату следующего контакта.
7. Меняет статус заявки.
8. Сразу видит обновившиеся показатели; изменения сохраняются после перезагрузки.

## MVP

- Два рабочих представления: `Overview` и `Leads`.
- Overview: New Leads, Follow-ups Due, Booked This Month, Open Pipeline Value, Needs Attention и Recent Leads.
- Leads: поиск, фильтр по статусу, фильтр по follow-up, таблица на desktop и карточки на mobile.
- Подробности лида: контакты, услуга, параметры объекта, желаемые дата/время, диапазон цены, статус, follow-up и история заметок.
- Действия: изменить статус, изменить follow-up, добавить заметку, сбросить демонстрационные данные.
- Статусы: `New`, `Contacted`, `Quote Sent`, `Booked`, `Lost`.
- 10–12 реалистичных заявок BrightNest Cleaning с датами относительно первого запуска.
- Сохранение в `localStorage` под ключом `serviceflow.leads.v1`; повреждённые данные заменяются исходными.
- Полноценные desktop 1440 px и mobile 390 px версии.

## Данные лида

- ID, имя, email, телефон.
- Service: Standard Cleaning, Deep Cleaning, Move-Out Cleaning, Recurring Cleaning или Post-Construction Cleaning.
- Bedrooms, bathrooms, home size и ZIP.
- Estimated price range.
- Preferred date и time.
- Status и next follow-up date.
- Notes с текстом и временем создания.
- Created, updated и optional booked timestamps.

## Демонстрационный набор

При первом запуске приложение фиксирует `seedDate` и один раз вычисляет от него ISO-даты. Последующие перезагрузки не сдвигают даты. `Reset demo data` создаёт набор заново относительно дня сброса.

| Customer | Service | Estimate | Status | Follow-up | Назначение в демо |
|---|---|---:|---|---|---|
| Emma Wilson | Deep Cleaning | $220–260 | New | today | новая заявка, требующая ответа |
| Daniel Carter | Move-Out Cleaning | $280–340 | Contacted | -1 day | просроченный follow-up |
| Sophia Martinez | Recurring Cleaning | $180–220 | Quote Sent | today | отправленная оценка без ответа |
| Olivia Brown | Standard Cleaning | $120–150 | Booked | none | бронирование текущего месяца |
| Michael Davis | Post-Construction Cleaning | $380–460 | New | +1 day | крупная новая заявка |
| Ava Thompson | Deep Cleaning | $150–190 | Lost | none | закрытая потерянная заявка |
| Noah Anderson | Standard Cleaning | $180–220 | Contacted | +2 days | предстоящий контакт |
| Mia Robinson | Move-Out Cleaning | $250–310 | Booked | none | бронирование текущего месяца |
| Ethan Clark | Deep Cleaning | $280–340 | Quote Sent | -2 days | наиболее просроченная заявка |
| Isabella Lewis | Standard Cleaning | $120–150 | New | today | свежая небольшая заявка |
| James Walker | Recurring Cleaning | $190–230 | Booked | none | бронирование текущего месяца |
| Charlotte Hall | Post-Construction Cleaning | $360–440 | Quote Sent | +3 days | крупная открытая оценка |

Для каждого лида используются уникальные правдоподобные `@example.com` email, телефон в формате США, ZIP Austin, 1–4 bedrooms, 1–3 bathrooms, 700–2800 sq ft и preferred service date от +2 до +14 дней.

Начальные ожидаемые показатели:

```text
New Leads            3
Follow-ups Due       5
Booked This Month    3
Open Pipeline Value  $2,215
```

Seed notes короткие и деловые. Примеры: `Left a voicemail and sent the estimate.` и `Customer asked about pet-safe products.` Не использовать личные или реальные клиентские данные.

## Правила показателей

- New Leads: количество заявок со статусом `New`.
- Follow-ups Due: активные заявки с сегодняшним или просроченным follow-up.
- Booked This Month: заявки `Booked` в текущем месяце.
- Open Pipeline Value: сумма средних значений диапазона цены для `New`, `Contacted` и `Quote Sent`.

## Интерфейсный текст

Весь UI — на естественном американском английском, sentence case.

```text
Overview title:       Good morning, Sarah
Overview subtitle:    Here’s what needs your attention today.
Attention heading:    Needs attention
Attention helper:     Follow up today to keep these leads moving.

Leads title:          Leads
Leads subtitle:       Track every request from first contact to booking.
Search placeholder:   Search by name, email, phone, or service
Status filter:        All statuses
Follow-up filter:     All follow-ups

Drawer title:         Lead details
Sections:             Contact / Service details / Follow-up / Internal notes
Primary action:       Save changes
Secondary action:     Cancel
Note action:          Add note
Reset action:         Reset demo data
```

Status filter values: All statuses, New, Contacted, Quote Sent, Booked и Lost.

Follow-up filter values: All follow-ups, Overdue, Due today, Upcoming и Not scheduled.

Даты отображаются через `Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })`; деньги — через `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })`.

По умолчанию Leads сортируются по срочности: overdue, due today, upcoming, not scheduled; внутри группы — новые сначала.

## Состояния и обратная связь

- Empty search: `No leads match these filters.` и кнопка `Clear filters`.
- Empty attention list: `You’re all caught up.`
- No follow-up: `Not scheduled`.
- Overdue: `1 day overdue` / `{n} days overdue`, вместе с warning icon и цветом.
- Успешное сохранение: `Changes saved.` в компактной области `aria-live`.
- Успешный сброс: `Demo data restored.`
- Повреждённый localStorage: восстановить seed data и показать `Demo data was restored.`
- Пустая заметка не сохраняется; лимит заметки 500 символов, счётчик показывается после 400.
- Новая follow-up дата не может быть раньше сегодняшнего дня. Исторические seed-заявки могут быть просроченными.
- При выборе `Booked` фиксируется `bookedAt` и follow-up очищается. При выборе `Lost` follow-up также очищается.
- Drawer редактирует локальный draft. `Save changes` применяет статус и дату; `Cancel`, Escape или закрытие без сохранения отбрасывают draft.
- Добавление заметки сохраняется отдельным действием и сразу появляется первой в хронологии.
- Загрузочный skeleton не показывать: данные локальные и доступны синхронно.

## UX и визуальное направление

- Светлый спокойный B2B SaaS: белые поверхности, холодный серый фон, тёмный текст, синий акцент.
- Умеренная плотность, ясная иерархия, небольшие тени и радиусы 12–16 px.
- Desktop: компактная навигация, таблица и правый drawer.
- Mobile: простая навигация, карточки и полноэкранные подробности.
- Нативные элементы прежде библиотек: `<dialog>` для подробностей и `<input type="date">` для follow-up.
- Все интерактивные элементы доступны с клавиатуры, имеют видимый focus и понятные labels.
- Антиреференсы: тёмная «крипто-админка», glassmorphism, тяжёлые градиенты, декоративные графики, мелкий текст и неработающие разделы.

## Утверждённая design system

Концепция: **Calm operations workspace** — ежедневный рабочий инструмент, а не маркетинговый лендинг. Визуально спокойный, но не безликий.

Запоминающаяся функциональная деталь: **Attention lane**. На Overview отдельная компактная полоса показывает заявки, требующие контакта сегодня; в Leads просроченный follow-up отмечается короткой янтарной линией, иконкой и текстом. Цвет никогда не является единственным сигналом.

### Typography

- Plus Jakarta Sans: 400, 500, 600 и 700; один шрифт для цельности и меньшего числа загрузок.
- Fallback: `system-ui, -apple-system, "Segoe UI", sans-serif`.
- Размеры: 12 px helper, 14 px UI/table, 16 px body/control, 20 px section title, 28 px page title и KPI.
- Основной line-height 1.5; числовые показатели используют `font-variant-numeric: tabular-nums`.
- Нет огромных hero-заголовков, serif и декоративного monospace.

### Colors

```text
Background        #F8FAFC
Surface           #FFFFFF
Surface subtle    #F1F5F9
Text              #0F172A
Muted text        #64748B
Border            #E2E8F0
Primary           #2563EB
Primary hover     #1D4ED8
Success           #15803D
Warning           #B45309
Danger            #DC2626
Focus ring        #2563EB
```

- Status badges используют светлый tint плюс текст и иконку: New blue, Contacted slate, Quote Sent amber, Booked green, Lost red.
- Нормальный текст соответствует WCAG AA 4.5:1; focus ring не удаляется.

### Geometry and spacing

- Spacing scale: 4, 8, 12, 16, 20, 24, 32 и 40 px.
- Radius: 8 px badge, 10 px control, 14 px card/dialog.
- Control height: 40 px desktop, минимум 44 px mobile.
- Card shadow: только лёгкая граница и `0 1px 2px rgba(15, 23, 42, 0.06)`.
- Drawer получает более заметное отделение, но без blur и glassmorphism.

### Motion

- Hover/focus transitions: 160 ms ease-out.
- Drawer: 220 ms opacity + translateX.
- Никаких scroll reveal, GSAP и декоративных stagger-анимаций.
- При `prefers-reduced-motion: reduce` движения отключаются.

## Структура экранов

Desktop Overview:

```text
┌──────────────┬─────────────────────────────────────────────────────┐
│ ServiceFlow  │ BrightNest Cleaning                    Owner avatar │
│              ├─────────────────────────────────────────────────────┤
│ Overview     │ Good morning, Sarah                                 │
│ Leads        │ [New] [Follow-ups due] [Booked] [Pipeline value]   │
│              │                                                     │
│              │ Attention lane                                     │
│              │ ┌──────────────────────┐ ┌───────────────────────┐ │
│              │ │ Needs attention      │ │ Recent leads          │ │
│              │ │ due/overdue leads    │ │ newest requests       │ │
│              │ └──────────────────────┘ └───────────────────────┘ │
└──────────────┴─────────────────────────────────────────────────────┘
```

Desktop Leads:

```text
┌──────────────┬─────────────────────────────────────────────────────┐
│ Navigation   │ Leads                                               │
│              │ [Search________________] [Status ▾] [Follow-up ▾]  │
│              │ ┌─────────────────────────────────────────────────┐ │
│              │ │ Customer │ Service │ Estimate │ Follow-up │Status│ │
│              │ │ ...                                             │ │
│              │ └─────────────────────────────────────────────────┘ │
│              │                              ┌────────────────────┐ │
│              │                              │ Lead details drawer│ │
│              │                              └────────────────────┘ │
└──────────────┴─────────────────────────────────────────────────────┘
```

Mobile:

- Верхняя строка содержит BrightNest и компактное действие Reset в overflow menu.
- Overview cards располагаются 2×2, затем Attention lane и вертикальные списки.
- Переключение Overview/Leads находится в нижней навигации из двух пунктов.
- Leads отображаются карточками; поиск занимает всю ширину, фильтры находятся ниже.
- Lead details открывается как полноэкранный `<dialog>` с закреплённым заголовком и кнопкой закрытия.

## Референсы

- Pipedrive Leads Inbox: отдельный список лидов, быстрые фильтры и подробности без ухода со страницы.
  https://support.pipedrive.com/en/article/leads-inbox
- Jobber Client Hub: понятная терминология заявок сервисного бизнеса.
  https://www.getjobber.com/features/client-hub/

Референсы используются как источник паттернов, а не для копирования дизайна.

## Экосистема

Аудит завершён 16 июля 2026 года.

Утверждённый стек:

- React + Vite (`react` template) и JavaScript.
- Обычный CSS с небольшим набором design tokens.
- React state и `localStorage`, без state manager.
- Нативные `<dialog>` и `<input type="date">`.
- Простая собственная таблица, поиск и фильтры.
- `lucide-react` как единственная UI-зависимость: единый tree-shakable набор SVG-иконок улучшает визуальную цельность без UI-kit.
- Встроенные `node:test` и `node:assert` для чистых функций расчёта и фильтрации.
- Wrangler добавляется как dev dependency только на этапе Cloudflare-публикации.

Локальная среда проверена: Node `24.18.0`, npm `11.16.0`, Git `2.55.0` и Wrangler `4.93.0`. Node удовлетворяет текущим требованиям Vite.

Не устанавливать shadcn/ui, Radix UI, React Hook Form, Zod, Sonner, date-fns, TanStack Table, Recharts, Zustand, Redux, Motion или Playwright без новой подтверждённой потребности.

Skills по этапам:

- Ponytail — постоянно.
- `browser:control-in-app-browser` — интерактивная и responsive-проверка после крупных UI-этапов и перед релизом.
- `web-design-guidelines` — один финальный аудит UI-кода по актуальным правилам Vercel; не запускать после мелких изменений.
- `cloudflare` и `wrangler` — только публикация.
- `github:yeet` — только подготовка GitHub после отдельного подтверждения.
- `web-perf` — только если обычная финальная проверка выявит проблему производительности или доступности.

`UI/UX Pro Max` установлен как личный Codex skill из `nextlevelbuilder/ui-ux-pro-max-skill` и используется для генерации design system и финальной UI/UX-проверки. Его рекомендации подчиняются утверждённому MVP и Ponytail: skill не может самовольно добавлять библиотеки, GSAP, графики, новые страницы или расширять scope.

MCP-серверы, дополнительные плагины и подагенты этому проекту не нужны.

Источники решений:

- Vite Getting Started: https://vite.dev/guide/
- Lucide React: https://lucide.dev/guide/react
- HTML dialog: https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element
- Web Storage: https://html.spec.whatwg.org/multipage/webstorage.html
- Node test runner: https://nodejs.org/api/test.html
- Cloudflare Pages Direct Upload: https://developers.cloudflare.com/pages/get-started/direct-upload/

## Не входит

- Создание и удаление лидов.
- Авторизация, backend и база данных.
- Реальные звонки, email и SMS.
- Календарь, сотрудники и роли.
- Payments, invoices и полноценное управление заказами.
- Kanban, drag-and-drop и сложные графики.

## Готово, когда

- Главный сценарий работает без объяснений.
- Все видимые элементы имеют настоящее действие.
- Данные сохраняются и корректно сбрасываются.
- Нет ошибок консоли и production build проходит.
- Desktop и mobile интерфейсы удобны.
- Клавиатурная навигация и focus работают.
- Публичное демо открывается в приватном окне.
