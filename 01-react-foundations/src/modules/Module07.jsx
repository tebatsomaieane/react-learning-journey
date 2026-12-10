// ============================================================================
// Module 7 - Conditional rendering and lists
// ----------------------------------------------------------------------------
// Real UIs show different things in different situations, and most data is a
// list. This module covers if/ternary/&& rendering, rendering arrays with map,
// and why stable keys matter.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

const INITIAL_ITEMS = [
  { id: "a", title: "Read the React docs", done: true },
  { id: "b", title: "Build a to-do app", done: false },
  { id: "c", title: "Explain keys to a friend", done: false },
];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

function ListDemo() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");

  // Derived data: computed fresh every render from items + filter.
  const filtered = items.filter((item) => {
    if (filter === "done") return item.done;
    if (filter === "active") return !item.done;
    return true;
  });
  const remaining = items.filter((item) => !item.done).length;

  function addItem(event) {
    event.preventDefault();
    const title = draft.trim();
    if (title === "") return;

    setItems((current) => [...current, { id: createId(), title, done: false }]);
    setDraft("");
  }

  function toggleItem(id) {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <Demo label="Conditional rendering + lists">
      <form className="row" onSubmit={addItem} style={{ marginBottom: 12 }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="New item"
          aria-label="New item"
        />
        <button className="btn" type="submit">
          Add
        </button>
      </form>

      <div className="taskpocket__meta">
        <div className="row">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={"chip" + (filter === option.value ? " is-active" : "")}
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span className="taskpocket__summary">{remaining} left</span>
      </div>

      {/* Empty state: an explicit, friendly message instead of a blank area. */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <strong>Nothing here</strong>
          No items match this filter.
        </div>
      ) : (
        <ul className="task-list">
          {filtered.map((item) => (
            <li className={"task" + (item.done ? " is-done" : "")} key={item.id}>
              <button
                type="button"
                className={"task__checkbox" + (item.done ? " is-checked" : "")}
                onClick={() => toggleItem(item.id)}
                aria-label={item.done ? "Mark as not done" : "Mark as done"}
                aria-pressed={item.done}
              >
                {item.done ? "v" : ""}
              </button>
              <div className="task__body">
                <p className="task__title">{item.title}</p>
                <div className="task__meta">
                  <span>{item.done ? "Done" : "Active"}</span>
                </div>
              </div>
              <div className="task__actions">
                <button
                  type="button"
                  className="task__icon-btn task__icon-btn--danger"
                  onClick={() => removeItem(item.id)}
                  aria-label={"Delete " + item.title}
                >
                  x
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Demo>
  );
}

export default function Module07() {
  return (
    <div>
      <LessonSection step={1} title="Definition - conditional rendering">
        <p>
          Conditional rendering means showing different UI depending on the
          current state. Loading spinners, error messages, empty states and
          "logged in vs logged out" views are all conditional rendering. In React
          you do not hide and show DOM with imperative code - you return different
          JSX based on values.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - UI that reacts to reality">
        <p>
          Data is rarely always present. A request is loading, or failed, or
          returned nothing. Lists can be empty or filtered to zero. Conditional
          rendering lets the interface communicate those states honestly instead
          of showing broken or blank screens.
        </p>
      </LessonSection>

      <LessonSection step={3} title="Syntax - three ways to render conditionally">
        <CodeBlock
          label="if early return, ternary, logical AND"
          code={`
            function Results({ loading, error, items }) {
              // 1. Early return for a whole different screen
              if (loading) return <p>Loading...</p>;

              return (
                <div>
                  {/* 2. Ternary: choose between two elements */}
                  {error ? <p role="alert">Something failed</p> : null}

                  {/* 3. Logical AND: render only when true */}
                  {items.length > 0 && <List items={items} />}

                  {/* Ternary is better when both branches render something */}
                  {items.length === 0
                    ? <p>No results</p>
                    : <p>{items.length} results</p>}
                </div>
              );
            }
          `}
        />
        <p>
          Returning <code>null</code> renders nothing at all. You can also store
          JSX in a variable before the return when the condition gets complex.
        </p>
      </LessonSection>

      <LessonSection step={4} title="Syntax - rendering lists with map and keys">
        <CodeBlock
          label="map turns data into elements"
          code={`
            const tasks = [
              { id: "a", title: "Learn JSX" },
              { id: "b", title: "Learn props" },
            ];

            function TaskList() {
              return (
                <ul>
                  {tasks.map((task) => (
                    <li key={task.id}>{task.title}</li>
                  ))}
                </ul>
              );
            }
          `}
        />
        <p>
          <code>map</code> returns a new array of React elements. Each element in
          a list needs a <code>key</code> so React can tell which items were
          added, removed or reordered.
        </p>

        <Callout variant="info" title="What keys are for">
          <p style={{ margin: 0 }}>
            Keys are React's identity system. They let reconciliation match the
            old list to the new list and reuse DOM nodes correctly. Keys must be
            stable and unique among siblings - usually a database id, not an
            array index.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={5} title="Explanation - why array indexes are risky as keys">
        <p>
          An index describes <em>position</em>, not <em>identity</em>. If you
          remove the first item, every remaining item's index shifts. React then
          matches the old item two to the new item one, and can carry over the
          wrong DOM state (text in an input, an animation, a checkbox). Use a
          stable id whenever the list can change order or length.
        </p>
        <CodeBlock
          label="Good key vs risky key"
          code={`
            // Risky for dynamic lists: index changes when items move
            {items.map((item, index) => (
              <Row key={index} item={item} />
            ))}

            // Good: stable and unique for each item
            {items.map((item) => (
              <Row key={item.id} item={item} />
            ))}
          `}
        />
        <p>
          Indexes are acceptable only for static lists that never reorder or
          change. When in doubt, use an id.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Example - a live list">
        <ListDemo />
        <p className="text-small text-muted">
          Filtering, empty states, adding, toggling and deleting are all derived
          from one array of items plus one filter value. Project 1 (TaskPocket)
          takes this exact idea much further.
        </p>
      </LessonSection>

      <LessonSection step={7} title="Practice">
        <ol>
          <li>
            Add a "Clear done" button that removes every completed item using{" "}
            <code>filter</code>.
          </li>
          <li>
            Show a different empty message per filter ("No active items" vs "No
            completed items") using a ternary.
          </li>
          <li>
            Sort the list so unfinished items come first, without mutating the
            original array (use <code>[...items].sort(...)</code>).
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={8} title="Common mistakes">
        <Callout variant="warning" title="Rendering traps">
          <ul style={{ margin: 0 }}>
            <li>
              Missing <code>key</code> on mapped elements, or using an index for a
              list that changes.
            </li>
            <li>
              Using <code>{'items.length && ...'}</code> - when the length is 0 it
              renders the number 0. Use <code>{'items.length > 0 && ...'}</code>.
            </li>
            <li>
              Calling hooks inside an <code>if</code> block. Conditionals belong
              in the returned JSX, not around hooks.
            </li>
            <li>
              Mutating the list inside <code>map</code>. Map should return new
              elements without changing the original data.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={9} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "Why does items.length && <List /> render a stray 0?",
              answer:
                "When length is 0, the && expression evaluates to 0, and React renders 0. Compare explicitly: items.length > 0 && <List />.",
            },
            {
              question: "What should you use as a key?",
              answer:
                "A stable, unique identifier for each item, such as a database id or a generated uuid. Avoid the array index for dynamic lists.",
            },
            {
              question: "What does map return?",
              answer:
                "A new array containing the return value of the callback for each item. In React, that is usually an array of elements.",
            },
            {
              question: "How do you render nothing in one branch?",
              answer:
                "Return null from the component, or use null in the JSX: condition ? <Thing /> : null.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
