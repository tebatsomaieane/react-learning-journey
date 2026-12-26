# React Foundations Lab

> **Stage 1** · Course Modules 1-9 · React core, hooks, and three beginner
> projects.

An interactive, heavily commented React learning repository. It is part study
guide, part runnable playground: every lesson explains a concept, shows the
syntax, walks through the code, and gives you a live demo you can poke at.

This is **Stage 1** of the `fullstack-learning-journey`. It covers Modules 1-9 of the
full 15-module course and builds the three beginner projects (TaskPocket, the
Weather Forecaster and Budget Tracker). Modules 10-15 and the
intermediate/advanced projects are documented in the roadmap and belong to later
folders.

The goal is **understanding, not copy-paste**. Every file explains *why* it is
written the way it is.

---

## What is inside

- **9 interactive lessons** - components, JSX, props, events, state, lists,
  forms, and hooks. Each lesson follows the same study structure.
- **3 runnable projects** - TaskPocket (to-do), a live Weather Forecaster powered
  by the key-free Open-Meteo API, and Budget Tracker.
- **1 app shell** - a small custom hash router, dark/light theme, persistent
  progress tracking, and a responsive layout.
- **5 documentation files** in [`docs/`](./docs) - course map, React mental
  model, JavaScript primer, and walkthroughs for TaskPocket and Weather Forecaster.
- **Zero UI dependencies** - plain React + plain CSS. No component library, no
  icon package, no crypto randomness package. Everything is readable.

---

## Quick start

Requires **Node.js 20.19+ or 22.12+** (Vite 8) and npm.

```bash
# from the 01-react-foundations folder
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Other scripts:

| Script            | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot reload      |
| `npm run build`   | Create an optimised production build in `dist` |
| `npm run preview` | Serve the production build locally             |
| `npm run lint`    | Run Oxlint with React-aware rules              |

---

## Learning path

### Modules in this folder (built)

| #   | Module                          | What you will be able to do                                  |
| --- | ------------------------------- | ----------------------------------------------------------- |
| 01  | React foundations               | Explain components, the virtual DOM and declarative UI       |
| 02  | JavaScript for React            | Transform data with map/filter/reduce and update immutably    |
| 03  | JSX and components              | Write correct JSX and compose components                     |
| 04  | Props and data flow             | Pass data down and callbacks up, and use `children`          |
| 05  | Events and user interaction     | Handle clicks, input and forms, and pass arguments safely    |
| 06  | State management                | Use `useState` with arrays, objects and updater functions    |
| 07  | Conditional rendering and lists | Render lists with stable keys and handle empty states        |
| 08  | Forms and validation            | Build controlled forms with real validation                  |
| 09  | React Hooks                     | Use `useEffect`, `useRef` and write custom hooks             |

### Roadmap (built in later folders)

| #   | Module                                | Status  |
| --- | ------------------------------------- | ------- |
| 10  | APIs and backend services             | Planned |
| 11  | Routing and navigation (React Router) | Planned |
| 12  | Advanced state management             | Planned |
| 13  | Styling and UI development            | Planned |
| 14  | Testing, performance and deployment   | Planned |
| 15  | Professional React development        | Planned |

### Projects

| #   | Project                     | Level                   | Status  |
| --- | --------------------------- | ----------------------- | ------- |
| 1   | TaskPocket (to-do)          | Beginner                | Built   |
| 2   | Weather Forecaster          | Beginner - Intermediate | Built   |
| 3   | Budget Tracker (budget)     | Beginner - Intermediate | Built   |
| 4   | E-commerce frontend         | Intermediate            | Planned |
| 5   | Admin dashboard             | Intermediate - Advanced | Planned |
| 6   | Full-stack service marketplace | Advanced capstone    | Planned |

The app's **Roadmap** page (and `docs/01-course-map.md`) expands each module
with its key concepts.

---

## What this stage proves

- **The React mental model:** declarative UI, the virtual DOM, and re-rendering
  driven by state.
- **Daily habits:** immutable updates, derived state, stable list keys, and
  controlled inputs.
- **Hooks in practice:** `useState`, `useEffect` with cleanup, `useRef`, and
  custom hooks - with notes on when *not* to use an effect.
- **Project discipline:** three finished apps that persist data, handle loading
  and errors, and keep one source of truth.

---

## How each lesson is structured

Every lesson follows the eight-part study method from the course:

1. **Definition** - what the concept means
2. **Purpose** - why React needs it
3. **Syntax** - how to write it
4. **Explanation** - what each line does
5. **Example** - a live demo you can interact with
6. **Practice** - tasks to do yourself
7. **Common mistakes** - what to avoid and why
8. **Assessment** - questions with hidden answers (`<details>`)

Lessons are ordinary React components in `src/modules/`, wrapped by
`src/pages/ModulePage.jsx`, which adds navigation and the "mark complete"
control. Progress is saved in `localStorage`.

---

## Project structure

```text
01-react-foundations/
├── docs/
│   ├── 01-course-map.md          Full 15-module and 6-project plan
│   ├── 02-react-mental-model.md  Virtual DOM, reconciliation, SPA, declarative UI
│   ├── 03-javascript-for-react.md JavaScript features used in React
│   ├── 04-project-taskpocket.md  Project 1 walkthrough
│   └── 05-project-weather.md     Project 2 walkthrough (APIs, loading states)
├── public/                       Static assets served as-is
├── src/
│   ├── components/
│   │   ├── cards/                ModuleCard, ProjectCard
│   │   ├── layout/               Sidebar, Topbar
│   │   └── ui/                   Badge, Button, Callout, CodeBlock, Demo,
│   │                             Icon, LessonSection, PageHeader,
│   │                             ProgressBar, SelfCheck
│   ├── data/
│   │   └── curriculum.js         Single source of truth for course content
│   ├── hooks/
│   │   ├── useHashRoute.js       Tiny dependency-free router
│   │   ├── useLocalStorage.js    Persistent useState
│   │   └── useTheme.js           Light/dark theme
│   ├── modules/
│   │   └── Module01.jsx ... Module09.jsx
│   ├── pages/
│   │   ├── Overview.jsx          Landing page
│   │   ├── Roadmap.jsx           All 15 modules + 6 projects
│   │   ├── ProjectsPage.jsx      Projects index
│   │   ├── ModulePage.jsx        Shared lesson frame
│   │   └── NotFound.jsx          404 for unknown routes
│   ├── projects/
│   │   ├── TaskPocket.jsx        Project 1
│   │   ├── Weather.jsx           Project 2
│   │   └── BudgetTracker.jsx     Project 3
│   ├── App.jsx                   Shared state + route switch
│   ├── index.css                 Design system + layout + project styles
│   └── main.jsx                  Entry point (createRoot + StrictMode)
├── index.html
├── package.json
├── vite.config.js
└── .oxlintrc.json
```

---

## Architecture decisions (and why)

These are the choices worth understanding, not just copying.

**Data lives in one place.** `src/data/curriculum.js` exports the modules,
projects, method steps and tooling. The sidebar, overview, roadmap and projects
page all read from it, so they cannot fall out of sync with each other.

**Routing is hand-rolled on purpose.** `useHashRoute` reads
`window.location.hash`, listens for `hashchange`, and exposes `navigate`. This
makes the mechanics of routing visible. Module 11 replaces it with React
Router, and you will recognise exactly what the library is doing for you.

**Derived state is never stored.** In TaskPocket and the lessons, only the
source data is state. Counts, filtered lists and progress are computed during
render. Storing them would create two sources of truth that can drift.

**State is updated immutably everywhere.** Every array/object update uses
spread, `map`, `filter` or `slice`. This is the habit React depends on, so the
codebase demonstrates it consistently.

**Persistence goes through one small hook.** `useLocalStorage` wraps
`useState` and writes to storage in an effect. It handles corrupt JSON and
unavailable storage, and it still supports updater functions.

**Theming uses CSS variables.** `useTheme` sets `data-theme` on `<html>`.
`index.css` defines tokens for both themes, so switching theme re-skins the app
without re-rendering every component.

**No third-party UI kit.** Icons are inline SVG (`components/ui/Icon.jsx`) and
the design system is plain CSS. This keeps the dependency surface tiny and the
code fully inspectable, which is the point of a learning repo.

**Async requests are cancellable.** The Weather app keeps an `AbortController`
in a ref and aborts the previous request on every new search. This prevents a
slow, stale response from overwriting a newer one.

---

## Reading order

If you are new to the repo:

1. `src/main.jsx` and `src/App.jsx` - how the app boots and routes.
2. `src/data/curriculum.js` - the content model.
3. `src/pages/Overview.jsx` and `src/components/layout/Sidebar.jsx` - layout.
4. Module lessons 1 to 9, in order.
5. `src/projects/TaskPocket.jsx`, then `src/projects/Weather.jsx`, then
   `src/projects/BudgetTracker.jsx`.

Then read the docs for the deeper explanations.

---

## Documentation

- [`docs/01-course-map.md`](./docs/01-course-map.md) - the full course plan.
- [`docs/02-react-mental-model.md`](./docs/02-react-mental-model.md) - how React
  actually works under the hood.
- [`docs/03-javascript-for-react.md`](./docs/03-javascript-for-react.md) - the
  JavaScript you must know, with examples.
- [`docs/04-project-taskpocket.md`](./docs/04-project-taskpocket.md) - data
  model, state design and walkthrough for Project 1.
- [`docs/05-project-weather.md`](./docs/05-project-weather.md) - API flow,
  loading/error handling and cancellation for Project 2.

---

## Scope and honesty

This folder deliberately stops at **foundations**. It does not include a
backend, authentication, TypeScript, React Router, Redux or a test suite - those
are the subjects of Modules 10-15. The roadmap marks exactly what is built and
what is planned, so nothing here pretends to be more than it is.

Built with React 19, Vite 8, JavaScript (ES2023), plain CSS and Oxlint.
