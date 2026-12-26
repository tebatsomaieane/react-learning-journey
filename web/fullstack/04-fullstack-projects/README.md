# Full-Stack Basics

> **Stage 4** · Course Module 10 applied · React client + Express API + JSON
> persistence.

A minimal but complete end-to-end app: a React client consumes a REST API, the
Express server owns the data and validation, and notes are stored in a JSON file.

---

## Run

Requires Node.js 20.19+ or 22.12+ (Vite 8). Open **two terminals**.

```bash
# terminal 1 - the Express API on http://localhost:4000
cd server
npm install
npm run dev
```

```bash
# terminal 2 - the React client on http://localhost:5173
cd client
npm install
npm run dev
```

The client proxies `/api` to the server (configured in `client/vite.config.js`)
so you avoid CORS during local development.

---

## What it demonstrates

- **Client/server separation:** the React app handles UI; the API owns data and
  rules.
- **REST resources:** notes addressed by URL, with verbs mapping to actions.
- **React data flow:** load on mount with `loading`, `error`, and `ready` states,
  then keep the list in sync after create and delete.
- **Server-side validation:** the API rejects requests without a title, because
  client checks alone are not trustworthy.
- **File persistence:** `server/data/notes.json` keeps the app dependency-light
  while still surviving a restart.
- **Dev proxy:** the client calls `/api/*` without CORS friction.

---

## API contract

| Method | Path | Body | Success | Notes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | - | `200 { ok: true }` | Liveness check |
| `GET` | `/api/notes` | - | `200 Note[]` | Newest first |
| `POST` | `/api/notes` | `{ title, body? }` | `201 Note` | `400` if title is missing |
| `DELETE` | `/api/notes/:id` | - | `204` | `404` if the note does not exist |

A note is `{ id, title, body, createdAt }`.

---

## Structure

```text
04-fullstack-projects/
├── client/                        React app (Vite)
│   ├── src/App.jsx                Fetch, add, and delete notes
│   ├── src/main.jsx
│   ├── src/index.css
│   └── vite.config.js             Dev proxy: /api -> http://localhost:4000
├── server/                        Express API
│   ├── index.js                   Routes, validation, file persistence
│   └── data/notes.json            Stored notes
├── docs/notes.md                  Written takeaways
└── README.md
```

---

## Key decisions

- **The server is the source of truth.** The client optimistically updates its
  list only after the API responds successfully.
- **Validation lives at the boundary.** The API trims input and rejects an empty
  title before touching storage.
- **A JSON file is intentional.** It keeps the stage focused on HTTP and the
  client/server boundary; a real database arrives in Stage 5.
- **The proxy is a dev-only convenience.** In production the client would call a
  deployed API origin instead.

---

## What this stage proves

Understanding the full request path: UI to HTTP to business rules to storage and
back, including error handling and the reason validation belongs on the server.

---

## Next stage

Stage 5 replaces this JSON file with a SQL database, adds layered architecture,
authentication, automated tests, and deployment. See
[`ROADMAP.md`](../../../ROADMAP.md) for the plan.

---

## Notes

- [`docs/notes.md`](./docs/notes.md) - concise takeaways for this stage.
- Back to the [repository overview](../../../README.md) or the [roadmap](../../../ROADMAP.md).
