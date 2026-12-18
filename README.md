# Full-Stack Learning Journey

A structured, hands-on monorepo documenting my growth from React fundamentals to production-style full-stack applications. Each project is self-contained, runnable, and documented with the decisions behind it.

The goal is not to collect tutorials. It is to understand every concept, rebuild each project from scratch, and show an honest progression in scope and quality.

## At a Glance

| Stage | Project | Type | Stack | Status |
| --- | --- | --- | --- | --- |
| 1 | [01-react-foundations](./web/frontend/01-react-foundations/) | Frontend | React 19, Vite, CSS | Built |
| 2 | [02-routing-and-apis](./web/frontend/02-routing-and-apis/) | Frontend | React, React Router, Fetch API | Built |
| 3 | [03-advanced-state](./web/frontend/03-advanced-state/) | Frontend | React, Context, `useReducer`, Zustand | Built |
| 4 | [04-fullstack-projects](./web/fullstack/04-fullstack-projects/) | Full-stack | React, Express, JSON persistence | Built |
| 5 | [05-express-and-apis](./backend/05-express-and-apis/) | Backend | Node.js, Express, SQLite, JWT, Zod, Vitest | Built |
| 6 | [06-meralo](./web/fullstack/06-meralo/) | Full-stack | Next.js 14, TypeScript, MySQL, Tailwind, PDFKit | Built |

See [ROADMAP.md](./ROADMAP.md) for the stage-by-stage plan and what each stage proves.

## Repository Structure

```text
.
├── web/                         # Browser-based applications
│   ├── frontend/                # Client-only apps (no owned server)
│   │   ├── 01-react-foundations/
│   │   ├── 02-routing-and-apis/
│   │   └── 03-advanced-state/
│   └── fullstack/               # Apps with both UI and server/database
│       ├── 04-fullstack-projects/
│       └── 06-meralo/
├── backend/                     # Standalone server/API projects
│   └── 05-express-and-apis/
├── mobile/                      # Planned mobile projects
├── README.md
└── ROADMAP.md
```

### Where a project goes

- `web/frontend/` — runs entirely in the browser; consumes external APIs.
- `web/fullstack/` — owns both a UI and a server/database.
- `backend/` — standalone API/service with no bundled UI.
- `mobile/` — native/mobile clients.

Stage numbers keep the learning order across these groups.

## Projects

### 1. React Foundations (`web/frontend/01-react-foundations`)
**Purpose:** Learn the React mental model by building, not copying.  
**Includes:** 9 interactive lessons, 3 mini-projects (TaskPocket, Weather Forecaster, Budget Tracker), hash routing, theme toggle, localStorage persistence.  
**Demonstrates:** components/JSX, props, events, `useState`, lists/keys, controlled forms, `useEffect`/`useRef`/custom hooks, derived state, immutable updates.  
**Run:** `cd web/frontend/01-react-foundations && npm install && npm run dev`

### 2. Routing & APIs (`web/frontend/02-routing-and-apis`)
**Purpose:** Build a real SPA with navigation, guards, and remote data.  
**Includes:** layout routes, dynamic user detail page, login stub, protected routes, 404.  
**Demonstrates:** React Router, `useParams`/`useNavigate`/`NavLink`, route protection + return-to-page, fetch with loading/error/ready states, `AbortController` cleanup.  
**Run:** `cd web/frontend/02-routing-and-apis && npm install && npm run dev`

### 3. Advanced State (`web/frontend/03-advanced-state`)
**Purpose:** Compare two state-management approaches on the same kind of problem.  
**Includes:** cart demo (Context + reducer) and todo demo (Zustand).  
**Demonstrates:** named reducer actions, shared state without prop drilling, selector-based subscriptions, derived totals/counts, choosing the right tool.  
**Run:** `cd web/frontend/03-advanced-state && npm install && npm run dev`

### 4. Full-Stack Basics (`web/fullstack/04-fullstack-projects`)
**Purpose:** Connect a React UI to a real API you own.  
**Includes:** notes client + Express server with JSON-file persistence.  
**Demonstrates:** REST verbs/status codes, client/server boundary, server-side validation, Vite dev proxy, loading/error handling.  
**Run:** server: `cd web/fullstack/04-fullstack-projects/server && npm install && npm run dev` (port 4000); client: `cd web/fullstack/04-fullstack-projects/client && npm install && npm run dev`

### 5. Express & APIs (`backend/05-express-and-apis`)
**Purpose:** Build a production-style API with real architecture and tests.  
**Includes:** Task Manager API (users, projects, tasks) with JWT auth and 21 tests.  
**Demonstrates:** layered architecture (routes/controllers/services/repositories), SQLite schema + foreign keys, bcrypt/JWT auth, Zod validation, ownership rules (404-not-403), pagination/filtering/sorting, Vitest + Supertest.  
**Run:** `cd backend/05-express-and-apis && npm install && npm run dev` (requires Node 22.5+). Test: `npm test`.

### 6. Meralo (`web/fullstack/06-meralo`)
**Purpose:** Ship a real product slice for small businesses in Lesotho.  
**Includes:** quotation system with auth, customers, PDF export, WhatsApp sharing, English/Sesotho UI.  
**Demonstrates:** Next.js App Router + TypeScript, MySQL schema/transactions, JWT cookie auth + middleware, Zod validation, server-owned totals, PDFKit generation, bilingual UI, Vitest.  
**Run:** see [project README](./web/fullstack/06-meralo/README.md) (requires Node 20+ and MySQL 8).

## Quick Start

Every project is independent:

```bash
cd <project-folder>
npm install
npm run dev
```

Check each project's `README.md` for prerequisites, environment variables, ports, and test commands.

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

Stages 1-6 are built and runnable. Remaining work is tracked in [ROADMAP.md](./ROADMAP.md): PostgreSQL migration + deployment/CI for Stage 5, and a native Sesotho copy review + deployment for Stage 6.
