// ============================================================================
// Module 6 - State management
// ----------------------------------------------------------------------------
// State is data a component owns and that changes over time. When state
// changes, React re-renders the component. This module covers useState, immutable
// updates for numbers, arrays and objects, functional updates and derived state.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

// ---------------------------------------------------------------------------
// 1. Number state + functional updates
// ---------------------------------------------------------------------------
function CounterDemo() {
  const [count, setCount] = useState(0);

  function addThree() {
    // Three functional updates. Each callback receives the latest value, so
    // this reliably adds 3 even though state updates are batched.
    setCount((current) => current + 1);
    setCount((current) => current + 1);
    setCount((current) => current + 1);
  }

  return (
    <Demo label="Number state + functional updates">
      <div className="row">
        <button
          className="btn btn--ghost"
          type="button"
          onClick={() => setCount((current) => current - 1)}
        >
          -1
        </button>
        <span
          className="badge badge--primary"
          style={{ fontSize: "1.1rem", padding: "8px 18px" }}
        >
          {count}
        </span>
        <button
          className="btn"
          type="button"
          onClick={() => setCount((current) => current + 1)}
        >
          +1
        </button>
        <button className="btn btn--subtle" type="button" onClick={addThree}>
          Add 3 safely
        </button>
        <button className="btn btn--ghost" type="button" onClick={() => setCount(0)}>
          Reset
        </button>
      </div>
      <p className="text-small text-muted" style={{ margin: "10px 0 0" }}>
        "Add 3 safely" calls the updater three times; each call sees the value
        produced by the previous one.
      </p>
    </Demo>
  );
}

// ---------------------------------------------------------------------------
// 2. Array state (add / remove without mutation)
// ---------------------------------------------------------------------------
function TagsDemo() {
  const [draft, setDraft] = useState("");
  const [tags, setTags] = useState(["React", "JavaScript"]);

  function addTag(event) {
    event.preventDefault();
    const value = draft.trim();

    if (value === "" || tags.includes(value)) return;

    // Build a new array; never push into the old one.
    setTags((current) => [...current, value]);
    setDraft("");
  }

  function removeTag(target) {
    // filter returns a new array with the matching item removed.
    setTags((current) => current.filter((tag) => tag !== target));
  }

  return (
    <Demo label="Array state + immutability">
      <form className="row" onSubmit={addTag} style={{ marginBottom: 12 }}>
        <input
          className="input"
          style={{ maxWidth: 220 }}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="New skill"
          aria-label="New skill"
        />
        <button className="btn" type="submit">
          Add tag
        </button>
      </form>

      <div className="row">
        {tags.map((tag) => (
          <span className="chip" key={tag}>
            {tag}
            <button
              type="button"
              className="task__icon-btn task__icon-btn--danger"
              style={{ width: 22, height: 22 }}
              onClick={() => removeTag(tag)}
              aria-label={"Remove " + tag}
            >
              x
            </button>
          </span>
        ))}
      </div>
      {tags.length === 0 && (
        <p className="text-small text-muted" style={{ margin: 0 }}>
          No tags yet. Add one above.
        </p>
      )}
    </Demo>
  );
}

// ---------------------------------------------------------------------------
// 3. Object state (spread updates)
// ---------------------------------------------------------------------------
function ProfileDemo() {
  const [profile, setProfile] = useState({ name: "Tebatso", online: false });

  function toggleOnline() {
    // Spread the old object, override one field.
    setProfile((current) => ({ ...current, online: !current.online }));
  }

  function rename(event) {
    const nextName = event.target.value;
    setProfile((current) => ({ ...current, name: nextName }));
  }

  return (
    <Demo label="Object state + spread updates">
      <div className="field">
        <label htmlFor="profile-name">Name</label>
        <input
          id="profile-name"
          className="input"
          value={profile.name}
          onChange={rename}
        />
      </div>
      <div className="row">
        <span className="badge badge--primary">{profile.name || "Anonymous"}</span>
        <span className={"badge " + (profile.online ? "badge--success" : "badge--warning")}>
          {profile.online ? "Online" : "Offline"}
        </span>
        <button className="btn btn--ghost btn--sm" type="button" onClick={toggleOnline}>
          Toggle status
        </button>
      </div>
    </Demo>
  );
}

export default function Module06() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what is state?">
        <p>
          State is data a component owns and that can change while the app is
          running. Unlike a normal variable, changing state tells React to{" "}
          <strong>re-render</strong> the component so the UI reflects the new
          value.
        </p>
        <CodeBlock
          label="Declaring state with useState"
          code={`
            import { useState } from "react";

            function Counter() {
              // [currentValue, setter] = useState(initialValue)
              const [count, setCount] = useState(0);

              return (
                <button onClick={() => setCount(count + 1)}>
                  {count}
                </button>
              );
            }
          `}
        />
        <p>
          <code>useState</code> returns a pair: the current value and a setter.
          Calling the setter with a new value schedules a re-render with that
          value.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - props vs state">
        <div className="grid grid--2">
          <div className="card">
            <h4 className="mt-0">Props</h4>
            <ul className="text-small" style={{ margin: 0 }}>
              <li>Passed in from a parent</li>
              <li>Read-only inside the component</li>
              <li>Change when the parent re-renders</li>
              <li>Used to make components reusable</li>
            </ul>
          </div>
          <div className="card">
            <h4 className="mt-0">State</h4>
            <ul className="text-small" style={{ margin: 0 }}>
              <li>Owned by the component</li>
              <li>Updated with its setter</li>
              <li>Changing it triggers a re-render</li>
              <li>Used for data that changes over time</li>
            </ul>
          </div>
        </div>
        <p style={{ marginTop: 16 }}>
          When several components need the same data, move the state up to their
          closest common parent. That is called <strong>lifting state up</strong>.
          The parent passes the value down as props and passes setters or callbacks
          down so children can request changes.
        </p>
      </LessonSection>

      <LessonSection step={3} title="Syntax - updating numbers, arrays and objects">
        <CodeBlock
          label="Always produce a new value"
          code={`
            // Numbers / strings / booleans
            setCount(count + 1);
            setName("Thabo");
            setOpen(true);

            // Arrays: add, remove, replace
            setItems([...items, newItem]);
            setItems(items.filter((item) => item.id !== id));
            setItems(items.map((item) =>
              item.id === id ? { ...item, done: true } : item
            ));

            // Objects: copy then override
            setUser({ ...user, name: "Tebatso" });

            // Functional updates: use when the next value depends on the previous
            setCount((current) => current + 1);
          `}
        />
        <Callout variant="danger" title="Never mutate state">
          <p style={{ margin: 0 }}>
            <code>items.push(x)</code>, <code>items[0].done = true</code> and{" "}
            <code>user.name = "Tebatso"</code> all mutate the existing value. React
            compares the <em>reference</em> to decide whether to re-render, so
            mutation can leave the screen stale. Always create a new array/object.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={4} title="Explanation - re-renders, batching and derived state">
        <p>
          When you call a setter, React schedules an update. It does not change
          the value in the current render - <code>count</code> keeps its value
          until the next render. If you call a setter multiple times in one event,
          React batches them and re-renders once.
        </p>
        <CodeBlock
          label="Why functional updates matter"
          code={`
            // If count is 0, this ends at 1, not 3:
            setCount(count + 1);
            setCount(count + 1);
            setCount(count + 1);
            // All three read the same old count (0).

            // With functional updates each call receives the latest value:
            setCount((current) => current + 1);
            setCount((current) => current + 1);
            setCount((current) => current + 1);
            // Ends at 3.
          `}
        />

        <p>
          <strong>Derived state</strong> is data you can compute from existing
          state. Do not store it separately - compute it during render. If you
          store both <code>items</code> and <code>completedCount</code>, they can
          drift apart. Instead write{" "}
          <code>const completed = items.filter((i) =&gt; i.done).length</code>.
        </p>
      </LessonSection>

      <LessonSection step={5} title="Example - three live state demos">
        <div className="stack">
          <CounterDemo />
          <TagsDemo />
          <ProfileDemo />
        </div>
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <ol>
          <li>
            Build a "temperature" widget that stores Celsius and displays
            Fahrenheit as derived state (do not store Fahrenheit separately).
          </li>
          <li>
            Add a task object with <code>done</code>, and toggle it by mapping the
            array and spreading the matching item.
          </li>
          <li>
            Move a piece of state from a child into a parent, then pass it back
            down as a prop. Observe how the child becomes controlled.
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="State traps">
          <ul style={{ margin: 0 }}>
            <li>
              Mutating arrays/objects instead of creating new ones (push, splice,
              direct property assignment).
            </li>
            <li>
              Using <code>setCount(count + 1)</code> several times in one handler
              and expecting it to add more than once. Use the functional form.
            </li>
            <li>
              Storing derived data (totals, counts, filtered lists) in state, so
              it can go stale. Compute it.
            </li>
            <li>
              Calling a hook conditionally. Hooks must run in the same order every
              render (more in Module 9).
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "What does useState return?",
              answer:
                "An array of two items: the current state value and a setter function. It is usually destructured: const [value, setValue] = useState(initial).",
            },
            {
              question: "Why is items.push(x) wrong for React state?",
              answer:
                "It mutates the existing array and keeps the same reference, so React may not detect the change. Use setItems([...items, x]) to create a new array.",
            },
            {
              question: "When should you use the functional updater form?",
              answer:
                "When the next state depends on the previous state, especially when calling the setter multiple times or inside effects/timeouts.",
            },
            {
              question: "What is lifting state up?",
              answer:
                "Moving shared state to the closest common parent so multiple children can read it via props and update it via callbacks.",
            },
            {
              question: "What is derived state?",
              answer:
                "A value computed from existing state during render, like a completed count or a filtered list, instead of being stored separately.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
