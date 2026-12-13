# Roadmap

The single source of truth for **where this journey is, what it proves, and what
comes next**. Each stage maps to course modules and ships its own runnable folder.

- **Status legend:** `Built` = complete and runnable, `Next` = current focus,
  `Planned` = designed but not started.

---

## Stage map

| Stage | Folder | Modules | Core skills | Delivery | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | `01-react-foundations` | 1-9 | Components, JSX, props, state, effects, hooks, forms | Lessons + 3 projects | Built |
| 2 | `02-routing-and-apis` | 10-11 | Router, URL params, protected routes, fetching, cancellation | 1 app | Built |
| 3 | `03-advanced-state` | 12 | Context, `useReducer`, Zustand | 2 focused demos | Built |
| 4 | `04-fullstack-projects` | 10 applied | React + Express, REST, validation, JSON persistence | Client/server app | Built |
| 5 | `05-express-and-apis` | 10, 14, 15 | Express, SQLite, JWT, validation, tests | Task Manager REST API | Built |
| 6 | `06-meralo` | applied | Next.js, TypeScript, MySQL, auth, PDF, WhatsApp, EN/ST | Quotation system | Built |

Projects are grouped by application type: `web/frontend`, `web/fullstack`,
`backend`, and `mobile`. See the [repository layout](./README.md#repository-layout).

---

## Stage 1 - React Foundations (Built)

**Folder:** [`web/frontend/01-react-foundations`](./web/frontend/01-react-foundations/) · **Modules 1-9**

- Components, JSX rules, props and one-way data flow, events, `useState`,
  conditional rendering and keys, controlled forms and validation, hooks.
- A hand-rolled hash router and a CSS-variable theme system make the mechanics of
  routing and theming visible before libraries hide them.

**Projects**

| # | Project | Level | Practises |
| --- | --- | --- | --- |
| 1 | TaskPocket (to-do) | Beginner | Modules 2-8: state, lists, forms, persistence |
| 2 | Weather Forecaster | Beginner-Intermediate | Modules 2, 5, 7, 9 + data fetching and cancellation |
| 3 | Budget Tracker | Beginner-Intermediate | Modules 2, 6, 7, 8, 9: derived totals, filtering, persistence |

**What it proves:** the React mental model and the daily habits - immutable
updates, derived state, controlled inputs, custom hooks.

---

## Stage 2 - Routing & APIs (Built)

**Folder:** [`web/frontend/02-routing-and-apis`](./web/frontend/02-routing-and-apis/) · **Modules 10-11**

- `BrowserRouter` with a layout route and nested pages.
- Dynamic routes (`/users/:id`) read with `useParams`; navigation with
  `useNavigate` and `NavLink`; a `*` 404 route.
- Protected routes redirect to login and return the user to the page they wanted.
- Data fetching from a public API with `loading`, `error`, and `ready` states.
- `AbortController` cleanup so stale responses cannot overwrite newer ones.

**What it proves:** real SPA navigation, route-level access control, and safe
async data fetching - the core of any client-side app.

---

## Stage 3 - Advanced State (Built)

**Folder:** [`web/frontend/03-advanced-state`](./web/frontend/03-advanced-state/) · **Module 12**

- **Context + `useReducer`:** a cart with named actions (`add`, `remove`, `clear`)
  and a derived total, shared without prop drilling.
- **Zustand:** a todo store with selector reads, filters, and multiple actions.
- A side-by-side comparison of when to reach for each tool.

**What it proves:** choosing the right state tool, centralizing transitions, and
keeping derived values out of state.

---

## Stage 4 - Full-Stack Basics (Built)

**Folder:** [`web/fullstack/04-fullstack-projects`](./web/fullstack/04-fullstack-projects/) · **Module 10 applied**

- React client consuming a REST API: `GET`, `POST`, `DELETE` with loading and
  error handling.
- Express server with JSON routes and server-side validation.
- File-based persistence in `server/data/notes.json` to stay dependency-light.
- Vite dev proxy so the client calls `/api/*` without CORS friction.

**What it proves:** the client/server boundary, REST verbs and status codes,
validation on the server, and a clean local full-stack workflow.

---

## Stage 5 - Express & Production APIs (Built)

**Folder:** [`backend/05-express-and-apis`](./backend/05-express-and-apis/) · **Modules 10, 14, 15**

Built as a layered **Task Manager API**: users own projects, projects contain
tasks, and every request is validated, authorized, and tested. It uses
`node:sqlite` (built into Node 22.5+) for persistence, bcrypt + JWT for auth,
Zod for validation, and a 21-test Vitest + Supertest suite.

**What is shipped**

- Layered architecture: routes -> controllers -> services -> repositories -> db,
  assembled in a single composition root (`createApp({ db, config })`).
- SQL schema with foreign keys and `ON DELETE CASCADE`; ownership enforced in
  services.
- JWT authentication (hashed passwords, generic login errors), protected routes.
- Validation at the boundary for body, params, and query.
- Task filtering, sorting, and pagination with an allow-listed SQL builder.
- Consistent error shape and a tested request lifecycle.

**Remaining within this stage**

1. **PostgreSQL + migrations** - replace the SQLite file, keep the repository
   interface so services do not change.
2. **Deployment and CI** - environment configuration, logging, CORS hardening,
   and a pipeline that runs lint + tests.
3. **React client** - reuse the Stage 1-3 patterns against this API.

The learning plan below is the reference the build followed; items 1-7 are
demonstrated in the shipped API.

**Learning plan**

1. **Node and Express fundamentals** - the request/response cycle, routing,
   middleware order, `express.json()`, error-handling middleware, environment
   variables, graceful shutdown.
2. **REST and API design** - resources, verbs, status codes, pagination,
   filtering, sorting, consistent error shapes, API versioning.
3. **Layered architecture** - separate routes, controllers, services, and data
   access so business logic is testable and framework-independent.
4. **Validation** - schema validation (for example Zod) at the boundary; never
   trust client input.
5. **Authentication and authorization** - sessions or JWTs, password hashing,
   protected routes, roles, and why auth belongs on the server.
6. **Persistence with SQL** - replace the JSON file with SQLite (then note the
   path to PostgreSQL), schema design, parameterized queries, and migrations.
7. **Testing** - unit tests for services and integration tests for routes with
   Vitest and Supertest.
8. **Deployment** - configuration, logging, CORS hardening, and deploying the
   API and client.

**Delivered project**

The **Task Manager API** in `05-express-and-apis`: users, projects, tasks,
ownership rules, validation, pagination, and auth - the full slice from HTTP to
business logic to database, with an automated test suite.

**What it proves:** designing and shipping a real API, not just CRUD routes -
separation of concerns, security, testing, and sound data modelling.

---

## Stage 6 - Meralo (Built)

**Folder:** [`web/fullstack/06-meralo`](./web/fullstack/06-meralo/) · **Applied full-stack**

A quotation system for small businesses in Lesotho: sign in, manage a business
profile and customers, build a quotation with line items and a discount,
download a professional PDF, and share it on WhatsApp. Prices are in Maloti and
the interface and PDFs work in English or Sesotho.

**What is shipped**

- Next.js 14 App Router with TypeScript and Tailwind; route groups for the auth
  shell and the signed-in app shell.
- MySQL 8 schema (users, businesses, customers, quotations, items) with foreign
  keys, indexes, and transactional `QT-0001` reference allocation.
- Custom auth: bcrypt passwords, 7-day HS256 JWT in an httpOnly cookie, edge
  middleware, and every query scoped to the signed-in business.
- Server-owned totals (`DECIMAL(12,2)`), Zod validation at the boundary, derived
  expiry, and create/edit/duplicate/delete flows.
- PDFKit A4 documents in English or Sesotho, plus WhatsApp `wa.me` share text and
  a Maloti-aware interface.
- Dashboard, searchable and filterable quotation list, customer directory,
  business profile, and language settings.
- 29 Vitest tests; lint and production build pass; the database-backed flow was
  smoke-tested locally against MySQL.

**Remaining**

- Native-speaker review of the Sesotho copy.
- A hosted MySQL instance and CI/deployment; optional logo uploads and public
  expiring share links.

**What it proves:** carrying the earlier patterns into a real product slice -
multi-tenant data, auth, SQL transactions, server-side validation, PDF
generation, bilingual UI, and honest scope.

---

## Later milestones

| Milestone | Depends on | Notes |
| --- | --- | --- |
| E-commerce frontend | Stages 1-3 | Products, cart, search and filtering, shared state |
| Admin dashboard | Stages 2-5 | Auth, role-based UI, CRUD tables, charts, API integration |
| Full-stack service marketplace | All stages | Capstone: accounts, listings, requests, messaging, database, deployment |

---

## How to use this roadmap

- When a stage is finished, update its status here and in the root README.
- Keep the stage map and the per-folder READMEs consistent; a reviewer should
  never find a "Done" project with no code, or a built project missing here.
- Prefer finishing a stage end-to-end (code, docs, tests where relevant) before
  starting the next one.
