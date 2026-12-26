# Django Notes - Full Stack

A modern full-stack learning project built with **Django 6 + Django REST Framework** and a light **React** client. It demonstrates backend concepts that are different from the Express/NestJS projects: MVT, ORM/migrations, viewsets/routers, serializers, permissions, middleware, signals, admin, throttling, and Server-Sent Events.

## Stack

| Layer | Tech |
| --- | --- |
| API | Django 6, Django REST Framework, SimpleJWT, django-cors-headers, drf-spectacular |
| Client | React 19, Vite, TypeScript |
| DB | SQLite (zero setup) |

## Run (two terminals)

```bash
# API - http://localhost:8000 (docs at /api/docs/)
cd web/fullstack/11-django-notes/api
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt   # Windows
# source .venv/bin/activate && pip install -r requirements.txt  # macOS/Linux
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py seed        # demo user alice / secret123
.venv\Scripts\python.exe manage.py runserver
```

```bash
# Client - http://localhost:5173 (proxies /api to :8000)
cd web/fullstack/11-django-notes/client
npm install
npm run dev
```

## Structure

```text
11-django-notes/
├── api/
│   ├── config/settings/base.py + dev.py     Env-driven settings
│   ├── config/urls.py                        Auth, schema, docs, notes routes
│   └── notes/
│       ├── models.py                         Note + NoteActivity, indexes
│       ├── serializers.py                    Validation + nested activity
│       ├── views.py                          ViewSet, register, me, SSE stream
│       ├── urls.py                           DRF router
│       ├── permissions.py                    Object-level ownership
│       ├── middleware.py                     Request timing header
│       ├── signals.py                        Activity log on save
│       ├── admin.py                          Admin registration
│       └── management/commands/seed.py       Demo data
├── client/src/App.tsx                        Auth, CRUD, filters, SSE updates
└── docs/concepts.md                          Concepts explained
```

## What it demonstrates

- Django MVT and DRF viewsets/routers
- ORM models, migrations, indexes, query optimization
- Serializers for validation and nested representation
- JWT access/refresh flow with automatic refresh in the client
- Authentication vs object-level permissions vs throttling
- Custom middleware and signals
- Django admin
- REST CRUD + Server-Sent Events as a second API style
- OpenAPI schema/Swagger and automated tests

## Verify

```bash
cd web/fullstack/11-django-notes/api
.venv\Scripts\python.exe manage.py test        # 3 APITestCase tests
```

`.env.example` lists the supported environment variables; set them in your shell
(or your process manager) because this project does not auto-load `.env` files.

See [docs/concepts.md](./docs/concepts.md).
