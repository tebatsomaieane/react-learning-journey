# The React Mental Model

This is the "why" behind React. If you internalise this document, most React
questions answer themselves.

## 1. UI is a function of state

React's central idea is:

```text
UI = f(state)
```

You do not tell React *how* to change the DOM. You tell it what the UI should
look like for the current data, and React figures out the DOM changes.

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

Given `count = 3`, the UI is always "a button that says Count: 3". There is no
separate code path that mutates the button's text. That single source of truth
is why React apps stay predictable as they grow.

### Imperative vs declarative

Imperative: step-by-step instructions to mutate the DOM.

```js
const label = document.querySelector("#label");
let count = 0;
button.addEventListener("click", () => {
  count += 1;
  label.textContent = count;
  document.title = `Count: ${count}`;
});
```

Declarative: describe the result for a given state.

```jsx
const [count, setCount] = useState(0);
useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);
return <span id="label">{count}</span>;
```

Both update the same things. The declarative version keeps every update tied to
one value, so there is no way to forget one of them.

---

## 2. Render, then commit, then paint

A "render" in React does **not** mean "paint pixels". It means React calls your
components to figure out what the UI should be.

1. **Trigger** - state changes, or a parent re-renders.
2. **Render phase** - React calls your components. They return element
   descriptions (plain objects). This must be pure: no side effects.
3. **Reconciliation** - React compares the new element tree with the previous
   one to compute the minimal changes.
4. **Commit phase** - React applies those changes to the real DOM.
5. **Paint** - the browser draws the result.
6. **Effects** - `useEffect` callbacks run after the commit.

This is why you must keep rendering pure. If a component changes external state
during render, React may call it twice (especially in `StrictMode`) and the
behaviour becomes unpredictable.

---

## 3. The virtual DOM and reconciliation

The virtual DOM is an in-memory tree of plain objects describing the UI. On each
render React builds a new tree, then diffs it against the old one. This diff is
called **reconciliation**.

Two consequences matter for your code:

**Element type matters.** If the type at a position changes (`<div>` to
`<section>`, or `Task` to `Note`), React unmounts the old subtree and mounts a
new one. State inside it is lost.

**Keys identify list items.** For a list, React uses `key` to match old elements
to new ones. Give it a stable identity:

```jsx
{tasks.map((task) => (
  <TaskRow key={task.id} task={task} />
))}
```

Using the array index as a key is risky for dynamic lists. If items are removed
or reordered, indexes shift, React matches the wrong old element to the new one,
and DOM state (input text, animation, focus) can end up in the wrong row.

---

## 4. Components are functions that return descriptions

A component is a JavaScript function whose name starts with a capital letter and
that returns elements.

```jsx
function Welcome({ name }) {
  return <h1>Hello, {name}</h1>;
}
```

- Capital letter: JSX treats lowercase tags as HTML and uppercase tags as
  components.
- One root: return a single element or a fragment.
- Pure: same props/state produces the same output; no side effects in the body.

Components compose: small components become bigger ones, and a screen is just a
tree of components.

---

## 5. Data flows down, events flow up

React enforces **one-way data flow**:

- A parent passes data to a child through **props** (read-only).
- If a child needs to change something, it calls a **function prop** the parent
  provided.

```jsx
function Parent() {
  const [open, setOpen] = useState(false);
  return <Child isOpen={open} onToggle={() => setOpen((v) => !v)} />;
}

function Child({ isOpen, onToggle }) {
  return <button onClick={onToggle}>{isOpen ? "Close" : "Open"}</button>;
}
```

The parent owns the state. The child only displays it and requests changes. This
keeps the flow traceable: when something is wrong, you know which component owns
the data.

### Lifting state up

When two siblings need the same data, move it to their closest common parent.
The parent passes the value and the setters/callbacks down.

### State ownership rules of thumb

- Keep state as close as possible to where it is used.
- Lift it only when another component genuinely needs it.
- Never duplicate state that can be derived. If you can compute it, compute it.

---

## 6. State updates are scheduled, not immediate

Calling a setter schedules a re-render. In the current render, the state variable
still holds its old value.

```jsx
function handleClick() {
  setCount(count + 1); // schedules a render with count + 1
  setCount(count + 1); // still uses the same old count
} // ends at +1, not +2
```

Use the functional form when the next value depends on the previous one:

```jsx
setCount((current) => current + 1);
setCount((current) => current + 1); // now ends at +2
```

React batches multiple updates inside the same event handler into one re-render,
which is why the functional form is the reliable way to accumulate.

---

## 7. Immutability is not optional

React decides whether to re-render partly by comparing references. If you mutate
an object or array in place, the reference does not change and React may skip the
update.

```js
// Wrong for React state
tasks.push(newTask);
user.name = "Tebatso";

// Right: create a new value
setTasks([...tasks, newTask]);
setUser({ ...user, name: "Tebatso" });
```

Common immutable operations:

| Operation        | Immutable form                                  |
| ---------------- | ----------------------------------------------- |
| Add item         | `[...items, newItem]`                           |
| Remove item      | `items.filter((i) => i.id !== id)`              |
| Update one item  | `items.map((i) => i.id === id ? {...i, x} : i)` |
| Update object    | `{ ...obj, key: value }`                        |
| Sort             | `[...items].sort(compare)`                      |
| Insert at index  | `[...items.slice(0, i), x, ...items.slice(i)]`  |

---

## 8. Effects synchronise with the outside world

Rendering must be pure. Anything that touches the outside world - timers,
subscriptions, network requests, the document title, the DOM directly - belongs
in `useEffect`.

```jsx
useEffect(() => {
  const id = setInterval(() => setNow(new Date()), 1000);
  return () => clearInterval(id); // cleanup
}, []);
```

The dependency array controls when the effect re-runs:

- No array: after every render.
- `[]`: once after mount.
- `[a, b]`: after mount and whenever `a` or `b` changes.

If an effect sets state, make sure it cannot loop forever. If you can compute a
value from existing state during render, do that instead of storing it with an
effect.

---

## 9. Single Page Applications

An SPA loads one HTML document. JavaScript renders the views, and navigation
swaps components instead of requesting new HTML pages. The URL can still change
(client-side routing), which keeps links shareable and the back button working.

This project uses a **hash router** (`#/module/6`) built by hand in
`src/hooks/useHashRoute.js`. Module 11 replaces it with React Router, which
provides the same core pieces: a location source, a route matcher and navigation.

---

## 10. Common myths

**"React is fast because of the virtual DOM."**
The virtual DOM is an implementation detail. React is fast enough because it
updates efficiently, but the bigger win is that it makes complex UI updates
predictable and maintainable.

**"Everything must be a component."**
Components are for UI. Pure helper functions, data transforms and constants
should stay ordinary JavaScript.

**"More hooks make better code."**
Hooks solve specific problems. Reach for `useMemo`/`useCallback` when you have a
measured reason, not by default.

**"Effects are for everything."**
Effects are for synchronising with external systems. Derived data should be
computed during render.

---

## A checklist for reasoning about any React bug

1. What is the source-of-truth state? Where does it live?
2. Is any of it mutated in place?
3. Does the UI read derived data correctly, or is there stale duplicate state?
4. Are list items keyed by stable identity?
5. Are effects running with the right dependencies, and do they clean up?
6. Is the state actually owned by the closest common parent?
7. Are props read-only, with changes requested via callbacks?

Work through those and most problems reveal themselves.
