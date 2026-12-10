// ============================================================================
// BudgetTracker - Project 3 (Beginner - Intermediate)
// ----------------------------------------------------------------------------
// A simple budget tracker. It reinforces:
//   - controlled form inputs and basic validation
//   - immutable array updates (add / remove)
//   - derived totals (income, expenses, balance)
//   - filtering and localStorage persistence
//
// Data model:
//   transaction = { id, description, amount, type }  // type: "income" | "expense"
//
// Only `transactions` is state. Income, expenses and balance are derived during
// render, so they can never drift from the stored records.
// ============================================================================

import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import Callout from "../components/ui/Callout";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";

const SEED_TRANSACTIONS = [
  { id: "seed-1", description: "Monthly salary", amount: 3500, type: "income" },
  { id: "seed-2", description: "Groceries", amount: 450, type: "expense" },
  { id: "seed-3", description: "Transport", amount: 120, type: "expense" },
];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expenses" },
];

function createId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

function formatMoney(value) {
  return "M " + Number(value).toFixed(2);
}

export default function BudgetTracker() {
  const [transactions, setTransactions] = useLocalStorage(
    "budget-transactions",
    SEED_TRANSACTIONS
  );

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  // ---- Derived data (never stored) ----------------------------------------
  const visibleTransactions = transactions.filter((transaction) =>
    filter === "all" ? true : transaction.type === filter
  );
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const balance = totalIncome - totalExpenses;

  // ---- Actions ------------------------------------------------------------
  function addTransaction(event) {
    event.preventDefault();
    const trimmedDescription = description.trim();
    const value = Number(amount);

    if (trimmedDescription === "") {
      setError("Enter a description for the transaction.");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid amount greater than 0.");
      return;
    }

    setTransactions((current) => [
      { id: createId(), description: trimmedDescription, amount: value, type },
      ...current,
    ]);
    setDescription("");
    setAmount("");
    setError("");
  }

  function deleteTransaction(id) {
    setTransactions((current) =>
      current.filter((transaction) => transaction.id !== id)
    );
  }

  return (
    <div className="budget">
      <PageHeader
        eyebrow="Project 3 · Beginner - Intermediate"
        title="Budget Tracker"
        intro="Track money in and money out. Totals are calculated for you and every record is saved in your browser with localStorage."
        meta={
          <span className="badge badge--accent">
            Balance: {formatMoney(balance)}
          </span>
        }
        actions={
          <a className="btn btn--ghost btn--sm" href="#/projects">
            Back to projects
          </a>
        }
      />

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid grid--3" style={{ marginBottom: 16 }}>
          <div className="card" style={{ padding: 16 }}>
            <div className="text-small text-muted">Income</div>
            <strong style={{ color: "var(--success)" }}>
              {formatMoney(totalIncome)}
            </strong>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div className="text-small text-muted">Expenses</div>
            <strong style={{ color: "var(--danger)" }}>
              {formatMoney(totalExpenses)}
            </strong>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div className="text-small text-muted">Balance</div>
            <strong
              style={{ color: balance >= 0 ? "var(--success)" : "var(--danger)" }}
            >
              {formatMoney(balance)}
            </strong>
          </div>
        </div>

        <form className="stack" onSubmit={addTransaction}>
          <div className="grid grid--3">
            <label className="field">
              <span>Description</span>
              <input
                className="input"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="e.g. Lunch"
                aria-label="Description"
              />
            </label>
            <label className="field">
              <span>Amount (M)</span>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                aria-label="Amount"
              />
            </label>
            <label className="field">
              <span>Type</span>
              <select
                className="input"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>
          </div>
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          <div>
            <button className="btn" type="submit">
              <Icon name="plus" size={16} />
              Add transaction
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="taskpocket__meta" style={{ marginBottom: 12 }}>
          <div
            className="taskpocket__filters"
            role="group"
            aria-label="Filter transactions"
          >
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
            {visibleTransactions.length} shown
          </span>
        </div>

        {visibleTransactions.length === 0 ? (
          <div className="empty-state">
            <strong>No records</strong>
            Add your first transaction above.
          </div>
        ) : (
          <ul className="task-list">
            {visibleTransactions.map((transaction) => (
              <li className="task" key={transaction.id}>
                <div className="task__body">
                  <p className="task__title">{transaction.description}</p>
                  <div className="task__meta">
                    <span
                      className={
                        "badge " +
                        (transaction.type === "income"
                          ? "badge--success"
                          : "badge--warning")
                      }
                    >
                      {transaction.type === "income" ? "Income" : "Expense"}
                    </span>
                  </div>
                </div>
                <strong
                  style={{
                    color:
                      transaction.type === "income"
                        ? "var(--success)"
                        : "var(--danger)",
                    minWidth: 96,
                    textAlign: "right",
                  }}
                >
                  {transaction.type === "income" ? "+" : "-"}
                  {formatMoney(transaction.amount)}
                </strong>
                <div className="task__actions">
                  <button
                    type="button"
                    className="task__icon-btn task__icon-btn--danger"
                    onClick={() => deleteTransaction(transaction.id)}
                    aria-label={"Delete " + transaction.description}
                    title="Delete"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Callout variant="info" title="What to try next">
        <ul style={{ margin: 0 }}>
          <li>Add a category (food, transport, school) and filter by it.</li>
          <li>Show a simple chart of where your money goes.</li>
          <li>Add a month field and keep records per month.</li>
        </ul>
      </Callout>
    </div>
  );
}
