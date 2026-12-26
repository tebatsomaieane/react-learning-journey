# NestJS Notes - Full Stack

A small, modern full-stack project built to teach backend architecture with **NestJS** and a light **React** client. It is a "Team Notes" board: register, log in, create/update/delete notes, and see changes pushed to other tabs over WebSocket.

## Stack

| Layer | Tech |
| --- | --- |
| API | NestJS 11, TypeScript, TypeORM + SQL.js (SQLite in JS), Passport + JWT, bcryptjs, class-validator, Swagger, Socket.IO |
| Client | React 19, Vite, TypeScript, socket.io-client |
| Tests | Jest + Supertest (e2e) |

## Run (two terminals)

```bash
# API - http://localhost:4001 (Swagger at /api/docs)
cd web/fullstack/10-nestjs-notes/api
cp .env.example .env
npm install
npm run dev
```

```bash
# Client - http://localhost:5173 (proxies /api and /socket.io to :4001)
cd web/fullstack/10-nestjs-notes/client
npm install
npm run dev
```

Register a user in the UI, then add notes. Open two tabs to see live updates.

| Script (api) | Purpose |
| --- | --- |
| `npm run dev` | Watch mode |
| `npm run build` | Compile to `dist` |
| `npm start` | Run compiled app |
| `npm test` | Run e2e tests (3 passing) |

| Script (client) | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with proxy |
| `npm run build` | Type-check + production build |
| `npm run preview` | Serve build |

## Structure

```text
10-nestjs-notes/
├── api/
│   ├── src/
│   │   ├── main.ts                  Bootstrap, global pipes/filters/interceptors, Swagger
│   │   ├── app.module.ts            Root module + global guard + middleware
│   │   ├── auth/                    Register/login, JWT strategy, auth service
│   │   ├── users/                   User entity + service (repository pattern)
│   │   ├── notes/                   Note entity, DTOs, controller, service, WebSocket gateway
│   │   ├── common/                  Guards, decorators, pipes, filters, interceptors, middleware
│   │   └── health/                  Public health endpoint
│   └── test/app.e2e.spec.ts         Full register → login → CRUD e2e test
├── client/
│   └── src/App.tsx                  UI, auth flow, CRUD, live updates
└── docs/concepts.md                 Backend concepts explained
```

## What it demonstrates

- Modules, controllers, providers, and dependency injection
- Custom middleware, guards, pipes, interceptors, exception filters, decorators
- DTO validation with whitelisting
- JWT auth vs public routes, bcrypt hashing, ownership checks
- TypeORM entities and repositories
- REST + WebSocket APIs and Swagger docs
- Vite dev proxy and live updates in the client

See [docs/concepts.md](./docs/concepts.md) for the full explanation.
