# Routing & APIs Lab

> **Stage 2** · Course Modules 10-11 · React Router, protected routes, and real
> API fetching.

A small but complete client-side app that shows how a single-page application
navigates, guards routes, and loads remote data safely.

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

No login credentials are needed - the auth is a learning stub. Enter any name to
unlock the protected `/users` routes.

---

## What it demonstrates

- **Layout and nested routes** with `BrowserRouter`, `Routes`, and `<Outlet />`.
- **Dynamic routes** (`/users/:id`) read with `useParams`.
- **Programmatic navigation** with `useNavigate`, and active styling with
  `NavLink`.
- **Protected routes** that redirect to login and return the user to the page
  they originally requested.
- **Real API fetching** from JSONPlaceholder with explicit `loading`, `error`,
  and `ready` states.
- **Request cancellation** with `AbortController` so an unmounted page or a
  changed route cannot apply a stale response.
- **A 404 route** for unknown URLs.

---

## Structure

```text
02-routing-and-apis/
├── src/
│   ├── App.jsx                    Route map (layout + pages)
│   ├── main.jsx                   BrowserRouter + createRoot
│   ├── components/
│   │   ├── Layout.jsx             Shared nav shell with <Outlet />
│   │   ├── AuthProvider.jsx       Auth state, login/logout, persistence
│   │   └── ProtectedRoute.jsx     Redirect guard + return-to-page
│   ├── hooks/
│   │   └── useAuth.js             Auth context + useAuth hook
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Users.jsx              Fetches the user list
│   │   ├── UserDetail.jsx         Fetches one user by URL param
│   │   └── NotFound.jsx           404 route
│   └── index.css
└── docs/notes.md                  Written takeaways
```

---

## Key decisions

- **Auth is a stub, on purpose.** `AuthProvider` stores a name in
  `localStorage`. Real authentication is a server concern; here the goal is only
  to practise protecting routes and preserving intent.
- **Three explicit fetch states.** Every remote screen renders loading, error, or
  ready - never a half-rendered state.
- **Cancellation over "ignore the result".** Each effect aborts its request on
  cleanup, which is the idiomatic fix for stale updates.
- **Return-to-page is part of the guard.** `ProtectedRoute` passes the current
  location in navigation state so `Login` can send the user back where they were
  headed.

---

## What this stage proves

Route-level thinking: mapping URLs to screens, controlling access, and treating
async data as a first-class concern with predictable states and cleanup.

---

## Notes

- [`docs/notes.md`](./docs/notes.md) - concise takeaways for this stage.
- Back to the [repository overview](../../../README.md) or the [roadmap](../../../ROADMAP.md).
