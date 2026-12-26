# Full-Stack Learning Journey

A structured, hands-on monorepo documenting my growth from React fundamentals to production-style backend and full-stack applications. Each project is self-contained, runnable, and documented with the decisions behind it.

The goal is simple: understand every concept, rebuild each project from scratch, and show an honest progression in scope and engineering quality.

## At a Glance

| Stage | Project | Type | Stack | Status |
| --- | --- | --- | --- | --- |
| 1 | [01-react-foundations](./web/frontend/01-react-foundations/) | Frontend | React 19, Vite, CSS | Built |
| 2 | [02-routing-and-apis](./web/frontend/02-routing-and-apis/) | Frontend | React, React Router, Fetch API | Built |
| 3 | [03-advanced-state](./web/frontend/03-advanced-state/) | Frontend | React, Context, `useReducer`, Zustand | Built |
| 4 | [04-fullstack-projects](./web/fullstack/04-fullstack-projects/) | Full-stack | React, Express, JSON persistence | Built |
| 5 | [05-express-and-apis](./web/backend/05-express-and-apis/) | Backend API | Node.js, Express, SQLite, JWT, Zod, Vitest | Built |
| 6 | [06-meralo](./web/fullstack/06-meralo/) | Full-stack | Next.js 14, TypeScript, MySQL, Tailwind, PDFKit | Built |
| 7 | [07-focus-timer](./web/frontend/07-focus-timer/) | Frontend | React 19, Vite, Web Audio, localStorage | Built |
| 8 | [08-reading-list](./web/frontend/08-reading-list/) | Frontend | TypeScript, Vite, DOM APIs, localStorage | Built |
| 9 | [01-pocket-tasks](./mobile/01-pocket-tasks/) | Mobile | Flutter, Dart, `shared_preferences` | Built |
| 10 | [10-nestjs-notes](./web/fullstack/10-nestjs-notes/) | Full-stack | NestJS, TypeORM, JWT, Socket.IO, React | Built |
| 11 | [11-django-notes](./web/fullstack/11-django-notes/) | Full-stack | Django 6, DRF, JWT, SSE, React | Built |
| 12 | [12-spring-notes](./web/fullstack/12-spring-notes/) | Full-stack | Spring Boot 3.3, JPA, JWT, SSE, React | Built |

See [ROADMAP.md](./ROADMAP.md) for the stage-by-stage plan and remaining work.

## Repository Structure

```text
.
├── web/                          # Web applications and APIs
│   ├── frontend/                 # Client-only apps (no owned server)
│   │   ├── 01-react-foundations/
│   │   ├── 02-routing-and-apis/
│   │   ├── 03-advanced-state/
│   │   ├── 07-focus-timer/
│   │   └── 08-reading-list/
│   ├── fullstack/                # Apps with both UI and server/database
│   │   ├── 04-fullstack-projects/
│   │   ├── 06-meralo/
│   │   ├── 10-nestjs-notes/
│   │   ├── 11-django-notes/
│   │   └── 12-spring-notes/
│   └── backend/                  # Standalone web API projects (no bundled UI)
│       └── 05-express-and-apis/
├── mobile/                       # Mobile applications
│   └── 01-pocket-tasks/          # Flutter (Dart) task app
├── README.md
└── ROADMAP.md
```

**Placement rules**
- `web/frontend/` — runs entirely in the browser; consumes external APIs.
- `web/fullstack/` — owns both a UI and a server/database.
- `backend/` — standalone API/service with no bundled UI.
- `mobile/` — native/mobile clients.

Stage numbers preserve learning order across these groups.

## Projects

### 1) React Foundations — `web/frontend/01-react-foundations`
**Purpose:** Build a solid React mental model through hands-on lessons and small apps.  
**What’s inside:** 9 interactive lessons + 3 mini-projects (TaskPocket, Weather Forecaster, Budget Tracker), hash routing, theme toggle, localStorage persistence.  
**Demonstrates:** components/JSX, props, events, `useState`, lists/keys, controlled forms/validation, `useEffect`/`useRef`/custom hooks, derived state, immutable updates.  
**Run:**
```bash
cd web/frontend/01-react-foundations
npm install
npm run dev
```

### 2) Routing & APIs — `web/frontend/02-routing-and-apis`
**Purpose:** Build a real SPA with navigation, route guards, and remote data.  
**What’s inside:** layout routes, dynamic user detail page, login stub, protected routes, 404 page.  
**Demonstrates:** React Router (`BrowserRouter`, nested routes), `useParams`/`useNavigate`/`NavLink`, protected routes with return-to-page, fetch with loading/error/ready states, `AbortController` cleanup.  
**Run:**
```bash
cd web/frontend/02-routing-and-apis
npm install
npm run dev
```

### 3) Advanced State — `web/frontend/03-advanced-state`
**Purpose:** Compare two state-management approaches on the same kind of problem.  
**What’s inside:** cart demo (Context + `useReducer`) and todo demo (Zustand).  
**Demonstrates:** named reducer actions, shared state without prop drilling, selector-based subscriptions, derived totals/counts, choosing the right tool for the job.  
**Run:**
```bash
cd web/frontend/03-advanced-state
npm install
npm run dev
```

### 4) Full-Stack Basics — `web/fullstack/04-fullstack-projects`
**Purpose:** Connect a React UI to an API you own.  
**What’s inside:** notes client + Express server with JSON-file persistence.  
**Demonstrates:** REST verbs/status codes, client/server boundary, server-side validation, Vite dev proxy, loading/error handling.  
**Run (two terminals):**
```bash
# API (http://localhost:4000)
cd web/fullstack/04-fullstack-projects/server
npm install
npm run dev

# Client (http://localhost:5173, proxies /api)
cd web/fullstack/04-fullstack-projects/client
npm install
npm run dev
```

### 5) Express & APIs - `web/backend/05-express-and-apis`
**Purpose:** Build a production-style REST API with real architecture and tests.  
**What's inside:** Task Manager API (users, projects, tasks) with JWT auth and automated tests.  
**Demonstrates:** layered architecture (routes -> controllers -> services -> repositories -> db), SQLite schema/foreign keys, bcrypt/JWT auth, Zod validation, ownership rules (404-not-403), filtering/sorting/pagination, Vitest + Supertest.  
**Run (Node.js 22.5+):**
```bash
cd web/backend/05-express-and-apis
npm install
npm run dev      # http://localhost:4000
npm test
```

### 6) Meralo — `web/fullstack/06-meralo`
**Purpose:** Ship a real product slice for small businesses in Lesotho.  
**What’s inside:** quotation system with auth, customers, PDF export, WhatsApp sharing, English/Sesotho UI.  
**Demonstrates:** Next.js 14 App Router + TypeScript, MySQL schema/transactions, JWT cookie auth + middleware, Zod validation, server-owned totals, PDFKit generation, bilingual UI, Vitest.  
**Run (Node.js 20+ and MySQL 8):** see the [project README](./web/fullstack/06-meralo/README.md) for env/setup (`db:setup`, `db:seed`, `npm run dev`).


### 7) Focus Timer - `web/frontend/07-focus-timer`
**Purpose:** A small, polished utility app to practice hooks and browser APIs.  
**What's inside:** Pomodoro-style timer with focus/break modes, task label, daily session count, and local persistence.  
**Demonstrates:** custom hooks (`useTimer`, `useLocalStorage`), end-timestamp timing (no drift), derived state, interval cleanup, Web Audio chime, optional notifications, accessible UI.  
**Run:**
```bash
cd web/frontend/07-focus-timer
npm install
npm run dev
```

### 8) Reading List - `web/frontend/08-reading-list`
**Purpose:** Practice a different web stack with a small, useful app.  
**What's inside:** Link-saving list with read/unread filter, duplicate/URL validation, and local persistence.  
**Demonstrates:** vanilla TypeScript + Vite (no framework), typed store, DOM rendering from state, `localStorage`, accessible controls.  
**Run:**
```bash
cd web/frontend/08-reading-list
npm install
npm run dev
```

### 9) Pocket Tasks - `mobile/01-pocket-tasks`
**Purpose:** Practice mobile fundamentals in a small, local-first app.  
**What's inside:** Flutter/Dart task list with add/complete/delete, filters, and on-device persistence.  
**Demonstrates:** Flutter widgets/state, immutable models, `shared_preferences` persistence, widget/unit tests, clean app structure.  
**Run (Flutter SDK required):**
```bash
cd mobile/01-pocket-tasks
flutter pub get
flutter run
flutter test
```

### 10) NestJS Notes - `web/fullstack/10-nestjs-notes`
**Purpose:** Learn modern backend architecture with NestJS.  
**What's inside:** Team Notes board with JWT auth, CRUD, ownership rules, Swagger, and WebSocket updates; React client.  
**Demonstrates:** modules/DI, middleware, guards, pipes, interceptors, filters, decorators, DTO validation, TypeORM, REST + WebSocket, Jest/Supertest.  
**Run:** see the [project README](./web/fullstack/10-nestjs-notes/README.md) (API on :4001, client on :5173).

### 11) Django Notes - `web/fullstack/11-django-notes`
**Purpose:** Learn Django/DRF backend patterns next to NestJS.  
**What's inside:** Team Notes board with JWT access/refresh, filters, ownership, SSE updates, Django admin, and seed data.  
**Demonstrates:** MVT, ORM/migrations/indexes, serializers, viewsets/routers, permissions, throttling, middleware, signals, SSE, OpenAPI, DRF tests.  
**Run:** see the [project README](./web/fullstack/11-django-notes/README.md) (API on :8000, client on :5173).

### 12) Spring Notes - `web/fullstack/12-spring-notes`
**Purpose:** Learn JVM backend architecture with Spring Boot.  
**What's inside:** Team Notes board with JWT + refresh rotation, JPA/Bean Validation, filters, interceptors, AOP, pagination, SSE updates, OpenAPI, and Actuator; React client.  
**Demonstrates:** DI/IoC, MVC flow, Spring Security, BCrypt, JPQL/EntityGraph, transactions, optimistic locking, validation, AOP, application events, SSE, MockMvc tests.  
**Run:** see the [project README](./web/fullstack/12-spring-notes/README.md) (API on :8081, client on :5173).

## Quick Start

Every project is independent. For the Node.js frontend projects:

```bash
cd <project-folder>
npm install
npm run dev
```

Full-stack projects run an API and a client in separate folders, and the Django,
Spring Boot, and Flutter projects use their own toolchains. Check each project's
`README.md` for prerequisites, environment variables, ports, and test commands.

## Engineering Guidelines

- **Self-contained projects.** Each folder owns its dependencies, scripts, docs, and README.
- **One source of truth.** Derive counts/totals/filtered lists at render time; do not duplicate state.
- **Immutable updates.** Never mutate state in place.
- **Validate at the boundary.** Client checks are UX; server validation is required.
- **Clear errors.** Use appropriate status codes and consistent error responses.
- **Secure by default.** Hash passwords, keep secrets in env vars, enforce auth/ownership server-side, never commit secrets.
- **Honest scope.** Built means runnable; planned means not built yet.
- **Document decisions.** READMEs explain what, how, and why.

## Status

Stages 1-12 are built and runnable. Remaining work is tracked in [ROADMAP.md](./ROADMAP.md) (Stage 5: PostgreSQL migration + deployment/CI; Stage 6: native Sesotho copy review + deployment).
