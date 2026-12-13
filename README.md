# Full-Stack Learning Journey

A structured, hands-on **full-stack portfolio**. Six self-contained projects take
the work from React fundamentals to production-style APIs with Express and a
production-shaped Next.js product - each project ships runnable code, written
notes, and work that grows in difficulty.

The goal is not to collect tutorials. It is to be able to explain every concept,
rebuild every project from scratch, and show a clear, honest progression from
beginner to full-stack developer.

**Stack:** React 19, Vite 8, React Router 7, Zustand 5, Next.js 14, TypeScript,
Tailwind CSS, Node.js, Express 4, SQLite (`node:sqlite`), MySQL (`mysql2`), JWT,
Zod, PDFKit, Vitest, plain CSS, Oxlint.

---

## Stages at a glance

| Stage | Project | Type | Course modules | Focus | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | [`01-react-foundations`](./web/frontend/01-react-foundations/) | Frontend | 1-9 | React core, hooks, and three beginner projects | Built |
| 2 | [`02-routing-and-apis`](./web/frontend/02-routing-and-apis/) | Frontend | 10-11 | React Router, protected routes, real API fetching | Built |
| 3 | [`03-advanced-state`](./web/frontend/03-advanced-state/) | Frontend | 12 | Context + `useReducer` and Zustand | Built |
| 4 | [`04-fullstack-projects`](./web/fullstack/04-fullstack-projects/) | Full-stack | 10 applied | React + Express CRUD with file persistence | Built |
| 5 | [`05-express-and-apis`](./backend/05-express-and-apis/) | Backend | 10, 14, 15 | Layered Express + SQLite API with JWT auth and tests | Built |
| 6 | [`06-meralo`](./web/fullstack/06-meralo/) | Full-stack | applied full-stack | Next.js + MySQL quotation system with auth, PDF, WhatsApp, EN/ST | Built |

See [`ROADMAP.md`](./ROADMAP.md) for the full module-to-stage map, what each
stage proves, and the design plan for the next stage.

---

## Repository layout

Projects are grouped by **application type**, then by whether they are
frontend-only or full-stack.

```text
.
├── web/                         browser-based applications
│   ├── frontend/                client-only apps (no server of their own)
│   │   ├── 01-react-foundations/
│   │   ├── 02-routing-and-apis/
│   │   └── 03-advanced-state/
│   └── fullstack/               apps that ship their own server/database
│       ├── 04-fullstack-projects/   React client + Express API
│       └── 06-meralo/               Next.js + MySQL quotation system
├── backend/                     server/API projects (consumed by a client)
│   └── 05-express-and-apis/         Express + SQLite task manager API
└── mobile/                      planned mobile projects
```

A project belongs in `web/frontend` when it runs entirely in the browser,
`web/fullstack` when it owns both a UI and a server/database, and `backend` when
it is a standalone API. Stage numbers preserve learning order across the groups.

---

## Why this repository

- **A visible progression.** Each stage builds on the previous one, and the
  status table is honest: built is built, planned is planned.
- **Runnable, not theoretical.** Every folder is an independent app with its own
  `package.json`, README, and docs.
- **Explained decisions.** Docs cover the *why* - data flow, state design,
  request cancellation, validation, and where real libraries fit.
- **Projects with purpose.** Each project practises the modules it follows and
  keeps a single source of truth for state.

---

## What each stage demonstrates

| Stage | Skills a reviewer can verify |
| --- | --- |
| 1. Foundations | Components, JSX, props, events, `useState`, lists and keys, controlled forms, `useEffect`, `useRef`, custom hooks, hand-rolled hash routing, theming, `localStorage` |
| 2. Routing & APIs | `BrowserRouter`, nested/layout routes, `useParams`, `useNavigate`, `NavLink`, 404s, protected routes with redirect + return-to-page, `fetch` with loading/error states, `AbortController` |
| 3. Advanced state | Context API, `useReducer` with named actions, derived totals, Zustand store with selectors, when to choose each tool |
| 4. Full-Stack Basics | React client consuming a REST API, Express routes, server-side validation, JSON file persistence, Vite dev proxy, client/server separation |
| 5. Express & APIs | Layered Express architecture, SQLite schema with foreign keys, JWT auth with hashed passwords, Zod validation, ownership rules, pagination, Vitest + Supertest tests |
| 6. Meralo | Next.js App Router, TypeScript, Tailwind, MySQL schema/transactions, JWT cookies + middleware, Zod validation, server-side totals, PDFKit generation, WhatsApp share flow, EN/ST UI, Vitest |

---

## Quick start

Each folder is independent. `cd` into it, install, and run.

```bash
# Stage 1 - React foundations (lessons + 3 projects)
cd web/frontend/01-react-foundations
npm install
npm run dev
```

```bash
# Stage 2 - Routing & APIs
cd web/frontend/02-routing-and-apis
npm install
npm run dev
```

```bash
# Stage 3 - Advanced state
cd web/frontend/03-advanced-state
npm install
npm run dev
```

```bash
# Stage 4 - Full-stack (two terminals)
# terminal 1: the Express API
cd web/fullstack/04-fullstack-projects/server
npm install
npm run dev

# terminal 2: the React client
cd web/fullstack/04-fullstack-projects/client
npm install
npm run dev
```

Vite prints the local URL (usually http://localhost:5173). The full-stack client
proxies `/api` to the Express server on http://localhost:4000.

```bash
# Stage 5 - Task Manager API (layered Express + SQLite + JWT + tests)
cd backend/05-express-and-apis
npm install
npm run dev      # API on http://localhost:4000
npm test         # 21 Vitest + Supertest tests
```

Stage 5 needs **Node.js 22.5+** because it uses the built-in `node:sqlite`
driver. Each folder's README explains its scripts and structure in more detail.

```bash
# Stage 6 - Meralo quotation system (Next.js + MySQL + PDF + EN/ST)
cd web/fullstack/06-meralo
npm install
cp .env.example .env.local   # set JWT_SECRET, DB_PASSWORD, DB_ADMIN_PASSWORD
npm run db:setup             # create database/user + apply schema
npm run db:seed              # optional demo account and quotations
npm run dev                  # http://localhost:3000
```

Stage 6 needs **Node.js 20+** and a running **MySQL 8** server. Demo login:
`demo@meralo.ls` / `demo1234`. `npm test` runs 29 unit tests; `npm run build`
produces the production server build without needing the API running.

---

## How the learning method works

Every topic in Stage 1 follows the same eight-step study method, and later stages
keep the same spirit: understand the reason before the syntax.

1. **Definition** - what the concept means.
2. **Purpose** - why it exists.
3. **Syntax** - how to write it.
4. **Explanation** - what each line does.
5. **Example** - a live demo to interact with.
6. **Practice** - tasks to do yourself.
7. **Common mistakes** - what to avoid and why.
8. **Assessment** - questions with hidden answers.

The rule for the whole repo: *if you cannot explain it, you do not know it yet.*

---

## Repository conventions

- **Grouping:** top level is the application type (`web/`, `backend/`, `mobile/`);
  web apps then split into `frontend/` and `fullstack/`.
- **Folder naming:** `NN-topic` (for example `02-routing-and-apis`). Numbers show
  reading order; the topic is descriptive.
- **Self-contained stages:** each folder owns its dependencies, scripts, docs,
  and README so it can be run and reviewed on its own.
- **One source of truth:** derived values (totals, counts, filtered lists) are
  computed during render, never stored separately.
- **Immutable updates:** state is always updated by creating new objects and
  arrays, never by mutating in place.
- **Honest scope:** a folder does not pretend to cover more than the modules it
  actually implements.

---

## Status and honesty

Stages 1-6 are built and runnable. Stage 5 ships a tested Task Manager API; the
remaining work there is PostgreSQL, deployment/CI, and a React client. Stage 6
ships Meralo, a Next.js + MySQL quotation system with custom auth, server-side
totals, PDFs, WhatsApp sharing and an English/Sesotho interface. Its Sesotho copy
still needs a native-speaker review, called out in the folder README.

Not included yet: a live hosted deployment and CI. The Stage 6 setup and
deployment paths are documented; no production environment is committed here.

