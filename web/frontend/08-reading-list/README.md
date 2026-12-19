# Reading List

A small, framework-free reading list app. Built as a Stage 8 frontend project to practice a different web stack: **TypeScript + Vite** with DOM APIs (no React).

## What it does

- Add a link with a title and URL (validated).
- Mark items read/unread, filter (all / unread / read), remove items, clear read.
- Persists to `localStorage`.
- Shows source host + date for each item.

## Run

```bash
cd web/frontend/08-reading-list
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run preview`.

## Concepts practiced

- TypeScript types/interfaces and small, typed store functions
- DOM rendering from state (single `render()` driven by data)
- Event handling and accessible controls (labels, `aria-pressed/live`, focus styles)
- `localStorage` persistence with defensive parsing
- URL validation

## Structure

```text
src/
  main.ts      UI + events + render
  store.ts     types, storage, validation, helpers
  style.css    styles
index.html     markup shell
```

## Notes

- No backend, no accounts - intentionally small and self-contained.
- Chose vanilla TS (not React) to practice a different stack while keeping the scope tiny.
