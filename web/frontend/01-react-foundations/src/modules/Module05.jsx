// ============================================================================
// Module 5 - Events and user interaction
// ----------------------------------------------------------------------------
// React wraps the browser's event system in a consistent, cross-browser API.
// Here you learn to attach handlers, pass arguments, read the event object and
// stop a form from doing a full page reload.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

const COLOURS = [
  { label: "Indigo", value: "var(--primary)" },
  { label: "Cyan", value: "var(--accent)" },
  { label: "Green", value: "var(--success)" },
];

function EventsDemo() {
  const [colour, setColour] = useState(COLOURS[0].value);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [log, setLog] = useState([]);

  function addLog(entry) {
    // Keep the five most recent entries, newest first.
    setLog((previous) => [entry, ...previous].slice(0, 5));
  }

  function pickColour(nextColour, eventType) {
    setColour(nextColour);
    addLog(eventType + " -> colour " + nextColour);
  }

  function handleSubmit(event) {
    // Without preventDefault the browser would reload the page.
    event.preventDefault();

    if (email.trim() === "") {
      setMessage("Please type an email first.");
      return;
    }

    setMessage("Subscribed " + email.trim());
    addLog("submit handled without reloading");
    setEmail("");
  }

  return (
    <Demo label="Events playground">
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="text-small text-muted">Pick a colour:</span>
        {COLOURS.map((item) => (
          <button
            key={item.label}
            type="button"
            className="chip"
            onClick={(event) => pickColour(item.value, event.type)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        style={{
          height: 48,
          borderRadius: 10,
          background: colour,
          marginBottom: 16,
          transition: "background-color 0.2s ease",
        }}
        aria-label="Selected colour preview"
      />

      <form onSubmit={handleSubmit}>
        <div className="row">
          <input
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
          />
          <button className="btn" type="submit">
            Subscribe
          </button>
        </div>
        {message && (
          <p className="text-small" style={{ margin: "10px 0 0" }}>
            {message}
          </p>
        )}
      </form>

      <div className="card" style={{ marginTop: 16 }}>
        <strong className="text-small">Event log</strong>
        {log.length === 0 ? (
          <p className="text-small text-muted" style={{ margin: "6px 0 0" }}>
            Interact with the demo to see handlers fire.
          </p>
        ) : (
          <ul className="text-small" style={{ margin: "8px 0 0" }}>
            {log.map((entry, index) => (
              <li key={index}>{entry}</li>
            ))}
          </ul>
        )}
      </div>
    </Demo>
  );
}

export default function Module05() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what is an event?">
        <p>
          An event is something that happens in the browser: a click, a key press,
          a form submit, the mouse entering an element. React lets you attach
          handlers to elements using props that start with <code>on</code>, such
          as <code>onClick</code> and <code>onChange</code>.
        </p>
        <p>
          React does not use the raw browser event directly. It gives you a{" "}
          <strong>SyntheticEvent</strong>: a wrapper with the same useful
          properties (<code>type</code>, <code>target</code>,{" "}
          <code>preventDefault()</code>) that behaves consistently across
          browsers.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - making the UI interactive">
        <p>
          State on its own is invisible. Events are how the user changes state:
          typing updates a field, clicking a button increments a counter,
          submitting a form sends data. Almost every interactive feature is
          "user does something, state changes, UI re-renders".
        </p>
      </LessonSection>

      <LessonSection step={3} title="Syntax - attaching handlers">
        <CodeBlock
          label="The events you will use most"
          code={`
            function Example() {
              function handleClick() {
                console.log("clicked");
              }

              function handleChange(event) {
                console.log("new value:", event.target.value);
              }

              function handleSubmit(event) {
                event.preventDefault(); // stop the page reload
              }

              return (
                <form onSubmit={handleSubmit}>
                  <button type="button" onClick={handleClick}>Click</button>
                  <input onChange={handleChange} />
                  <button type="submit">Submit</button>
                </form>
              );
            }
          `}
        />

        <p>Important details:</p>
        <ul>
          <li>
            Event props are camelCase: <code>onClick</code>, not{" "}
            <code>onclick</code>.
          </li>
          <li>
            Pass a <strong>function reference</strong> (
            <code>{"onClick={handleClick}"}</code>), not the result of calling it
            (<code>{"onClick={handleClick()}"}</code>).
          </li>
          <li>
            Event handlers receive the event object as their first argument:{" "}
            <code>function handleChange(event) {"{"} ... {"}"}</code>.
          </li>
        </ul>
      </LessonSection>

      <LessonSection step={4} title="Explanation - passing arguments and the event object">
        <p>
          If a handler needs an argument, wrap it in an arrow function. This
          creates a new function that calls your handler with the value you want.
        </p>
        <CodeBlock
          label="Passing arguments without calling immediately"
          code={`
            // Problem: this calls remove(id) during render
            <button onClick={remove(id)}>Delete</button>

            // Solution: pass a function that calls it later
            <button onClick={() => remove(id)}>Delete</button>

            // If you also need the event object, accept it explicitly
            <button onClick={(event) => pick("green", event.type)}>
              Green
            </button>
          `}
        />

        <p>
          <code>event.target</code> is the element that triggered the event,
          which is why <code>event.target.value</code> reads an input's text. On a
          form, <code>event.preventDefault()</code> stops the default browser
          navigation so React stays in control.
        </p>

        <Callout variant="info" title="Event bubbling">
          <p style={{ marginBottom: 8 }}>
            Events bubble up from the target to its ancestors. A click on a button
            inside a div also fires the div's <code>onClick</code>. To stop that,
            call <code>event.stopPropagation()</code>.
          </p>
          <CodeBlock
            label="Stopping propagation"
            code={`
              <div onClick={() => console.log("outer")}>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    console.log("inner only");
                  }}
                >
                  Click
                </button>
              </div>
            `}
          />
        </Callout>
      </LessonSection>

      <LessonSection step={5} title="Example - a live events playground">
        <EventsDemo />
        <p className="text-small text-muted">
          The colour buttons pass an argument using an arrow function, the submit
          handler calls <code>preventDefault()</code>, and every action is written
          to the event log.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <ol>
          <li>
            Add an input whose <code>onKeyDown</code> logs the pressed key.
          </li>
          <li>
            Add a nested div/button where clicking the button does not trigger the
            outer handler, using <code>stopPropagation</code>.
          </li>
          <li>
            Build a "quantity" control with minus and plus buttons that update a
            single number, and disable minus at zero.
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="The classic event bugs">
          <ul style={{ margin: 0 }}>
            <li>
              <code>{"onClick={handleClick()}"}</code> calls the function
              immediately during render. Use{" "}
              <code>{"onClick={handleClick}"}</code> or{" "}
              <code>{"onClick={() => handleClick(id)}"}</code>.
            </li>
            <li>
              Forgetting <code>event.preventDefault()</code> in a submit handler -
              the page reloads and all state is lost.
            </li>
            <li>
              Returning <code>false</code> to "cancel" an event. That does nothing
              in React; use <code>preventDefault()</code>.
            </li>
            <li>
              Reading <code>event.target.value</code> on a non-input element.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "Why write onClick={() => remove(id)}?",
              answer:
                "The arrow creates a function that is called on click with the right argument. Writing remove(id) would call it immediately during render.",
            },
            {
              question: "What does event.preventDefault() do in a form?",
              answer:
                "It stops the browser's default submit behaviour (a full page navigation), letting your React handler manage the submission.",
            },
            {
              question: "What is event.target?",
              answer:
                "The element that triggered the event. For inputs, event.target.value is the current text.",
            },
            {
              question: "What is event bubbling?",
              answer:
                "An event triggered on a child also fires handlers on its ancestors. event.stopPropagation() prevents that upward bubbling.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
