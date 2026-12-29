# ServiceFlow — Lead Management Dashboard

ServiceFlow is a responsive lead-management dashboard for small service businesses. It helps an owner see which prospects need attention, track each request from first contact to booking, and keep follow-up work from being forgotten.

**Live demo:** [serviceflow-dashboard.pages.dev](https://serviceflow-dashboard.pages.dev/)

## Business problem

Small service companies often manage incoming requests through forms, calls, messages, and notes. Without a clear workflow, an interested customer can be lost simply because nobody followed up.

ServiceFlow turns that problem into one focused workflow:

1. See new and overdue leads on the Overview.
2. Find a customer through search and filters.
3. Review contact, property, service, and estimate details.
4. Add an internal note and schedule the next follow-up.
5. Move the lead through `New`, `Contacted`, `Quote Sent`, `Booked`, or `Lost`.
6. See the dashboard metrics update immediately.

## Features

- Overview with New Leads, Follow-ups Due, Booked This Month, and Open Pipeline Value.
- Needs Attention lane for due and overdue follow-ups.
- Recent lead activity.
- Search by customer name, email, phone, or service.
- Status and follow-up filters.
- Desktop table and mobile lead cards.
- Accessible lead-details drawer built with the native `<dialog>` element.
- Status and follow-up editing with business-rule validation.
- Internal notes with timestamps and a 500-character limit.
- Automatic KPI recalculation after lead updates.
- Local persistence and safe recovery through `localStorage`.
- Reset Demo Data action for repeatable demonstrations.
- Responsive layouts for desktop, tablet, mobile, and landscape screens.

## Screenshots

### Overview dashboard

![Overview dashboard with KPIs, follow-up alerts, and recent leads](docs/screenshots/01-overview-dashboard.png)

### Leads workspace

![Searchable and filterable desktop leads workspace](docs/screenshots/02-leads-workspace.png)

### Lead details drawer

![Customer, service, estimate, follow-up, and note details](docs/screenshots/03-lead-details-drawer.png)

### Follow-up workflow

![Editing a lead status, next follow-up date, and internal note](docs/screenshots/04-follow-up-workflow.png)

### Mobile lead cards

![Responsive mobile lead list with status and urgency indicators](docs/screenshots/05-mobile-lead-cards.png)

### Mobile lead details

![Responsive mobile lead-details workflow](docs/screenshots/06-mobile-lead-details.png)

## Demo data and persistence

The app starts with 12 fictional leads for **BrightNest Cleaning**. Names, email addresses, phone numbers, estimates, and property details are demonstration data only.

Changes are stored in the current browser under:

```text
serviceflow.leads.v1
```

No customer data is sent to a server. If stored demo data becomes invalid, the original dataset is restored automatically.

## Tech stack

- React 19
- Vite 8
- JavaScript
- CSS with project design tokens
- Lucide React icons
- Native `dialog`, date input, and browser storage APIs
- Node.js built-in test runner
- Cloudflare Pages

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

Run the focused logic checks:

```bash
npm test
```

## Quality checks

- KPI calculations, filtering, urgency ordering, storage recovery, and workflow rules are covered by automated checks.
- Production build completes without errors.
- UI reviewed at 375, 768, and 1440 px, including landscape layout.
- Keyboard focus, form labels, touch targets, reduced-motion support, empty states, and console output were reviewed before deployment.
- Dependency audit reports no known vulnerabilities.

## Project scope

This is a frontend portfolio project focused on product thinking, workflow design, responsive UI, and reliable browser-side behavior. It intentionally does not include authentication, a backend, a shared database, real email/SMS delivery, payments, staff roles, or calendar integrations.

Those services would be the next step for a production multi-user version, but they are not required to demonstrate the core lead-management workflow.

## Asset library for maintainers

Authorized project maintainers should consult the [Echo Unified Asset Library](https://github.com/Ramoomes/Echo/tree/feature/unified-asset-library/asset-library) (private; project filter: `Customer-Management`) before creating new reusable design material. This catalogue distinguishes verified storage from design approval. Existing build assets remain in this repository; private Drive identifiers are never published here.
