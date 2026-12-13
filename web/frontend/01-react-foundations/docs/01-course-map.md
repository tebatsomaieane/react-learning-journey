# Course Map

This document is the bird's-eye view of the whole React course. The app's
**Roadmap** page renders from the same data in `src/data/curriculum.js`, so the
UI and this document describe the same plan.

## The method

Every topic is studied in the same eight steps. The order matters: syntax is
never introduced before the concept has a reason to exist.

1. **Definition** - what the concept means.
2. **Purpose** - why React needs it.
3. **Syntax** - how to write it.
4. **Explanation** - what each line does.
5. **Examples** - simple and real-world.
6. **Practice** - write it yourself.
7. **Common mistakes** - what beginners get wrong.
8. **Assessment** - questions and exercises.

The rule for the whole course: *if you cannot explain it, you do not know it yet.*

---

## Modules 1-9 (built in this folder)

### Module 1 - React foundations
- What React is; library vs framework.
- Why React exists: the imperative DOM problem.
- Declarative UI: `UI = f(state)`.
- Virtual DOM and reconciliation.
- Single Page Applications.
- How a Vite project boots: `main.jsx`, `createRoot`, `StrictMode`.
- JSX fundamentals.

### Module 2 - JavaScript for React
- `const`, `let`, and why `var` is avoided.
- Arrow functions and expressions.
- Arrays and objects; `map`, `filter`, `find`, `reduce`.
- Destructuring, spread and rest.
- Template literals, ternaries and short-circuiting.
- ES modules.
- Promises, `async`/`await`, `fetch`, `try`/`catch`/`finally`.
- Immutability, optional chaining and nullish coalescing.

### Module 3 - JSX and components
- What JSX compiles to.
- Rules: single root, fragments, `className`, camelCase props, expressions only.
- Attributes and inline style objects.
- Functional components, naming and exports.
- Composition and component trees.
- Organising components into folders.

### Module 4 - Props and data flow
- Passing and receiving props.
- Destructuring, defaults, children.
- Passing functions as props.
- One-way data flow and read-only props.
- Reusable component design.
- Props vs state.

### Module 5 - Events and user interaction
- React's synthetic event system.
- `onClick`, `onChange`, `onSubmit` and friends.
- Function references vs calling handlers.
- Passing arguments with arrow functions.
- The event object, `preventDefault`, bubbling and `stopPropagation`.

### Module 6 - State management
- What state is; props vs state.
- `useState` and re-rendering.
- Updating numbers, strings, arrays and objects immutably.
- Functional updates and batching.
- Lifting state up.
- Derived state and common mistakes.

### Module 7 - Conditional rendering and lists
- `if` early returns, ternaries, logical AND.
- Rendering arrays with `map`.
- Keys, identity and why indexes can be wrong.
- Filtering and empty states.

### Module 8 - Forms and validation
- Controlled vs uncontrolled components.
- Inputs, textareas, selects, radios, checkboxes.
- One handler for many fields via `name`.
- Validation functions and error display.
- Submitting and resetting.
- Where React Hook Form and Zod fit in.

### Module 9 - React Hooks
- Rules of hooks.
- `useEffect`, dependencies and cleanup.
- `useRef`, `useMemo`, `useCallback`.
- Custom hooks.
- When *not* to use an effect.
- A preview of `useContext`, `useReducer`, `useTransition` and more.

---

## Modules 10-15 (planned, later folders)

### Module 10 - APIs and backend services
HTTP and JSON, `fetch` vs Axios, CRUD, environment variables, authentication
APIs (JWT and sessions), CORS, connecting React to Express and MySQL, protecting
routes and handling authorisation.

### Module 11 - Routing and navigation
React Router: `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, dynamic
routes, URL and query parameters, `useNavigate`, `useParams`, nested and layout
routes, protected routes and 404 pages.

### Module 12 - Advanced state management
Prop drilling, Context API, `useReducer`, Context + reducer, Redux fundamentals
and Redux Toolkit, Zustand, server state vs client state, TanStack Query,
caching and synchronisation.

### Module 13 - Styling and UI development
External CSS, CSS modules, inline styles, conditional classes, responsive
design, Flexbox and Grid, Tailwind, Material UI, shadcn/ui, accessible
components, dark mode, animations.

### Module 14 - Testing, performance and deployment
Unit, integration and component testing, Vitest, React Testing Library, React
DevTools, error boundaries, `React.memo`, lazy loading, code splitting,
Suspense, profiling, production builds, environment configuration, deploying to
Vercel and Cloudflare Pages, Git workflows.

### Module 15 - Professional React development
Architecture and scalable structure, separation of concerns, reusable business
logic, compound components, higher-order components, render props, error
strategies, security, authentication and roles, file uploads, pagination,
search/filter/sort, realtime with WebSockets, TypeScript, React 19 features,
Server Components, and an introduction to Next.js and Server Actions.

---

## Projects

### 1. TaskPocket - to-do (Beginner, built)
Add, edit, delete, complete and filter tasks; persist with `localStorage`.
Practises modules 2-8. See `docs/04-project-taskpocket.md`.

### 2. Weather Forecaster (Beginner-Intermediate, built)
Geocoding search plus live current conditions from Open-Meteo; loading and
error states; request cancellation. Practises modules 2, 5, 7, 9 and introduces
data fetching ahead of module 10. See `docs/05-project-weather.md`.

### 3. Budget Tracker (Beginner-Intermediate, built)
Record money in and money out, derive totals and balance, and filter by
transaction type; persist with `localStorage`. Practises modules 2, 6, 7, 8 and 9.

### 4. E-commerce frontend (Intermediate, planned)
Product listings, product details, cart with totals, search and filtering,
shared state with Context or Zustand.

### 5. Admin dashboard (Intermediate-Advanced, planned)
Authentication, role-based UI, CRUD tables, charts, API integration.

### 6. Full-stack service marketplace (Advanced capstone, planned)
Customer and provider accounts, registration and login, service listings,
requests and messaging, backend and database integration, deployment.

---

## How to study this folder

1. Run the app (`npm run dev`) and open the Overview.
2. Work through Modules 1-9 in order, reading the source of each lesson in
   `src/modules/`.
3. After each lesson, do the practice tasks. Do not skip them.
4. Mark the lesson complete (saved in your browser) and answer the self-check
   questions before moving on.
5. Build TaskPocket yourself from scratch once you finish Module 8.
6. Build the Weather app yourself once you finish Module 9.
7. Only then move to the next folder (routing, APIs, advanced state).

Suggested pace: one module per study session, with the project work spread over
a few sessions. Understanding beats speed.
