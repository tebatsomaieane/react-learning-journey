# React Learning Journey

A structured, hands-on **React and full-stack portfolio**. Five self-contained
stages take the work from React fundamentals to production-style APIs with
Express - each stage ships runnable code, written notes, and projects that grow
in difficulty.

The goal is not to collect tutorials. It is to be able to explain every concept,
rebuild every project from scratch, and show a clear, honest progression from
beginner to full-stack developer.

**Stack:** React 19, Vite 8, React Router 7, Zustand 5, Node.js, Express 4,
plain CSS, Oxlint.

---

## Stages at a glance

| Stage | Folder | Course modules | Focus | Status |
| --- | --- | --- | --- | --- |
| 1 | [`01-react-foundations`](./01-react-foundations/) | 1-9 | React core, hooks, and three beginner projects | Built |
| 2 | [`02-routing-and-apis`](./02-routing-and-apis/) | 10-11 | React Router, protected routes, real API fetching | Built |
| 3 | [`03-advanced-state`](./03-advanced-state/) | 12 | Context + `useReducer` and Zustand | Built |
| 4 | [`04-fullstack-projects`](./04-fullstack-projects/) | 10 applied | React + Express CRUD with file persistence | Built |
| 5 | `05-express-and-apis` | 10, 14, 15 | Express deep dive, REST design, auth, database, testing, deployment | Planned |

See [`ROADMAP.md`](./ROADMAP.md) for the full module-to-stage map, what each
stage proves, and the design plan for the next stage.

---

## Why this repository

- **A visible progression.** Each stage builds on the previous one, and the
  status table is honest: built is built, planned is planned.
- **Runnable, not theoretical.** Every folder is an independent app with its own
  `package.json`, README, and docs.
- **Explained decisions.** Docs cover the *why* - data flow, state design,
  request cancellation, validation, and where real libraries fit.
- **Projects with purpose.** Each project practises the modules it follows and
  keeps a single source of truth for state.

---

## What each stage demonstrates

| Stage | Skills a reviewer can verify |
| --- | --- |
| 1. Foundations | Components, JSX, props, events, `useState`, lists and keys, controlled forms, `useEffect`, `useRef`, custom hooks, hand-rolled hash routing, theming, `localStorage` |
| 2. Routing & APIs | `BrowserRouter`, nested/layout routes, `useParams`, `useNavigate`, `NavLink`, 404s, protected routes with redirect + return-to-page, `fetch` with loading/error states, `AbortController` |
| 3. Advanced state | Context API, `useReducer` with named actions, derived totals, Zustand store with selectors, when to choose each tool |
| 4. Full-Stack Basics | React client consuming a REST API, Express routes, server-side validation, JSON file persistence, Vite dev proxy, client/server separation |
| 5. Express & APIs (planned) | Layered Express architecture, validation, auth, SQL persistence, automated tests, deployment |

---

## Quick start

Each folder is independent. `cd` into it, install, and run.

```bash
# Stage 1 - React foundations (lessons + 3 projects)
cd 01-react-foundations
npm install
npm run dev
```

```bash
# Stage 2 - Routing & APIs
cd 02-routing-and-apis
npm install
npm run dev
```

```bash
# Stage 3 - Advanced state
cd 03-advanced-state
npm install
npm run dev
```

```bash
# Stage 4 - Full-stack (two terminals)
# terminal 1: the Express API
cd 04-fullstack-projects/server
npm install
npm run dev

# terminal 2: the React client
cd 04-fullstack-projects/client
npm install
npm run dev
```

Vite prints the local URL (usually http://localhost:5173). The full-stack client
proxies `/api` to the Express server on http://localhost:4000.

Each folder's README explains its scripts and structure in more detail.

---

## How the learning method works

Every topic in Stage 1 follows the same eight-step study method, and later stages
keep the same spirit: understand the reason before the syntax.

1. **Definition** - what the concept means.
2. **Purpose** - why it exists.
3. **Syntax** - how to write it.
4. **Explanation** - what each line does.
5. **Example** - a live demo to interact with.
6. **Practice** - tasks to do yourself.
7. **Common mistakes** - what to avoid and why.
8. **Assessment** - questions with hidden answers.

The rule for the whole repo: *if you cannot explain it, you do not know it yet.*

---

## Repository conventions

- **Folder naming:** `NN-topic` (for example `02-routing-and-apis`). Numbers show
  reading order; the topic is descriptive.
- **Self-contained stages:** each folder owns its dependencies, scripts, docs,
  and README so it can be run and reviewed on its own.
- **One source of truth:** derived values (totals, counts, filtered lists) are
  computed during render, never stored separately.
- **Immutable updates:** state is always updated by creating new objects and
  arrays, never by mutating in place.
- **Honest scope:** a folder does not pretend to cover more than the modules it
  actually implements.

---

## Status and honesty

Stages 1-4 are built and runnable. Stage 5 (Express and production APIs) is the
next milestone and is documented in [`ROADMAP.md`](./ROADMAP.md).

Not included yet: TypeScript, a database, authentication with real credentials,
and an automated test suite. Those are planned for Stage 5 and later, and are
called out in the roadmap rather than hidden.
