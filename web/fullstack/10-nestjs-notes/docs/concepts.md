# Backend concepts in this project

This file explains the ideas behind the code in plain language. Short snippets point you at the real files.

## 1. NestJS building blocks

**Module** (`app.module.ts`, `auth/auth.module.ts`, `notes/notes.module.ts`) - a folder of related code. It groups controllers and providers and declares what it exports so other modules can use it. Think of it as a boundary that keeps the app understandable.

**Controller** (`notes/notes.controller.ts`) - the HTTP layer. It maps a URL + method (`GET /api/notes`) to a method and delegates work to a service. It should not contain business logic.

**Provider / Service** (`notes/notes.service.ts`) - anything Nest can inject. Services hold business logic (ownership checks, validation of state) and talk to repositories.

**Dependency injection (DI)** - instead of `new NotesService()` you declare it in a module's `providers` and ask for it in a constructor. Nest creates and shares one instance (a singleton by default). This makes testing easy: pass a fake provider in a test module.

```ts
constructor(private readonly notes: NotesService) {}
```

## 2. The request pipeline (middleware to controller)

A request passes through several layers in order:

1. **Middleware** (`common/middleware/request-logger.middleware.ts`) - sees raw `req/res`, good for logging, body size limits, simple headers. Runs before routing.
2. **Guards** (`common/guards/jwt-auth.guard.ts`) - decide whether the request is allowed at all. Our global guard checks JWT, except routes marked `@Public()`.
3. **Pipes** (`common/pipes/parse-id.pipe.ts`, global `ValidationPipe` in `main.ts`) - transform and validate input. `ValidationPipe` with DTOs strips unknown fields, so extra data cannot sneak in.
4. **Interceptors** (`common/interceptors/*`) - wrap the handler. We log timing and wrap every success response as `{ ok: true, data }`.
5. **Exception filter** (`common/filters/http-exception.filter.ts`) - catches errors and returns one consistent JSON shape.
6. **Controller method** - finally runs the handler.

Why so many layers? Each has one job. Logging, auth, validation, response shaping, and error formatting do not get mixed into controllers.

## 3. Custom decorators

`@Public()` sets metadata read by the guard. `@CurrentUser()` pulls `req.user` (set by the JWT strategy) into a controller parameter. Decorators keep controllers readable and avoid touching the raw request object everywhere.

## 4. DTOs and validation

A DTO (`notes/dto/note.dto.ts`) is a typed description of the accepted request body. With `class-validator` decorators plus the global `ValidationPipe`:

- invalid email or short password returns `400` automatically
- unknown fields are rejected (`forbidNonWhitelisted`)
- plain objects become class instances (`transform`)

Client-side checks are UX; this is the real boundary check.

## 5. ORM and entities

TypeORM maps TypeScript classes to tables. `User` and `Note` are entities with a one-to-many relation. `synchronize: true` creates the schema from entities for local learning; production should use migrations instead (explicit, reviewable schema changes).

Repository injection:

```ts
@InjectRepository(Note) private readonly repo: Repository<Note>
```

Queries are typed: `repo.find({ where: { ownerId }, order: { updatedAt: "DESC" } })`.

## 6. Authentication vs authorization

- **Authentication** (who are you?): `/auth/register` hashes the password with bcrypt; `/auth/login` verifies it and signs a JWT. The strategy validates the token on later requests.
- **Authorization** (what can you do?): `NotesService.findOneOwned` filters by `ownerId` and throws `404` when a note does not belong to the token's user (hiding existence rather than revealing it with `403`). A valid token alone is not enough.

Tokens are stored in `localStorage` by the client and sent as `Authorization: Bearer <token>`. A real production app would also handle refresh tokens and XSS-safe cookie storage.

## 7. REST and a second API style

REST (`/api/notes`) uses verbs and status codes: `POST 201`, `GET 200`, `PATCH 200`, `DELETE 200`, `401` unauthenticated, `400` invalid input.

The WebSocket gateway (`notes/notes.gateway.ts`) pushes a `notes:changed` event after mutations. REST is request/response; WebSocket is a persistent, two-way connection. The client listens and reloads the list, so two tabs stay in sync.

## 8. Configuration and CORS

`ConfigModule` reads `.env` into `ConfigService`. `main.ts` enables CORS only for `CLIENT_ORIGIN`. Never commit real secrets: `.env` is ignored, `.env.example` documents required keys.

## 9. Swagger / OpenAPI

`SwaggerModule.createDocument` generates a machine-readable API description from decorators and DTOs, served at `/api/docs`. It keeps docs next to code so they drift less.

## 10. Testing strategy

The e2e tests (`test/app.e2e.spec.ts`, 3 cases) boot a real Nest app with an in-memory SQL.js database and a mocked gateway, then drive it over HTTP with Supertest. They prove auth, validation, and CRUD together, plus rejection of unauthenticated or invalid requests. Unit tests would target a single service; e2e tests prove the wiring.

## 11. Honest trade-offs

- SQL.js runs SQLite in JavaScript: zero native build, but not a production database. Swap in PostgreSQL for real deployments.
- `synchronize: true` is convenient but unsafe for production; use migrations.
- JWT in `localStorage` is simple for learning; httpOnly cookies are safer.
- Responses are wrapped in `{ ok, data }`; some APIs return the raw resource instead. Both are valid - consistency matters more.

