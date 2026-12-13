# JavaScript for React

React is JavaScript. This guide is the subset that matters most, with examples
you can run in the browser console or in the app. If a section feels shaky, slow
down here before continuing - everything later depends on it.

---

## 1. Variables: const and let

```js
const appName = "React Foundations Lab"; // cannot be reassigned
let visits = 0;                           // can be reassigned
visits = visits + 1;
```

- Use `const` by default.
- Use `let` only when the binding must change.
- Avoid `var`. It is function-scoped and hoisted in ways that cause bugs.

`const` prevents reassignment of the *binding*, not mutation of the value:

```js
const user = { name: "Tebatso" };
user.name = "Lerato";   // allowed (mutation)
// user = {};          // not allowed (reassignment)
```

In React, you still avoid this mutation because React relies on references.

---

## 2. Functions and arrow functions

```js
function add(a, b) {
  return a + b;
}

const addArrow = (a, b) => a + b;       // implicit return
const square = (n) => n * n;
const log = (message) => {               // block body needs return
  console.log(message);
  return message;
};
```

Arrow functions are everywhere in React: event handlers, array callbacks,
custom hooks. They do not have their own `this`, which is usually what you want
in React anyway.

---

## 3. Arrays and objects

```js
const numbers = [4, 7, 10];
const user = { name: "Tebatso", role: "Engineer" };

numbers[0];          // 4
numbers.length;      // 3
user.name;           // "Tebatso"
user["role"];        // "Engineer"
```

### The four array methods you need

```js
const numbers = [4, 7, 10, 13, 16, 21];

// map: transform every item -> new array, same length
const doubled = numbers.map((n) => n * 2);
// [8, 14, 20, 26, 32, 42]

// filter: keep items that pass -> new, shorter array
const evens = numbers.filter((n) => n % 2 === 0);
// [4, 10, 16]

// find: first matching item -> item or undefined
const firstBig = numbers.find((n) => n > 10);
// 13

// reduce: fold into one value
const total = numbers.reduce((sum, n) => sum + n, 0);
// 71
```

Rules that prevent most bugs:

- `map`, `filter`, `slice`, `concat` return **new** arrays.
- `push`, `pop`, `splice`, `sort`, `reverse` **mutate** the original.
- For React state, prefer the non-mutating versions.

```js
// React-safe sort
const sorted = [...items].sort((a, b) => a.title.localeCompare(b.title));
```

---

## 4. Destructuring

```js
const user = { name: "Tebatso", role: "Engineer", city: "Cape Town" };

// Object destructuring
const { name, role } = user;

// Rename and default
const { city: hometown = "Unknown" } = user;

// Function parameter destructuring (how props arrive)
function Card({ title, children }) {
  return <section>{title}{children}</section>;
}

// Array destructuring (useState returns a tuple)
const [count, setCount] = useState(0);
const [first, second] = [10, 20];
```

---

## 5. Spread and rest

```js
const user = { name: "Tebatso", role: "Engineer" };
const promoted = { ...user, role: "Senior Engineer" };

const numbers = [4, 7, 10];

// Spread into a new array
const more = [...numbers, 13];

// Rest in a function: collect remaining args
function sum(...values) {
  return values.reduce((total, n) => total + n, 0);
}

// Rest in destructuring
const [head, ...tail] = numbers; // head = 4, tail = [7, 10]
```

In JSX, `{...props}` spreads all props onto an element:

```jsx
function Button({ label, ...rest }) {
  return <button {...rest}>{label}</button>;
}
```

---

## 6. Template literals

```js
const name = "Tebatso";
const message = `Hello, ${name}! You have ${2 + 3} new messages.`;
```

Note: the syntax is a dollar sign followed by braces. In documentation it is
easy to confuse with React's `{ }` expressions, but inside a template literal it
is plain JavaScript.

---

## 7. Ternaries, logical operators and short-circuiting

```js
const label = count === 0 ? "Empty" : `${count} items`;

// && returns the first falsy value, or the last value
const canSubmit = isValid && hasChanges;

// || returns the first truthy value
const displayName = nickname || "Guest";   // falls back for "", 0, false

// ?? falls back only for null / undefined
const safeName = nickname ?? "Guest";
```

The `??` operator is usually what you want for defaults, because it does not
treat `0`, `""` or `false` as missing.

---

## 8. Optional chaining

```js
const city = user.address?.city;      // undefined instead of throwing
const first = items?.[0];
const result = obj.method?.();        // call only if it exists
```

Use it when data may not be loaded yet, e.g. API responses or optional props.

---

## 9. Modules: import and export

```js
// utils/math.js
export function add(a, b) {
  return a + b;
}
export const PI = 3.14159;
export default function multiply(a, b) {
  return a * b;
}

// another file
import multiply, { add, PI } from "./utils/math.js";
```

- A module can have one default export and many named exports.
- In React, components are usually default exports, utilities named exports.
- Use the file extension (`.js` / `.jsx`) or rely on the bundler's resolution.

---

## 10. Promises, async/await and fetch

A promise represents a future value.

```js
fetch("https://api.example.com/users")
  .then((response) => response.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));
```

`async`/`await` is the readable version:

```js
async function loadUsers() {
  try {
    const response = await fetch("https://api.example.com/users");

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  } finally {
    console.log("finished");
  }
}
```

Critical `fetch` facts:

- `fetch` **resolves** on HTTP errors like 404 or 500. Check `response.ok`.
- It **rejects** on network failures (offline, DNS, CORS block).
- `response.json()` is also async and can throw on invalid JSON.
- Always handle the error path; an unhandled rejection is an invisible bug.

### Cancelling requests

```js
const controller = new AbortController();

fetch(url, { signal: controller.signal })
  .then((response) => response.json())
  .catch((error) => {
    if (error.name === "AbortError") return; // expected
    console.error(error);
  });

// later, e.g. when the user searches again
controller.abort();
```

The Weather project uses exactly this pattern and stores the controller in a
`useRef`.

---

## 11. Immutability patterns

```js
// Add to an array
setItems([...items, newItem]);
setItems((current) => [...current, newItem]);

// Remove by id
setItems(items.filter((item) => item.id !== id));

// Update one field of one item
setItems(
  items.map((item) =>
    item.id === id ? { ...item, done: !item.done } : item
  )
);

// Update an object
setUser({ ...user, name: "Tebatso" });

// Nested update
setUser({
  ...user,
  address: { ...user.address, city: "Nairobi" },
});
```

If you find yourself needing `push`, `splice` or direct assignment on state
data, there is almost always a cleaner immutable version.

---

## 12. Events in plain JavaScript

React events are similar, but camelCase and passed as functions.

```js
const button = document.querySelector("button");

button.addEventListener("click", (event) => {
  console.log(event.type);      // "click"
  console.log(event.target);    // the button
  event.preventDefault();       // cancel default behaviour
  event.stopPropagation();      // stop bubbling
});
```

In React:

```jsx
<button onClick={(event) => console.log(event.type)}>Click</button>
```

---

## 13. Practice exercises

1. Given `[3, 8, 12, 5, 20]`, produce the doubled evens with `filter` + `map`.
2. Given an array of users, return the first user with the role `"admin"`.
3. Compute the total price of a cart with `reduce`.
4. Write `updateTask(task, { done: true })` that returns a new task object.
5. Given `{ user: { profile: null } }`, safely read `profile.name` without
   throwing.
6. Fetch a URL and return `[]` if the request fails, using `async`/`await`.
7. Destructure `name` and `role` from a user object in a function signature, with
   `role` defaulting to `"member"`.

If you can do all seven without looking anything up, you are ready for React.
