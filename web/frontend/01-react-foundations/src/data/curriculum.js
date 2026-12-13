// ============================================================================
// curriculum.js
// ----------------------------------------------------------------------------
// Single source of truth for the course. Every page (sidebar, overview,
// roadmap, projects index) reads from this file instead of hard-coding lists.
//
// Why keep the data separate from the UI?
//   - One place to update when a module changes.
//   - The sidebar, home page and roadmap can never drift out of sync.
//   - It keeps components focused on *rendering*, not on *what exists*.
// ============================================================================

export const courseMeta = {
  title: "React Foundations Lab",
  tagline: "A hands-on React course you can read, run and learn from.",
  description:
    "An interactive learning repository for React. Every lesson is written in plain JS and lives in the same app, so you can read the explanation, inspect the source, and use the live demo side by side.",
  version: "1.0.0",
};

// The 15-module roadmap from the course plan. Modules 1-9 are implemented in
// this repository. Modules 10-15 are intentionally marked as "planned" so the
// repository stays honest about what it contains.
export const modules = [
  {
    id: 1,
    title: "React foundations",
    short: "Components, the virtual DOM, declarative UI and how a React app boots.",
    status: "available",
    path: "/module/1",
    concepts: [
      "What React is and why it exists",
      "Libraries vs frameworks",
      "Declarative vs imperative UI",
      "The virtual DOM and reconciliation",
      "Single Page Applications",
      "Your first Vite project",
    ],
  },
  {
    id: 2,
    title: "JavaScript for React",
    short: "The JS features you will use every single day in React.",
    status: "available",
    path: "/module/2",
    concepts: [
      "const and let",
      "Arrow functions",
      "map, filter, find, reduce",
      "Destructuring and spread",
      "Template literals and ternaries",
      "Modules, promises and async/await",
      "Immutability",
    ],
  },
  {
    id: 3,
    title: "JSX and components",
    short: "How JSX turns JavaScript into UI, and how to compose components.",
    status: "available",
    path: "/module/3",
    concepts: [
      "JSX rules",
      "Embedding expressions",
      "Attributes and className",
      "Functional components",
      "Composition and fragments",
      "Organising component folders",
    ],
  },
  {
    id: 4,
    title: "Props and data flow",
    short: "Pass data down the tree and keep one-way data flow predictable.",
    status: "available",
    path: "/module/4",
    concepts: [
      "Passing and receiving props",
      "Destructuring props",
      "Default values",
      "Functions as props",
      "The children prop",
      "One-way data flow",
    ],
  },
  {
    id: 5,
    title: "Events and user interaction",
    short: "Handle clicks, typing and form events the React way.",
    status: "available",
    path: "/module/5",
    concepts: [
      "React's event system",
      "onClick, onChange, onSubmit",
      "Passing arguments to handlers",
      "The event object",
      "preventDefault and propagation",
    ],
  },
  {
    id: 6,
    title: "State management",
    short: "Make components remember data with useState and immutable updates.",
    status: "available",
    path: "/module/6",
    concepts: [
      "Props vs state",
      "useState basics",
      "Updating numbers, strings, arrays and objects",
      "Functional updates",
      "Lifting state up",
      "Derived state",
    ],
  },
  {
    id: 7,
    title: "Conditional rendering and lists",
    short: "Render UI conditionally and turn arrays into lists safely.",
    status: "available",
    path: "/module/7",
    concepts: [
      "if, ternary and logical AND",
      "Rendering with map()",
      "Keys and why indexes can hurt",
      "Filtering data",
      "Empty states",
    ],
  },
  {
    id: 8,
    title: "Forms and validation",
    short: "Build controlled forms with real client-side validation.",
    status: "available",
    path: "/module/8",
    concepts: [
      "Controlled vs uncontrolled inputs",
      "Inputs, textareas and selects",
      "Handling multiple fields",
      "Validation and error messages",
      "Resetting a form",
    ],
  },
  {
    id: 9,
    title: "React Hooks",
    short: "useEffect, useRef, useMemo, custom hooks and the rules of hooks.",
    status: "available",
    path: "/module/9",
    concepts: [
      "Rules of hooks",
      "useEffect and dependencies",
      "Cleanup functions",
      "useRef",
      "useMemo and useCallback",
      "Building custom hooks",
    ],
  },
  {
    id: 10,
    title: "APIs and backend services",
    short: "Fetch data, model loading/error states and talk to a real backend.",
    status: "planned",
    path: null,
    concepts: [
      "HTTP and JSON",
      "Fetch and Axios",
      "CRUD operations",
      "Environment variables",
      "Authentication and CORS",
    ],
  },
  {
    id: 11,
    title: "Routing and navigation",
    short: "Build multi-page SPAs with React Router and protected routes.",
    status: "planned",
    path: null,
    concepts: [
      "BrowserRouter",
      "Dynamic and nested routes",
      "useParams and useNavigate",
      "Protected and not-found routes",
    ],
  },
  {
    id: 12,
    title: "Advanced state management",
    short: "Context, reducers, Redux Toolkit, Zustand and TanStack Query.",
    status: "planned",
    path: null,
    concepts: [
      "Prop drilling",
      "Context + useReducer",
      "Redux Toolkit slices",
      "Zustand",
      "Server state with TanStack Query",
    ],
  },
  {
    id: 13,
    title: "Styling and UI development",
    short: "From plain CSS to Tailwind, component libraries and accessibility.",
    status: "planned",
    path: null,
    concepts: [
      "CSS modules and inline styles",
      "Flexbox and Grid",
      "Tailwind CSS",
      "shadcn/ui and Material UI",
      "Dark mode and accessibility",
    ],
  },
  {
    id: 14,
    title: "Testing, performance and deployment",
    short: "Ship confidently with tests, profiling and production builds.",
    status: "planned",
    path: null,
    concepts: [
      "Vitest and Testing Library",
      "Error boundaries",
      "React.memo and lazy loading",
      "Suspense and code splitting",
      "Deploying to Vercel",
    ],
  },
  {
    id: 15,
    title: "Professional React development",
    short: "Architecture, patterns, TypeScript, React 19 and Next.js.",
    status: "planned",
    path: null,
    concepts: [
      "Scalable project structure",
      "Compound components and render props",
      "TypeScript with React",
      "React 19 and Server Components",
      "Introduction to Next.js",
    ],
  },
];

// The practical projects from the course plan. The beginner projects are built
// here; the rest are documented as the next milestones.
export const projects = [
  {
    id: "taskpocket",
    title: "TaskPocket",
    level: "Beginner",
    status: "available",
    path: "/projects/taskpocket",
    thumb: "taskpocket",
    summary:
      "A calm, focused to-do app that practises state, lists, forms and persistence.",
    features: [
      "Add, edit and delete tasks",
      "Mark tasks as complete",
      "Filter by all / active / done",
      "Persist tasks in localStorage",
    ],
  },
  {
    id: "weather",
    title: "Weather Forecaster",
    level: "Beginner - Intermediate",
    status: "available",
    path: "/projects/weather",
    thumb: "weather",
    summary:
      "Search any city and show live weather from a real, key-free API.",
    features: [
      "Geocoding city search",
      "Live current conditions",
      "Loading and error states",
      "Request cancellation with AbortController",
    ],
  },
  {
    id: "budget",
    title: "Budget Tracker",
    level: "Beginner - Intermediate",
    status: "available",
    path: "/projects/budget",
    thumb: "budget",
    summary:
      "A budget tracker that records money in and money out and derives the balance.",
    features: [
      "Add income and expenses",
      "Derived totals and balance",
      "Filter by transaction type",
      "Persist records in localStorage",
    ],
  },
  {
    id: "ecommerce",
    title: "E-commerce frontend",
    level: "Intermediate",
    status: "planned",
    path: null,
    thumb: "muted",
    summary:
      "Product listings, a cart, product pages, search and shared state.",
    features: [
      "Product grid and details",
      "Shopping cart with totals",
      "Search and filtering",
      "Context API or Zustand",
    ],
  },
  {
    id: "dashboard",
    title: "Admin dashboard",
    level: "Intermediate - Advanced",
    status: "planned",
    path: null,
    thumb: "muted",
    summary:
      "Authenticated dashboards with roles, CRUD tables and data charts.",
    features: [
      "Authentication and roles",
      "CRUD operations",
      "Data tables and charts",
      "API integration",
    ],
  },
  {
    id: "marketplace",
    title: "Service marketplace",
    level: "Advanced capstone",
    status: "planned",
    path: null,
    thumb: "muted",
    summary:
      "A full-stack app connecting customers and service providers end to end.",
    features: [
      "Customer and provider accounts",
      "Service listings and requests",
      "Messaging",
      "Backend, database and deployment",
    ],
  },
];

// The eight-part study method used throughout the course. Shown on the
// overview page so learners know how each lesson is structured.
export const learningMethod = [
  "Definition - what the concept means",
  "Purpose - why React needs it",
  "Syntax - how to write it",
  "Explanation - what each line does",
  "Examples - simple and real-world",
  "Practice - write it yourself",
  "Common mistakes - what to avoid",
  "Assessment - check your understanding",
];

export const techStack = [
  { name: "React 19", role: "Component-based UI library" },
  { name: "Vite 8", role: "Dev server and production build" },
  { name: "JavaScript (ES2023)", role: "Language, no TypeScript in this folder" },
  { name: "Plain CSS", role: "Design system and theming" },
  { name: "Oxlint", role: "Fast React-aware linting" },
];
