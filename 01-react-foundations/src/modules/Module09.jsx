// ============================================================================
// Module 9 - React Hooks
// ----------------------------------------------------------------------------
// Hooks let function components use React features like state, side effects and
// refs. This module covers the rules, the most common hooks, the dependency
// array, cleanup functions and building your own reusable hook.
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

// ---------------------------------------------------------------------------
// A custom hook. Any function whose name starts with "use" and that calls other
// hooks is a custom hook. It encapsulates reusable stateful logic.
// ---------------------------------------------------------------------------
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  // useCallback keeps the toggle function stable between renders.
  const toggle = useCallback(() => {
    setValue((current) => !current);
  }, []);

  return [value, toggle];
}

// ---------------------------------------------------------------------------
// useEffect + cleanup: a running clock that stops when unmounted or toggled off.
// ---------------------------------------------------------------------------
function ClockDemo() {
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // If the clock is not running, there is nothing to set up.
    if (!running) return undefined;

    // setInterval is a side effect. We store its id so we can clean it up.
    const id = setInterval(() => setNow(new Date()), 1000);

    // The cleanup runs before the next effect and when the component unmounts.
    return () => clearInterval(id);
  }, [running]); // re-run this effect whenever `running` changes

  return (
    <Demo label="useEffect + cleanup (a clock)">
      <div className="row">
        <span className="badge badge--primary" style={{ fontSize: "1rem", padding: "8px 16px" }}>
          {now.toLocaleTimeString()}
        </span>
        <button
          className="btn"
          type="button"
          onClick={() => setRunning((current) => !current)}
        >
          {running ? "Stop" : "Start"}
        </button>
      </div>
      <p className="text-small text-muted" style={{ margin: "10px 0 0" }}>
        Toggling off runs the cleanup, which clears the interval. Without it, the
        timer would keep running and leak.
      </p>
    </Demo>
  );
}

// ---------------------------------------------------------------------------
// useRef: point at a real DOM node. Notice the ref is only read inside an event
// handler, never during render - that is the correct way to use a ref.
// ---------------------------------------------------------------------------
function RefDemo() {
  const [name, setName] = useState("");
  const [focusCount, setFocusCount] = useState(0);
  const inputRef = useRef(null);

  function handleFocus() {
    // These reads happen in response to a click, not while rendering.
    inputRef.current?.focus();
    inputRef.current?.select();
    setFocusCount((current) => current + 1);
  }

  return (
    <Demo label="useRef (DOM access)">
      <div className="field">
        <label htmlFor="ref-name">Type your name</label>
        <input
          id="ref-name"
          ref={inputRef}
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tebatso"
        />
      </div>
      <div className="row">
        <button
          className="btn btn--ghost btn--sm"
          type="button"
          onClick={handleFocus}
        >
          Focus + select the input
        </button>
        <span className="badge">Focused via ref {focusCount} time(s)</span>
      </div>
      <p className="text-small text-muted" style={{ margin: "10px 0 0" }}>
        The ref holds the real DOM node. Touching it never causes a re-render by
        itself; the badge updates only because it reads normal state.
      </p>
    </Demo>
  );
}

// ---------------------------------------------------------------------------
// Custom hook in action.
// ---------------------------------------------------------------------------
function ToggleDemo() {
  const [isOpen, toggle] = useToggle(false);

  return (
    <Demo label="Custom hook: useToggle">
      <button className="btn btn--ghost btn--sm" type="button" onClick={toggle}>
        {isOpen ? "Hide" : "Show"} helper panel
      </button>
      {isOpen && (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>Reusable logic</strong>
          <p className="text-small text-muted mb-0" style={{ marginTop: 4 }}>
            The open/closed logic lives in useToggle, so any component can reuse it
            without duplicating the useState + callback code.
          </p>
        </div>
      )}
    </Demo>
  );
}

export default function Module09() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what are hooks?">
        <p>
          Hooks are special functions that let function components tap into React
          features: state (<code>useState</code>), side effects (
          <code>useEffect</code>), refs (<code>useRef</code>), shared data (
          <code>useContext</code>) and more. They replace the lifecycle methods and
          class components of older React.
        </p>
        <p>
          All hooks start with the word <code>use</code>. That naming convention
          is what the lint rules and React itself use to recognise them.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - state and side effects without classes">
        <p>
          Hooks make stateful logic reusable. Before hooks, sharing behaviour meant
          higher-order components or render props. With hooks, you extract logic
          into a custom hook and call it from anywhere. The UI stays declarative:
          you describe what to render, and effects handle the outside world (timers,
          subscriptions, network requests).
        </p>
      </LessonSection>

      <LessonSection step={3} title="The rules of hooks">
        <Callout variant="danger" title="These are not suggestions">
          <ol style={{ margin: 0 }}>
            <li>
              <strong>Only call hooks at the top level.</strong> Not inside loops,
              conditions or nested functions.
            </li>
            <li>
              <strong>Only call hooks from React functions.</strong> That means
              function components or other custom hooks.
            </li>
            <li>
              <strong>Order matters.</strong> React relies on hooks being called in
              the same order on every render.
            </li>
          </ol>
        </Callout>
        <CodeBlock
          label="Correct vs incorrect"
          code={`
            // Correct: hooks at the top level
            function Counter({ enabled }) {
              const [count, setCount] = useState(0);
              useEffect(() => {
                document.title = "Count: " + count;
              }, [count]);
              return <p>{enabled ? count : "off"}</p>;
            }

            // Incorrect: conditional hook
            function Broken({ enabled }) {
              if (enabled) {
                const [count] = useState(0); // NEVER do this
              }
              return null;
            }
          `}
        />
      </LessonSection>

      <LessonSection step={4} title="useEffect - side effects, dependencies and cleanup">
        <p>
          <code>useEffect</code> runs code <em>after</em> React has rendered. Use it
          to synchronise with the outside world: timers, subscriptions, the document
          title, or fetching data. It is <strong>not</strong> for computing values
          during render.
        </p>
        <CodeBlock
          label="The dependency array controls when it runs"
          code={`
            // After every render (rarely what you want)
            useEffect(() => {
              console.log("rendered");
            });

            // Once, after the first render (mount)
            useEffect(() => {
              console.log("mounted");
            }, []);

            // When "count" changes (and after mount)
            useEffect(() => {
              document.title = "Count: " + count;
            }, [count]);

            // Cleanup: runs before the next effect and on unmount
            useEffect(() => {
              const id = setInterval(tick, 1000);
              return () => clearInterval(id);
            }, []);
          `}
        />
        <ClockDemo />
      </LessonSection>

      <LessonSection step={5} title="useRef, useMemo and useCallback">
        <p>
          <code>useRef</code> returns a mutable object with a <code>.current</code>{" "}
          property that persists across renders. Changing it does <em>not</em>{" "}
          trigger a re-render. Use it for DOM nodes, timers, or remembering a value.
        </p>
        <RefDemo />

        <p style={{ marginTop: 20 }}>
          <code>useMemo</code> caches the result of a calculation and{" "}
          <code>useCallback</code> caches a function. Use them to avoid repeating
          expensive work or to keep a function's identity stable - but do not reach
          for them by default. Most components are fast enough without them.
        </p>
        <CodeBlock
          label="Memoisation"
          code={`
            const total = useMemo(
              () => items.reduce((sum, item) => sum + item.price, 0),
              [items]
            );

            const handleRemove = useCallback(
              (id) => setItems((current) =>
                current.filter((item) => item.id !== id)
              ),
              []
            );
          `}
        />
      </LessonSection>

      <LessonSection step={6} title="Custom hooks - reusable stateful logic">
        <p>
          A custom hook is just a function that starts with <code>use</code> and
          calls other hooks. It lets you move logic out of a component and reuse it
          in many places. This project already has three:{" "}
          <code>useLocalStorage</code>, <code>useHashRoute</code> and{" "}
          <code>useTheme</code>.
        </p>
        <CodeBlock
          label="Building useToggle"
          code={`
            function useToggle(initialValue = false) {
              const [value, setValue] = useState(initialValue);

              const toggle = useCallback(() => {
                setValue((current) => !current);
              }, []);

              return [value, toggle];
            }

            // Any component can now use it
            function Panel() {
              const [isOpen, toggle] = useToggle(false);
              return (
                <button onClick={toggle}>
                  {isOpen ? "Hide" : "Show"}
                </button>
              );
            }
          `}
        />
        <ToggleDemo />
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="Hook pitfalls">
          <ul style={{ margin: 0 }}>
            <li>
              Missing dependencies, which makes an effect read stale values. Let the
              lint rule tell you what is missing.
            </li>
            <li>
              Using an object, array or inline function as a dependency, which is
              new on every render and makes the effect run constantly.
            </li>
            <li>
              Setting state in an effect on every render with no guard, creating an
              infinite loop.
            </li>
            <li>
              Using an effect to compute derived state. Compute it during render
              instead.
            </li>
            <li>
              Expecting a ref change to update the UI. Refs do not trigger
              re-renders - use state for anything shown on screen.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "Why can't you call useState inside an if statement?",
              answer:
                "Hooks must run in the same order on every render. A conditional hook changes the order and corrupts React's internal state tracking.",
            },
            {
              question: "What does the empty dependency array [] mean?",
              answer:
                "The effect runs once after the first render (mount only), and its cleanup runs on unmount.",
            },
            {
              question: "When does a cleanup function run?",
              answer:
                "Before the effect runs again (when dependencies change) and when the component unmounts. It is used to cancel timers, subscriptions and requests.",
            },
            {
              question: "What is the difference between useRef and useState?",
              answer:
                "Both persist across renders, but changing a ref does not trigger a re-render. State does. Use refs for things the UI does not need to react to.",
            },
            {
              question: "What is a custom hook?",
              answer:
                "A function starting with 'use' that calls other hooks to encapsulate reusable stateful logic.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
