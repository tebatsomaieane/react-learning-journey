# Full-Stack Projects

A minimal end-to-end app: React (Vite) client + Express API + JSON file storage.

## Run

Open two terminals:

```bash
# 1) API
cd server
npm install
npm run dev
```

```bash
# 2) Client
cd client
npm install
npm run dev
```

Client runs on Vite (http://localhost:5173) and proxies `/api` to the server on port 4000.

## What it demonstrates

- React client consuming a real REST API (GET/POST/DELETE)
- Express server with JSON routes and basic validation
- Simple file-based persistence (`server/data/notes.json`)
- Vite dev proxy for local full-stack development

## Structure

- `client/` React app
- `server/` Express API (`index.js`) + `data/notes.json`
- `docs/notes.md` learning notes
