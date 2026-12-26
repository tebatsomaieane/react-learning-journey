# Advanced State Lab

> **Stage 3** · Course Module 12 · Context + `useReducer` and Zustand.

The same problem - shared, structured state - solved two ways, so the trade-offs
are visible side by side instead of hidden behind a single library.

---

## Run

Requires Node.js 20.19+ or 22.12+ (Vite 8).

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Create a production build in `dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |

---

## What it demonstrates

### Context + `useReducer` (cart)

- A reducer with **named actions** - `add`, `remove`, `clear` - so every state
  transition has clear intent and lives in one place.
- A provider that shares `state`, `dispatch`, and a **derived total** without
  prop drilling.
- Immutable updates for both adding a new item and increasing an existing item's
  quantity.

### Zustand (todo store)

- A small global store with **no provider**.
- **Selector-based reads** (`useTodoStore((s) => s.todos)`) so components only
  subscribe to the slice they use.
- Actions for add, toggle, remove, filter, and clear-done in a single store.
- Derived counts (items left, visible list) computed during render.

### When to choose which

- **Context + reducer:** app-scoped structured state with a small, well-defined
  set of actions. No extra dependency.
- **Zustand:** cross-cutting state where you want concise actions and
  selector-based subscriptions without nesting providers.

---

## Structure

```text
03-advanced-state/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── components/
│   │   ├── CartDemo.jsx           Context + reducer UI
│   │   ├── CartProvider.jsx       Reducer + provider (state, dispatch, total)
│   │   └── ZustandDemo.jsx        Zustand todo UI
│   ├── store/
│   │   ├── cartContext.js         Cart context + useCart hook
│   │   └── useTodoStore.js        Zustand store
│   └── index.css
└── docs/notes.md                  Written takeaways
```

---

## Key decisions

- **Derived state is never stored.** The cart total and the "items left" count are
  computed during render, so they cannot drift from the source data.
- **Named actions beat ad-hoc setters.** The reducer reads like a list of
  intents, which is easier to reason about and test than scattered `setState`
  calls.
- **Selectors keep re-renders small.** Zustand components subscribe only to the
  fields they read.
- **Two tools, one lesson.** The point is not that one library wins; it is knowing
  why you would pick each.

---

## What this stage proves

Choosing and structuring state for a growing app: centralizing transitions,
keeping one source of truth, deriving values, and picking a state tool for a
reason.

---

## Notes

- [`docs/notes.md`](./docs/notes.md) - concise takeaways for this stage.
- Back to the [repository overview](../../../README.md) or the [roadmap](../../../ROADMAP.md).
