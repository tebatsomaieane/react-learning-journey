# Project 1 - TaskPocket (To-do app)

**Level:** Beginner
**Source:** `src/projects/TaskPocket.jsx`
**Modules used:** 2 (arrays), 4 (props), 5 (events), 6 (state), 7 (lists and
conditional rendering), 8 (controlled form)

TaskPocket is a focused to-do app. It is small on purpose: every feature exists
to practise a specific foundation concept, and the code is small enough to read
in one sitting.

---

## Requirements

- Add a task from a text input.
- Toggle a task between active and done.
- Edit a task title inline.
- Delete a task.
- Filter tasks by all / active / done.
- Clear all completed tasks at once.
- Keep everything after a page refresh.
- Show a helpful empty state per filter.

---

## Data model

The entire app is driven by one array:

```js
task = {
  id: string,      // stable, unique identity (used as the React key)
  title: string,   // the task text
  done: boolean,   // completion state
}
```

The component's state:

```js
const [tasks, setTasks] = useLocalStorage("taskpocket-tasks", SEED_TASKS);
const [draft, setDraft] = useState("");        // new-task input
const [filter, setFilter] = useState("all");   // all | active | done
const [editingId, setEditingId] = useState(null);
const [editingTitle, setEditingTitle] = useState("");
```

Only `tasks` persists. The rest is temporary UI state and should reset on reload.

---

## Derived data (the important part)

Nothing else is stored. Counts, progress and the visible list are computed from
`tasks` on every render:

```js
const visibleTasks = tasks.filter((task) => {
  if (filter === "active") return !task.done;
  if (filter === "done") return task.done;
  return true;
});

const doneCount = tasks.filter((task) => task.done).length;
const activeCount = tasks.length - doneCount;
const progress = tasks.length ? (doneCount / tasks.length) * 100 : 0;
```

Why this matters: if you also stored `doneCount` in state, you would have to
remember to update it on every add, toggle, delete and clear. Forgetting once
creates a bug. Derived values cannot drift because they are recalculated from the
source.

---

## State transitions

Each action produces a brand-new array. Nothing is mutated.

| Action          | Update                                                      |
| --------------- | ----------------------------------------------------------- |
| Add             | `[...tasks, { id, title, done: false }]`                    |
| Toggle          | `tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)` |
| Edit title      | `tasks.map(t => t.id === id ? { ...t, title } : t)`         |
| Delete          | `tasks.filter(t => t.id !== id)`                            |
| Clear completed | `tasks.filter(t => !t.done)`                                |

All of them use the functional setter form (`setTasks(current => ...)`) so they
are safe even if several updates happen close together.

### Identity and keys

Each task gets `crypto.randomUUID()` when created (with a time-based fallback).
The row's `key={task.id}` stays stable even when the list is filtered or
reordered. This is why editing, toggling and deleting hit the correct row.

---

## Persistence

`useLocalStorage("taskpocket-tasks", SEED_TASKS)` behaves like `useState` but
writes to `localStorage` in an effect.

Design details worth noting:

- The initial value is only used when storage is empty. Deleting every task
  stores `[]`, so the seed does not come back.
- Corrupt JSON is caught and falls back to the seed instead of crashing.
- Storage failures (private mode, quota) are ignored so the UI keeps working.
- The hook still returns a normal setter, so updater functions work.

---

## Form behaviour

The new-task input is a controlled component:

```jsx
<input value={draft} onChange={(event) => setDraft(event.target.value)} />
```

The form's `onSubmit` calls `addTask`, which:

1. calls `event.preventDefault()` so the page does not reload;
2. trims the input and ignores empty titles;
3. appends a new task immutably;
4. clears the draft.

Enter submits because it is a real `<form>` with a submit button. No key
handlers needed. Inline editing also uses a small form so Enter saves, and
Escape cancels via `onKeyDown`.

---

## Filtering and empty states

The filter buttons update one `filter` value. The list is derived from it. When
the filtered list is empty, the component shows a message tailored to the active
filter instead of a blank area:

- All: "Your pocket is empty. Add your first task above."
- Active: "No active tasks. Everything is done."
- Done: "Nothing completed yet."

Empty states are part of good UX, not an afterthought.

---

## Accessibility choices

- The checkbox is a real `<button>` with `aria-pressed` and a descriptive
  `aria-label` ("Mark as done" / "Mark as not done"), so keyboard users can
  toggle tasks.
- Edit and delete buttons have `aria-label`s that include the task title, so a
  screen reader announces which task is affected.
- Filter buttons use `aria-pressed` to expose the active filter.
- Inputs have labels (or accessible names) and the layout keeps visible focus
  outlines from `index.css`.
- Keyboard support: Enter submits the form, Escape cancels an edit.

---

## File and component flow

```text
TaskPocket
├── PageHeader        title, summary, back link
├── form (add task)   controlled input + submit
├── filter buttons    update `filter`
├── ProgressBar       width from derived progress
├── task list
│   └── task row      toggle / inline edit / delete
├── clear completed   only when doneCount > 0
└── Callout           next-step ideas
```

If you refactor this, the natural next step is to extract a `TaskRow` component
and pass `task`, `onToggle`, `onEdit`, `onDelete` as props - a Module 4 exercise.

---

## Edge cases handled

- Empty or whitespace-only titles are ignored.
- Saving an empty edit cancels instead of creating a blank task.
- Deleting the task you are editing also exits edit mode.
- Clearing completed tasks while filtering to "done" shows the empty state.
- Duplicate titles are allowed (identity is the id, not the title).

---

## Practice extensions

1. **Due dates.** Add `dueDate` to the model, sort by it, and highlight overdue
   tasks. Practise `[...tasks].sort(...)` without mutation.
2. **Priority.** Add low/medium/high and colour the row. Practise conditional
   classes.
3. **Search.** Add a text filter that combines with the status filter (derive
   both in one `filter` call).
4. **Undo delete.** Keep the last deleted task in state and show an "Undo"
   button for a few seconds.
5. **Keyboard only.** Try to complete every action without a mouse. Fix whatever
   you cannot reach.
6. **Extract `TaskRow`.** Move the row markup into its own component and pass
   callbacks as props. This is the Module 4 pattern in real use.

---

## Self-review checklist

- [ ] Is `tasks` the only persistent state?
- [ ] Are all updates immutable and use the functional setter?
- [ ] Are list keys stable ids?
- [ ] Is the add form controlled and does it prevent default?
- [ ] Do all three filters have a correct empty state?
- [ ] Can every action be performed with the keyboard?
- [ ] Does the app survive a refresh and an empty list?
