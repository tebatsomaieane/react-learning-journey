# React Learning Journey

My path through React, modern JavaScript and full-stack development, built one
folder at a time. Each folder is a self-contained project with lessons, working
code and written notes - not just a collection of exercises.

The goal is simple: be able to explain every concept and rebuild every project
from scratch.

## Folders

| Folder | Topic | Status |
| --- | --- | --- |
| [`01-react-foundations`](./01-react-foundations/) | React foundations, hooks, and three beginner projects | Done |
| [`02-routing-and-apis`](./02-routing-and-apis/) | React Router, protected routes, real API fetching | Done |
| [`03-advanced-state`](./03-advanced-state/) | Context + reducer and Zustand state patterns | Done |
| [`04-fullstack-projects`](./04-fullstack-projects/) | React + Express CRUD app (full-stack basics) | Done |

## What is in a folder

Each folder contains:

- A runnable app (or client/server pair) with focused examples.
- Well-commented source split into components, hooks/store, and pages.
- Practical projects built from the same concepts.
- `docs/` explaining the theory and design decisions.
- A `README.md` with setup and structure.

## Start here

```bash
cd 01-react-foundations
npm install
npm run dev
```

Then read
[`01-react-foundations/README.md`](./01-react-foundations/README.md) and work
through the modules in order. For the full-stack folder, run the server and
client in separate terminals (see its README).

## Principles I am following

- Understand the reason before the syntax.
- Write comments that explain decisions, not obvious lines.
- Prefer plain JavaScript and the platform over extra dependencies while
  learning.
- Build small, finish it, document it, then extend it.
- If I cannot explain it, I do not know it yet.
