# Task Manager API

> **Stage 5** · Course Modules 10, 14, 15 · A layered, tested REST API with
> Express, SQLite, and JWT authentication.

A production-style backend for a task manager: users own projects, projects
contain tasks, and every request is validated, authorized, and tested. It is the
full slice - HTTP, business logic, and database - without a framework hiding the
pieces.

---

## Run

Requires **Node.js 22.5+** (it uses the built-in `node:sqlite` driver) and npm.

```bash
npm install
npm run dev
```

The API starts on http://localhost:4000. On first run it creates a SQLite file at
`data/tasks.sqlite`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start with `node --watch` (auto-restart) |
| `npm start` | Start normally |
| `npm test` | Run the Vitest + Supertest suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run Oxlint |

### Configuration

Copy `.env.example` to `.env` and load it, or set environment variables directly:

```bash
PORT=4000
JWT_SECRET=replace-me-with-a-long-random-string   # required outside local dev
JWT_EXPIRES_IN=7d
DB_FILE=data/tasks.sqlite                          # use :memory: for ephemeral
```

To load a `.env` file with Node's built-in loader:

```bash
node --env-file=.env src/server.js
```

---

## Architecture

Each layer has one job. Controllers never touch SQL; repositories never decide
access rules. This is the separation a reviewer looks for.

```text
HTTP request
   │
   ▼
routes/         match URL + method, run validation and auth middleware
   │
   ▼
controllers/     translate HTTP <-> service calls (read req.validated, send JSON)
   │
   ▼
services/        business rules: ownership, hashing, tokens, pagination
   │
   ▼
repositories/    SQL only: prepared statements, row -> object mapping
   │
   ▼
db/              node:sqlite connection + schema (foreign keys on)
```

`src/app.js` is the **composition root**: it builds repositories -> services ->
controllers -> routers and returns an Express app. It receives `{ db, config }`,
which is what lets tests swap in an in-memory database and a throwaway secret.

```text
05-express-and-apis/
├── src/
│   ├── app.js                     Composition root (build the app)
│   ├── server.js                  Entry point (config, db, listen, shutdown)
│   ├── config.js                  Env-driven configuration
│   ├── db/
│   │   ├── index.js               createDatabase() + PRAGMA foreign_keys
│   │   └── schema.js              Tables, constraints, indexes
│   ├── middleware/
│   │   ├── authenticate.js        Bearer JWT -> req.user
│   │   ├── validate.js            Zod validation -> req.validated
│   │   └── errors.js              notFound + error handler
│   ├── validation/                Zod schemas per resource
│   ├── repositories/              SQL data access (user, project, task)
│   ├── services/                  Business logic (auth, project, task)
│   ├── controllers/               HTTP adapters
│   ├── routes/                    Routers mounted under /api
│   └── utils/                     ApiError, asyncHandler, password, token
├── tests/                         Vitest + Supertest (auth, projects, tasks)
├── .env.example
└── package.json
```

---

## Data model

```text
users (id, name, email UNIQUE, password_hash, role, created_at)
  └─1:N─ projects (id, owner_id -> users.id, name, description, created_at)
           └─1:N─ tasks (id, project_id -> projects.id, title, notes,
                         status[ todo|doing|done ], priority[ low|medium|high ],
                         due_date, created_at, updated_at)
```

Foreign keys use `ON DELETE CASCADE`: deleting a user removes their projects and
tasks. `PRAGMA foreign_keys = ON` is set per connection because SQLite disables
it by default.

---

## API

All `/api/projects` and `/api/tasks` routes require
`Authorization: Bearer <token>`. Errors use `{ "error": { "message", "details"? } }`.

| Method | Path | Body / query | Success |
| --- | --- | --- | --- |
| `GET` | `/api/health` | - | `200 { ok: true }` |
| `POST` | `/api/auth/register` | `{ name, email, password }` | `201 { user, token }` |
| `POST` | `/api/auth/login` | `{ email, password }` | `200 { user, token }` |
| `GET` | `/api/auth/me` | - | `200 { user }` |
| `GET` | `/api/projects` | - | `200 { data: Project[] }` |
| `POST` | `/api/projects` | `{ name, description? }` | `201 { data: Project }` |
| `GET` | `/api/projects/:id` | - | `200 { data: Project }` |
| `PATCH` | `/api/projects/:id` | `{ name?, description? }` | `200 { data: Project }` |
| `DELETE` | `/api/projects/:id` | - | `204` |
| `GET` | `/api/projects/:projectId/tasks` | `?status&priority&sort&order&page&limit` | `200 { data, pagination }` |
| `POST` | `/api/projects/:projectId/tasks` | `{ title, notes?, status?, priority?, dueDate? }` | `201 { data: Task }` |
| `GET` | `/api/tasks/:id` | - | `200 { data: Task }` |
| `PATCH` | `/api/tasks/:id` | any task field | `200 { data: Task }` |
| `DELETE` | `/api/tasks/:id` | - | `204` |

`Project` includes `taskCount` and `doneCount`. Task lists support filtering
(`status`, `priority`), sorting (`sort=created_at|due_date|priority|title`,
`order=asc|desc`), and pagination (`page`, `limit`).

### Try it

```bash
# Register and capture the token
curl -s -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

# Create a project (replace TOKEN)
curl -s -X POST http://localhost:4000/api/projects \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Launch","description":"Ship the API"}'

# Add a task to project 1
curl -s -X POST http://localhost:4000/api/projects/1/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Write docs","priority":"high"}'
```

---

## Design decisions

- **Built-in SQLite, not a native add-on.** `node:sqlite` keeps the project
  dependency-light and installable without compilers. The schema is plain SQL, so
  moving to PostgreSQL later is a driver change, not a rewrite.
- **Dependency injection at the composition root.** `createApp({ db, config })`
  makes the whole stack testable in-memory with no server and no shared state.
- **Validation at the boundary.** Zod schemas parse `body`, `params`, and `query`;
  handlers only read `req.validated`. Invalid input never reaches a service.
- **Auth is server-side.** Passwords are hashed with bcrypt; JWTs carry only
  `sub` and `role`. Login failures return one generic message so the API does not
  leak which emails exist.
- **Ownership returns 404, not 403.** A resource you do not own looks missing, so
  ids cannot be probed across accounts.
- **Allow-listed dynamic SQL.** Sorting and filtering are built from fixed maps,
  never from raw user strings, preventing SQL injection.
- **Consistent error shape.** One error middleware produces
  `{ error: { message, details? } }` for every failure.

---

## Testing

`npm test` spins up the app against an in-memory database for each test - no
running server, no leftover data. Supertest drives real HTTP requests.

Covered: registration (success, duplicate, validation), login (success, wrong
password), token handling (valid, missing, malformed), project CRUD, input
validation, ownership isolation, task CRUD, filters, pagination, and rejecting an
invalid status filter.

---

## What this stage proves

Designing and shipping a real API: layered separation of concerns, schema and
foreign-key design, JWT auth, input validation, consistent errors, ownership
rules, pagination, and an automated test suite.

---

## Next steps

- Swap SQLite for PostgreSQL and add migrations.
- Add deployment (configuration, logging, CORS hardening) and CI.
- Build a React client (reusing Stages 1-3 patterns) against this API.

---

## Notes

- [`docs/notes.md`](./docs/notes.md) - concise takeaways for this stage.
- Back to the [repository overview](../../../README.md) or the [roadmap](../../../ROADMAP.md).
