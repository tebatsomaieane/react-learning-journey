# Django backend concepts

This project deliberately uses a different set of backend ideas from the Express and NestJS projects.

## 1. MVT (Model - View - Template)

Django calls its pattern MVT. The **Model** describes data, the **View** handles a request and returns a response (a DRF view in our API), and a **Template** renders HTML (we skip templates because the React client renders the UI). Compared to MVC, the "controller" work lives in Django's URL/view layer.

## 2. ORM, models, and migrations

`notes/models.py` defines `Note` and `NoteActivity` as Python classes. Django's ORM turns them into SQL tables. `makemigrations` writes a migration file describing the change; `migrate` applies it. Migrations are version control for your database schema - never edit a production database by hand.

`Meta.indexes` creates database indexes on `(owner, status)` and `(owner, -updated_at)`, the fields our list query filters and sorts by.

## 3. Query optimization

`NoteViewSet.get_queryset()` uses `select_related("owner")` (a SQL JOIN for a foreign key) and `prefetch_related("activities__actor")` (a second query fetched in bulk) to avoid the N+1 query problem: one extra query per row.

## 4. Serializers

A serializer (DRF's version of a DTO plus mapper) does two jobs: validate incoming JSON and convert model instances to JSON. `NoteSerializer.validate_title` adds a custom rule; nested `NoteActivitySerializer` includes activity history in responses. `read_only_fields` prevents clients from setting `owner` or timestamps.

## 5. ViewSets and routers

A `ModelViewSet` provides `list/create/retrieve/update/destroy` in one class. A DRF `Router` generates the URLs. This is less code than writing five separate views, but it gives less control over each endpoint - a trade-off worth understanding.

## 6. Authentication vs permissions vs throttling

- **Authentication** (`SimpleJWT`) answers "who are you?" - `/api/auth/login/` returns access + refresh tokens.
- **Permissions** (`IsAuthenticated`, our `IsOwner`) answer "may you do this?" - `IsOwner.has_object_permission` enforces ownership on individual notes.
- **Throttling** limits requests per minute (`anon`, `user`) to protect the API.

These are three separate concerns and Django/DRF keeps them separate.

## 7. Middleware

`RequestTimingMiddleware` wraps every request and adds an `X-Request-Duration-ms` header. Middleware runs around the whole request/response cycle - ideal for timing, logging, headers, and CORS (`corsheaders.middleware.CorsMiddleware`).

## 8. Signals

`signals.py` records a `NoteActivity` row whenever a note is saved. A signal lets you react to model events without coupling the view to the logging logic. Signals are easy to overuse; explicit service code is often clearer. Here it keeps activity logging automatic for every save path.

## 9. The admin

Django's admin is a ready-made data management UI. `admin.py` registers models with list display, filters, and search. It is a huge productivity win for internal tools and a good example of configuration-driven UI.

## 10. REST plus Server-Sent Events

REST handles CRUD over `/api/notes/`. `NoteEventStreamView` adds a second API style: a `StreamingHttpResponse` with `text/event-stream` that holds the connection open and emits `notes.changed` when data changes. SSE is one-way (server to client) and simpler than WebSocket; because the browser's `EventSource` cannot send an `Authorization` header, the client reads the authenticated stream with `fetch` and a `ReadableStream`.

## 11. OpenAPI and tests

`drf-spectacular` derives an OpenAPI schema from views and serializers, served with Swagger UI at `/api/docs/`. Tests use DRF's `APITestCase` to exercise real URLs: register, login, CRUD, validation, auth required, and owner isolation.

## 12. Honest trade-offs

- SQLite is great for learning but not for concurrent production traffic; PostgreSQL is the usual upgrade.
- ViewSets save code but hide individual endpoint behavior; prefer plain views when endpoints differ a lot.
- Signals are implicit; explicit calls are easier to trace.
- SSE is simpler than WebSocket but only pushes one way and keeps a connection open per client.

