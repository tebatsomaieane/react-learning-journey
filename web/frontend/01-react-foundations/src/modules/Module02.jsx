// ============================================================================
// Module 2 - JavaScript for React
// ----------------------------------------------------------------------------
// React is JavaScript. Every prop, state update and list you render is just JS.
// This module focuses on the specific features you will use constantly, with a
// live playground for the array methods.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

export default function Module02() {
  return (
    <div>
      <LessonSection step={1} title="Definition - the language behind React">
        <p>
          React does not add a new language. It adds a way to <em>describe UI</em>
          {" "}using JavaScript. If you are comfortable with modern JavaScript,
          React becomes mostly about components and state. If you are shaky on
          arrays, objects, functions and promises, React will feel harder than it
          is.
        </p>
        <p>The essentials you need:</p>
        <div className="row">
          {[
            "let / const",
            "arrow functions",
            "arrays & objects",
            "map / filter / reduce",
            "destructuring",
            "spread / rest",
            "template literals",
            "ternaries",
            "import / export",
            "promises & async/await",
            "fetch",
            "immutability",
          ].map((item) => (
            <span className="tag" key={item}>
              {item}
            </span>
          ))}
        </div>
      </LessonSection>

      <LessonSection step={2} title="Syntax - variables, functions and expressions">
        <CodeBlock
          label="The basics you will reach for daily"
          code={`
            // const: the binding never changes (use it by default)
            const appName = "React Foundations Lab";

            // let: the binding will be reassigned
            let visits = 0;
            visits = visits + 1;

            // Arrow functions: concise, and they keep the surrounding 'this'
            const double = (n) => n * 2;
            const greet = (name) => "Hello, " + name;

            // Template literals: embed expressions inside dollar-brace placeholders
            const message = \`\${greet("Tebatso")} - welcome to \${appName}\`;

            // Ternary: a value, not a statement
            const status = visits > 0 ? "returning" : "new";
          `}
        />

        <Callout variant="warning" title="Avoid var">
          <p style={{ margin: 0 }}>
            <code>var</code> is function-scoped and hoisted in ways that cause
            subtle bugs. Modern React code uses <code>const</code> by default and{" "}
            <code>let</code> only when a value must be reassigned. You will
            almost never need <code>var</code>.
          </p>
        </Callout>

        <p>
          Arrays and objects are the shape of nearly all React data: a list of
          tasks, a product, a form. You will transform them with pure methods
          that return <em>new</em> values instead of mutating the originals.
        </p>
      </LessonSection>

      <LessonSection step={3} title="Array methods - the live playground">
        <ArrayPlayground />
        <CodeBlock
          label="The same logic in code"
          code={`
            const numbers = [4, 7, 10, 13, 16, 21];

            const doubled = numbers.map((n) => n * 2);
            const evens = numbers.filter((n) => n % 2 === 0);
            const firstBig = numbers.find((n) => n > 10);
            const total = numbers.reduce((sum, n) => sum + n, 0);

            // map     -> new array, same length
            // filter  -> new array, fewer items
            // find    -> a single item (or undefined)
            // reduce  -> a single value of any type
          `}
        />
      </LessonSection>

      <LessonSection step={4} title="Destructuring and the spread operator">
        <p>
          Destructuring pulls values out of arrays and objects. Spread copies
          them. Both appear everywhere in React - especially when updating state
          and passing props.
        </p>
        <CodeBlock
          label="Destructuring and spread"
          code={`
            const user = { name: "Tebatso", role: "Engineer", city: "Cape Town" };

            // Object destructuring (props use this constantly)
            const { name, role } = user;

            // Rename while destructuring, and set a default
            const { city: hometown = "Unknown" } = user;

            // Array destructuring (useState returns a tuple)
            const scores = [10, 20, 30];
            const [first, second] = scores;

            // Rest: collect the remaining items
            const [head, ...tail] = scores; // head = 10, tail = [20, 30]

            // Spread: copy, then override one field
            const promoted = { ...user, role: "Senior Engineer" };
          `}
        />

        <Callout variant="info" title="Why spread matters for state">
          <p style={{ margin: 0 }}>
            React expects you to create a <em>new</em> object or array when
            something changes. <code>{'{ ...user, role: "..." }'}</code> copies
            the old fields and replaces one, without mutating the original.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={5} title="Optional chaining, nullish coalescing and immutability">
        <CodeBlock
          label="Safe access and safe updates"
          code={`
            const profile = { name: "Tebatso", address: null };

            // Optional chaining: stops instead of throwing
            const city = profile.address?.city; // undefined, no crash

            // Nullish coalescing: fall back only for null / undefined
            const label = profile.nickname ?? "Guest";

            // Immutability: never do this to React state...
            // scores.push(40);

            // ...do this instead: build a new value
            const nextScores = [...scores, 40];
          `}
        />
        <p>
          <strong>Immutability</strong> is the single most important JavaScript
          habit for React. When you change an array or object in place, React can
          no longer tell that anything changed, because the reference is the same.
          Always create a new value.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Modules, promises and async/await">
        <p>
          React code is split across files with ES modules. You will also fetch
          data from APIs, which is asynchronous and can fail - so it needs
          <code>try / catch / finally</code>.
        </p>
        <CodeBlock
          label="Modules"
          code={`
            // import named and default exports
            import { formatPrice } from "./utils/format.js";
            import Button from "./components/Button.jsx";

            // export them
            export function formatPrice(value) {
              return value.toFixed(2);
            }

            export default function App() {
              return <Button>Buy</Button>;
            }
          `}
        />
        <CodeBlock
          label="async / await + fetch + error handling"
          code={`
            async function loadUser(id) {
              try {
                const response = await fetch(
                  "https://api.example.com/users/" + id
                );

                if (!response.ok) {
                  throw new Error("Request failed: " + response.status);
                }

                const data = await response.json();
                return data;
              } catch (error) {
                console.error("Could not load user", error);
                return null;
              } finally {
                console.log("loadUser finished");
              }
            }

            // A promise represents a future value. async functions return one.
            // await pauses this function until the promise settles.
          `}
        />
        <Callout variant="warning" title="The classic fetch trap">
          <p style={{ margin: 0 }}>
            <code>fetch</code> does <strong>not</strong> reject on HTTP errors
            like 404 or 500. It only rejects on network failures. Always check{" "}
            <code>response.ok</code> yourself, as shown above.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="Beginners often...">
          <ul style={{ margin: 0 }}>
            <li>
              Use <code>push</code>, <code>splice</code> or direct assignment on
              state values. Prefer <code>map</code>, <code>filter</code>,{" "}
              <code>slice</code>, spread and object spread.
            </li>
            <li>
              Forget that <code>map</code> and <code>filter</code> return new
              arrays; they do not change the original.
            </li>
            <li>
              Use <code>.</code> to read a property that might be null instead of{" "}
              <code>?.</code>.
            </li>
            <li>
              Treat <code>await</code> as available in any function. It is only
              valid inside <code>async</code> functions.
            </li>
            <li>
              Assume <code>fetch</code> throws on a 404. It does not - check{" "}
              <code>response.ok</code>.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "What is the difference between map and forEach?",
              answer:
                "map returns a new array built from each return value. forEach runs a callback for side effects and returns undefined.",
            },
            {
              question: "Why should you avoid mutating state arrays?",
              answer:
                "React compares references to detect changes. Mutating in place keeps the same reference, so React may not re-render. Create a new array/object instead.",
            },
            {
              question: "When does ?? fall back?",
              answer:
                "Only when the left side is null or undefined. Unlike ||, it does not fall back for 0, empty string or false.",
            },
            {
              question: "Does fetch reject on a 500 response?",
              answer:
                "No. It resolves with a response where response.ok is false. You must check response.ok and throw yourself if needed.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Live playground: demonstrates state (preview of Module 6) plus the four
// array methods. The numbers themselves are the only state; everything else is
// *derived* from them on each render, so it can never go out of sync.
// ---------------------------------------------------------------------------
function ArrayPlayground() {
  const [numbers, setNumbers] = useState([4, 7, 10, 13, 16, 21]);
  const [draft, setDraft] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const value = Number(draft);

    if (draft.trim() === "" || Number.isNaN(value)) return;

    // Functional update: build a brand-new array instead of mutating.
    setNumbers((current) => [...current, value]);
    setDraft("");
  }

  const doubled = numbers.map((n) => n * 2);
  const evens = numbers.filter((n) => n % 2 === 0);
  const firstBig = numbers.find((n) => n > 10);
  const total = numbers.reduce((sum, n) => sum + n, 0);

  return (
    <Demo label="Live array methods">
      <form className="row" onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <input
          className="input"
          style={{ maxWidth: 160 }}
          type="number"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a number"
          aria-label="Add a number"
        />
        <button className="btn" type="submit">
          Add
        </button>
        <button
          className="btn btn--ghost"
          type="button"
          onClick={() => setNumbers([4, 7, 10, 13, 16, 21])}
        >
          Reset
        </button>
      </form>

      <div className="row" style={{ marginBottom: 16 }}>
        {numbers.map((n, index) => (
          <span className="chip" key={`${n}-${index}`}>
            {n}
          </span>
        ))}
      </div>

      <div className="grid grid--2">
        <div className="card">
          <strong>map - doubled</strong>
          <div className="row" style={{ marginTop: 8 }}>
            {doubled.map((n, index) => (
              <span className="tag" key={index}>
                {n}
              </span>
            ))}
          </div>
        </div>
        <div className="card">
          <strong>filter - evens</strong>
          <div className="row" style={{ marginTop: 8 }}>
            {evens.map((n, index) => (
              <span className="tag" key={`${n}-${index}`}>
                {n}
              </span>
            ))}
            {evens.length === 0 && <span className="text-small text-muted">none</span>}
          </div>
        </div>
        <div className="card">
          <strong>find - first above 10</strong>
          <p className="mb-0" style={{ marginTop: 8 }}>
            {firstBig ?? "none"}
          </p>
        </div>
        <div className="card">
          <strong>reduce - total</strong>
          <p className="mb-0" style={{ marginTop: 8 }}>
            {total}
          </p>
        </div>
      </div>
    </Demo>
  );
}
