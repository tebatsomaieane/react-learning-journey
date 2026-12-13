// ============================================================================
// Module 4 - Props and data flow
// ----------------------------------------------------------------------------
// Props are how data travels down the component tree. This module shows how to
// pass values, destructure them, provide defaults, pass children and pass
// functions so a child can ask its parent to change something.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

// ---------------------------------------------------------------------------
// Child components used by the live demo. Read the signatures: each one
// receives a single object (commonly called "props") and destructures it.
// ---------------------------------------------------------------------------

function Greeting({ name = "friend" }) {
  // `name` may be undefined, in which case the default value is used.
  return <h3 style={{ margin: 0 }}>Hello, {name}!</h3>;
}

function Panel({ title, children }) {
  // `children` is a special prop: whatever is placed between the tags.
  return (
    <div className="card" style={{ marginTop: 12 }}>
      <strong style={{ display: "block", marginBottom: 8 }}>{title}</strong>
      {children}
    </div>
  );
}

function ClearButton({ onClear }) {
  // A function passed as a prop lets the child request a change from the parent.
  return (
    <button className="btn btn--ghost btn--sm" type="button" onClick={onClear}>
      Clear name
    </button>
  );
}

function PropsDemo() {
  const [name, setName] = useState("Tebatso");

  return (
    <Demo label="Parent -> child data flow">
      <div className="field">
        <label htmlFor="props-name">State lives in the parent</label>
        <input
          id="props-name"
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <Panel title="A child receives props">
        <Greeting name={name} />
        <p className="text-small text-muted" style={{ margin: "6px 0 12px" }}>
          The child cannot edit the parent's state. It only displays what it is
          given, which keeps data flow easy to follow.
        </p>
        <ClearButton onClear={() => setName("")} />
      </Panel>

      <Panel title="The children prop">
        <p className="text-small text-muted" style={{ margin: 0 }}>
          Everything between the Panel tags is passed as <code>children</code>{" "}
          and rendered wherever the Panel decides.
        </p>
      </Panel>
    </Demo>
  );
}

export default function Module04() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what are props?">
        <p>
          Props ("properties") are the inputs to a component. They are passed from
          a parent to a child as attributes in JSX, and inside the child they
          arrive as a single object. Props are <strong>read-only</strong>: a
          component must never change the props it receives.
        </p>
        <CodeBlock
          label="Passing and receiving props"
          code={`
            // Parent: pass values as attributes
            <UserCard name="Tebatso" role="Engineer" />

            // Child: receive them as one object
            function UserCard(props) {
              return <h3>{props.name} - {props.role}</h3>;
            }
          `}
        />
      </LessonSection>

      <LessonSection step={2} title="Purpose - reuse and predictable data flow">
        <p>
          Props are what make a component <strong>reusable</strong>. The same
          <code>UserCard</code> renders any user because the data is passed in
          rather than hard-coded. Props also enforce <strong>one-way data
          flow</strong>: data moves down from parent to child. If a child needs
          to change something, it calls a function the parent passed down - the
          parent still owns the data.
        </p>
        <Callout variant="info" title="Props vs state (preview)">
          <p style={{ margin: 0 }}>
            Props come from outside the component and cannot be changed by it.
            State is data the component owns and can change. Module 6 covers state
            in depth; for now, remember: <em>props are inputs, state is memory.</em>
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={3} title="Syntax - destructuring, defaults, children and functions">
        <CodeBlock
          label="Four patterns you will use constantly"
          code={`
            // 1. Destructure in the parameter list (most common)
            function Badge({ label, tone = "info" }) {
              return <span className={"badge badge--" + tone}>{label}</span>;
            }

            // 2. The children prop wraps nested JSX
            function Panel({ title, children }) {
              return (
                <section>
                  <h3>{title}</h3>
                  {children}
                </section>
              );
            }

            // 3. Passing a function so the child can notify the parent
            function DeleteButton({ onDelete }) {
              return <button onClick={onDelete}>Delete</button>;
            }

            // 4. Using them together
            <Panel title="Danger zone">
              <DeleteButton onDelete={() => remove(id)} />
            </Panel>
          `}
        />

        <p>
          Props can be any JavaScript value: strings, numbers, booleans, arrays,
          objects, functions, even other React elements. Numeric and boolean props
          must use braces: <code>{'count={5}'}</code>,{" "}
          <code>{'disabled={true}'}</code> (or just <code>disabled</code>).
        </p>
      </LessonSection>

      <LessonSection step={4} title="Explanation - props are read-only">
        <p>
          When React calls your component, it hands you a props object. Treat it
          as a snapshot. If you write <code>props.name = "Thabo"</code>, you are
          mutating data you do not own, and React will not re-render correctly.
        </p>
        <p>
          The correct pattern is: the <strong>parent</strong> owns the data, the{" "}
          <strong>child</strong> receives it, and if the child needs a change it
          calls a callback prop. In the live demo, the input changes the parent's
          state; the <code>Greeting</code> child simply reflects it, and{" "}
          <code>ClearButton</code> asks the parent to clear it.
        </p>
      </LessonSection>

      <LessonSection step={5} title="Example - live props">
        <PropsDemo />
        <CodeBlock
          label="The shape of the demo"
          code={`
            function PropsDemo() {
              const [name, setName] = useState("Tebatso");

              return (
                <>
                  <input value={name} onChange={(e) => setName(e.target.value)} />
                  <Greeting name={name} />
                  <ClearButton onClear={() => setName("")} />
                </>
              );
            }
          `}
        />
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <ol>
          <li>
            Create a <code>ProductCard</code> that receives <code>name</code>,{" "}
            <code>price</code> and <code>inStock</code> props. Show an "In stock"
            badge only when <code>inStock</code> is true.
          </li>
          <li>
            Add a default value so a product without a <code>price</code> shows
            "Price on request".
          </li>
          <li>
            Pass an <code>onAddToCart</code> function prop and log the product
            name when the button is clicked.
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="Props pitfalls">
          <ul style={{ margin: 0 }}>
            <li>
              Trying to modify props inside the child. Pass a callback instead and
              let the parent update its state.
            </li>
            <li>
              Forgetting to destructure, then referring to a bare{" "}
              <code>name</code> that does not exist (it lives on{" "}
              <code>props.name</code>).
            </li>
            <li>
              Passing numbers or booleans as strings:{" "}
              <code>{'price="5"'}</code> is the string "5"; use{" "}
              <code>{'price={5}'}</code>.
            </li>
            <li>
              Assuming children are required. <code>children</code> is just a
              prop and may be undefined.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "Can a child component change a prop directly?",
              answer:
                "No. Props are read-only. The child can call a function prop to ask the parent to change its state.",
            },
            {
              question: "What is the children prop?",
              answer:
                "Whatever JSX you place between a component's opening and closing tags. It is passed as props.children.",
            },
            {
              question: "How do you give a prop a default value?",
              answer:
                "Destructure it with a default: function Card({ tone = 'info' }) { ... }. The default applies when the value is undefined.",
            },
            {
              question: "What does one-way data flow mean?",
              answer:
                "Data moves down from parent to child through props. Changes travel back up through callback functions, so the owner of the data stays in control.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
