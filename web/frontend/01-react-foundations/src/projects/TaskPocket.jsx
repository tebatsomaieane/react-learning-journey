// ============================================================================
// TaskPocket - Project 1 (Beginner)
// ----------------------------------------------------------------------------
// A calm, focused to-do app. It brings together almost every foundation module:
//
//   Module 2  arrays: map / filter / spread / immutability
//   Module 4  props: passing handlers down to rows
//   Module 5  events: submit, click, keyboard
//   Module 6  state: useState + localStorage persistence
//   Module 7  lists + conditional rendering + stable keys
//   Module 8  a controlled form input
//
// Data model:
//   task = { id: string, title: string, done: boolean }
//
// All derived values (counts, filtered lists) are computed during render from
// the single `tasks` array. Only `tasks` is state, so they can never drift.
// ============================================================================

import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import Callout from "../components/ui/Callout";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";
import ProgressBar from "../components/ui/ProgressBar";

// Seed data gives a new visitor something to look at. Because useLocalStorage
// only uses the initial value when nothing is stored, deleting all tasks keeps
// the list empty rather than re-seeding it.
const SEED_TASKS = [
  { id: "seed-1", title: "Read Module 6 on state", done: true },
  { id: "seed-2", title: "Build the to-do app myself", done: false },
  { id: "seed-3", title: "Add a due-date field as extra practice", done: false },
];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

export default function TaskPocket() {
  // Persistent state: anything stored here survives a page refresh.
  const [tasks, setTasks] = useLocalStorage("taskpocket-tasks", SEED_TASKS);

  // Episode state: the form draft, the active filter and the inline edit.
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // ---- Derived data (never stored) ----------------------------------------
  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });
  const doneCount = tasks.filter((task) => task.done).length;
  const activeCount = tasks.length - doneCount;
  const progress = tasks.length ? (doneCount / tasks.length) * 100 : 0;

  // ---- Actions ------------------------------------------------------------
  function addTask(event) {
    event.preventDefault();
    const title = draft.trim();
    if (title === "") return;

    // Functional update + spread = a brand-new array, no mutation.
    setTasks((current) => [...current, { id: createId(), title, done: false }]);
    setDraft("");
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditingTitle(task.title);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle("");
  }

  function saveEditing(id) {
    const title = editingTitle.trim();

    // Empty titles are not allowed. Treat "save empty" as a cancel.
    if (title === "") {
      cancelEditing();
      return;
    }

    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, title } : task))
    );
    cancelEditing();
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.done));
  }

  const emptyMessage =
    filter === "active"
      ? "No active tasks. Everything is done."
      : filter === "done"
        ? "Nothing completed yet."
        : "Your pocket is empty. Add your first task above.";

  return (
    <div className="taskpocket">
      <PageHeader
        eyebrow="Project 1 · Beginner"
        title="TaskPocket"
        intro="A small, persistent to-do app. Add, edit, complete, filter and delete tasks. Every change is saved to your browser with localStorage."
        meta={
          <span className="badge badge--accent">
            {activeCount} active · {doneCount} done · {tasks.length} total
          </span>
        }
        actions={
          <a className="btn btn--ghost btn--sm" href="#/projects">
            Back to projects
          </a>
        }
      />

      <div className="card">
        {/* Controlled form: the input value is state, onSubmit adds the task. */}
        <form className="taskpocket__composer" onSubmit={addTask}>
          <input
            className="input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="What needs doing?"
            aria-label="New task title"
          />
          <button className="btn" type="submit">
            <Icon name="plus" size={16} />
            Add task
          </button>
        </form>

        <div className="taskpocket__meta">
          <div className="taskpocket__filters" role="group" aria-label="Filter tasks">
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
          <span className="taskpocket__summary">
            {activeCount} active · {doneCount} done
          </span>
        </div>

        <ProgressBar value={progress} label="Completed" />

        <div style={{ marginTop: 16 }}>
          {visibleTasks.length === 0 ? (
            <div className="empty-state">
              <strong>Nothing to show</strong>
              {emptyMessage}
            </div>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task) => {
                const isEditing = editingId === task.id;

                return (
                  <li
                    className={"task" + (task.done ? " is-done" : "")}
                    key={task.id}
                  >
                    <button
                      type="button"
                      className={
                        "task__checkbox" + (task.done ? " is-checked" : "")
                      }
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.done ? "Mark as not done" : "Mark as done"
                      }
                      aria-pressed={task.done}
                    >
                      {task.done && <Icon name="check" size={13} />}
                    </button>

                    {isEditing ? (
                      <form
                        className="task__body"
                        onSubmit={(event) => {
                          event.preventDefault();
                          saveEditing(task.id);
                        }}
                      >
                        <input
                          className="input task__edit-input"
                          value={editingTitle}
                          onChange={(event) =>
                            setEditingTitle(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Escape") cancelEditing();
                          }}
                          autoFocus
                          aria-label="Edit task title"
                        />
                        <div className="row" style={{ marginTop: 8 }}>
                          <button className="btn btn--sm" type="submit">
                            Save
                          </button>
                          <button
                            className="btn btn--ghost btn--sm"
                            type="button"
                            onClick={cancelEditing}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="task__body">
                        <p className="task__title">{task.title}</p>
                        <div className="task__meta">
                          <span>{task.done ? "Done" : "Active"}</span>
                        </div>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="task__actions">
                        <button
                          type="button"
                          className="task__icon-btn"
                          onClick={() => startEditing(task)}
                          aria-label={"Edit " + task.title}
                          title="Edit task"
                        >
                          <Icon name="edit" size={14} />
                        </button>
                        <button
                          type="button"
                          className="task__icon-btn task__icon-btn--danger"
                          onClick={() => deleteTask(task.id)}
                          aria-label={"Delete " + task.title}
                          title="Delete task"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {doneCount > 0 && (
          <div className="row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={clearCompleted}
            >
              Clear completed ({doneCount})
            </button>
          </div>
        )}
      </div>

      <Callout variant="info" title="What to try next">
        <ul style={{ margin: 0 }}>
          <li>Add a due date and sort tasks by it.</li>
          <li>Add a priority (low / medium / high) and colour the row.</li>
          <li>
            Extract the task row into its own <code>TaskRow</code> component and
            pass the handlers as props.
          </li>
          <li>Read <code>docs/04-project-taskpocket.md</code> for the full walkthrough.</li>
        </ul>
      </Callout>
    </div>
  );
}
