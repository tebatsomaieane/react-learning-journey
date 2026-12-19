# Roadmap

The single source of truth for where this journey is, what it proves, and what comes next. Each stage maps to course modules and ships as a runnable, documented folder.

**Status:** `Built` = complete and runnable. `Next` = current focus. `Planned` = designed, not started.

## Stage Map

| Stage | Folder | Type | Focus | Status |
| --- | --- | --- | --- | --- |
| 1 | `web/frontend/01-react-foundations` | Frontend | React core, hooks, 3 mini-projects | Built |
| 2 | `web/frontend/02-routing-and-apis` | Frontend | React Router, protected routes, data fetching | Built |
| 3 | `web/frontend/03-advanced-state` | Frontend | Context + `useReducer`, Zustand | Built |
| 4 | `web/fullstack/04-fullstack-projects` | Full-stack | React + Express CRUD, JSON persistence | Built |
| 5 | `backend/05-express-and-apis` | Backend | Layered Express API, SQLite, JWT, tests | Built |
| 6 | `web/fullstack/06-meralo` | Full-stack | Next.js + MySQL quotation system (product slice) | Built |
| 7 | `web/frontend/07-focus-timer` | Frontend | Pomodoro timer, custom hooks, persistence, browser APIs | Built |
| 8 | `web/frontend/08-reading-list` | Frontend | Vanilla TypeScript, DOM rendering, localStorage | Built |
| 9 | `mobile/01-pocket-tasks` | Mobile | Expo, React Native, TypeScript, AsyncStorage | Built |
| 10 | `web/fullstack/10-nestjs-notes` | Full-stack | NestJS, TypeORM, JWT, Socket.IO, React | Built |
| 11 | `web/fullstack/11-django-notes` | Full-stack | Django 6, DRF, JWT, SSE, React | Built |
| 12 | `web/fullstack/12-spring-notes` | Full-stack | Spring Boot 3.3, JPA, JWT, SSE, React | Built |

## Stage Details

### Stage 1 — React Foundations (Built)
**Folder:** `web/frontend/01-react-foundations`  
**Covers:** components/JSX, props/one-way data flow, events, `useState`, lists/keys, controlled forms/validation, `useEffect`/`useRef`/custom hooks, hash routing, theming.  
**Projects:** TaskPocket (todo), Weather Forecaster (live API), Budget Tracker.  
**Proves:** React mental model, immutable updates, derived state, controlled inputs.

### Stage 2 — Routing & APIs (Built)
**Folder:** `web/frontend/02-routing-and-apis`  
**Covers:** `BrowserRouter` layout routes, dynamic routes (`useParams`), `useNavigate`/`NavLink`, 404s, protected routes with redirect + return-to-page, fetch with loading/error/ready states, `AbortController` cleanup.  
**Proves:** SPA navigation, route-level access control, safe async data fetching.

### Stage 3 — Advanced State (Built)
**Folder:** `web/frontend/03-advanced-state`  
**Covers:** Context + `useReducer` cart with named actions/derived total; Zustand todo store with selectors/filters.  
**Proves:** choosing a state tool, centralizing transitions, keeping derived values out of state.

### Stage 4 — Full-Stack Basics (Built)
**Folder:** `web/fullstack/04-fullstack-projects`  
**Covers:** React client consuming a REST API; Express routes; server-side validation; JSON file persistence; Vite dev proxy.  
**Proves:** client/server boundary, REST verbs/status codes, validation on the server.

### Stage 5 — Express & APIs (Built)
**Folder:** `backend/05-express-and-apis`  
**Covers:** layered architecture (routes -> controllers -> services -> repositories -> db), SQLite schema/foreign keys, JWT auth + bcrypt, Zod validation, ownership rules, filtering/sorting/pagination, Vitest + Supertest (21 tests).  
**Remaining:** PostgreSQL + migrations; deployment/CI (logging, CORS hardening, pipeline); optional React client against this API.  
**Proves:** production-style API design, security basics, testable business logic.

### Stage 6 — Meralo (Built)
**Folder:** `web/fullstack/06-meralo`  
**Covers:** Next.js 14 App Router + TypeScript + Tailwind, MySQL schema/transactions, JWT cookie auth + middleware, Zod validation, server-owned totals, PDFKit PDFs, WhatsApp share flow, EN/ST UI, Vitest.  
**Remaining:** native-speaker Sesotho review; hosted MySQL + deployment/CI; optional logo uploads/public share links.  
**Proves:** end-to-end product slice with real constraints (multi-tenant data, auth, documents, i18n).


### Stage 7 - Focus Timer (Built)
**Folder:** `web/frontend/07-focus-timer`  
**Covers:** Pomodoro focus/break timer, custom hooks, `localStorage` persistence, end-timestamp countdown, Web Audio chime, optional notifications.  
**Proves:** small-scope product polish, hook composition, derived state, browser API integration.

### Stage 8 - Reading List (Built)
**Folder:** `web/frontend/08-reading-list`  
**Covers:** Vanilla TypeScript + Vite reading list, typed store, DOM rendering, URL validation, `localStorage`.  
**Proves:** working in a different (non-React) web stack with clean, typed state/render flow.

### Stage 9 - Pocket Tasks (Built)
**Folder:** `mobile/01-pocket-tasks`  
**Covers:** Expo + React Native + TypeScript task app, `FlatList`, `Pressable`, AsyncStorage persistence, accessibility labels.  
**Proves:** first mobile app with the same small-scope, local-first approach used in the web projects.


### Stage 10 - NestJS Notes (Built)
**Folder:** `web/fullstack/10-nestjs-notes`  
**Covers:** NestJS modules/DI, middleware, guards, pipes, interceptors, filters, DTO validation, TypeORM, JWT, REST + WebSocket, Swagger, Jest/Supertest.  
**Proves:** modern TypeScript backend architecture with a light React client.

### Stage 11 - Django Notes (Built)
**Folder:** `web/fullstack/11-django-notes`  
**Covers:** Django MVT, ORM/migrations/indexes, DRF serializers/viewsets/routers, JWT, permissions, throttling, middleware, signals, admin, SSE, OpenAPI, tests.  
**Proves:** a Python full-stack architecture with different backend patterns from NestJS.

### Stage 12 - Spring Notes (Built)
**Folder:** `web/fullstack/12-spring-notes`  
**Covers:** Spring Boot 3.3, DI/IoC, MVC filters/interceptors, Spring Security JWT + refresh rotation, BCrypt, CORS, Bean Validation, JPA/Hibernate, EntityGraph, transactions, optimistic locking, AOP, application events, SSE, pagination, OpenAPI, Actuator, MockMvc tests.  
**Proves:** a JVM full-stack architecture with mature framework conventions and explicit trade-offs.
## Later Milestones (Planned)

| Milestone | Depends on | Notes |
| --- | --- | --- |
| E-commerce frontend | 1-3 | Catalog, cart, search/filtering, shared state |
| Admin dashboard | 2-5 | Auth, role-based UI, CRUD tables, charts, API integration |
| Service marketplace capstone | All | Accounts, listings, requests, messaging, DB, deployment |

## How to Use This Roadmap

- Update status here and in the root README when a stage changes.
- Keep stage READMEs consistent with this file.
- Finish a stage end-to-end (code, docs, tests where relevant) before starting the next.
