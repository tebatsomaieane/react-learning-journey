# Web

Browser-based web projects: client-only frontends, full-stack apps, and standalone web APIs.

## Frontend (`frontend/`)

Client-only apps - they run in the browser and call external APIs rather than owning a server.

- `01-react-foundations` - React fundamentals, hooks, and three beginner projects
- `02-routing-and-apis` - React Router, protected routes, real API fetching
- `03-advanced-state` - Context + `useReducer` and Zustand
- `07-focus-timer` - Pomodoro-style focus timer (hooks, persistence, Web Audio)
- `08-reading-list` - Reading list in vanilla TypeScript + Vite (no framework)

## Full-stack (`fullstack/`)

Apps that own both a UI and a server/database.

- `04-fullstack-projects` - React client + Express API (JSON persistence)
- `06-meralo` - Next.js + MySQL quotation system (EN/ST)
- `10-nestjs-notes` - NestJS + TypeORM + JWT + Socket.IO notes app
- `11-django-notes` - Django 6 + DRF + JWT + SSE notes app
- `12-spring-notes` - Spring Boot 3.3 + JPA + JWT + SSE notes app

See [`frontend/README.md`](./frontend/README.md) and
[`fullstack/README.md`](./fullstack/README.md) for details.

## Backend (`backend/`)

Standalone web APIs with no bundled UI.

- `05-express-and-apis` - Express + SQLite task-manager API (JWT, validation, tests)

See [`backend/README.md`](./backend/README.md) for details.

Each project is self-contained with its own setup: the frontend apps use
`npm install` + `npm run dev`, while full-stack and backend apps have separate
API/client folders or their own toolchains (Django, Spring Boot, MySQL).

Back to the [repository overview](../README.md).
