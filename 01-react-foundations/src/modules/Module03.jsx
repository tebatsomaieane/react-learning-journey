// ============================================================================
// Module 3 - JSX and components
// ----------------------------------------------------------------------------
// JSX is the syntax that makes React feel like writing HTML inside JavaScript.
// This module covers the rules, why HTML and JSX differ, and how components are
// composed and organised.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

export default function Module03() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what is JSX?">
        <p>
          JSX (JavaScript XML) is a syntax extension that lets you write
          HTML-like markup directly in JavaScript. It is not a template language
          and it is not string concatenation - it is an expression that produces
          React elements.
        </p>
        <CodeBlock
          label="The same thing, both ways"
          code={`
            // JSX
            const element = <h1 className="title">Hello</h1>;

            // Roughly what the compiler turns it into
            const element = React.createElement(
              "h1",
              { className: "title" },
              "Hello"
            );
          `}
        />
        <p>
          Because JSX is an expression, you can assign it to a variable, return
          it from a function, pass it as an argument, or store it in an array.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - why use JSX at all?">
        <p>
          You could call <code>React.createElement</code> directly for every
          element, but it becomes unreadable fast. JSX gives you the visual
          clarity of HTML while keeping the full power of JavaScript. It also
          keeps markup and the logic that renders it in the same place, which is
          the core idea of a component.
        </p>
        <Callout variant="info" title="JSX is optional, but standard">
          <p style={{ margin: 0 }}>
            React works without JSX, and Vite/Babel compile it for you. In
            practice, essentially all React code is written with JSX because it
            is far easier to read.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={3} title="Syntax - the rules of JSX">
        <ol>
          <li>
            <strong>Return a single root.</strong> Wrap siblings in a fragment{" "}
            <code>{'<> ... </>'}</code> or a parent element.
          </li>
          <li>
            <strong>Close every tag.</strong> Void elements become self-closing:{" "}
            <code>{'<img />'}</code>, <code>{'<input />'}</code>.
          </li>
          <li>
            <strong>Use className, not class.</strong> <code>class</code> is a
            reserved word in JavaScript.
          </li>
          <li>
            <strong>Use camelCase attributes.</strong> <code>onClick</code>,{" "}
            <code>tabIndex</code>, <code>htmlFor</code>.
          </li>
          <li>
            <strong>Embed expressions with braces.</strong>{" "}
            <code>{'{name}'}</code>, <code>{'{2 + 2}'}</code>,{" "}
            <code>{'{items.map(...)}'}</code>.
          </li>
          <li>
            <strong>No statements inside JSX.</strong> Use expressions and
            ternaries, or compute values before the return.
          </li>
          <li>
            <strong>Inline styles are objects.</strong>{" "}
            <code>{'style={{ color: "red" }}'}</code>.
          </li>
        </ol>

        <CodeBlock
          label="A component that follows the rules"
          code={`
            export default function Card() {
              const title = "Hello";
              const isActive = true;

              return (
                <>
                  <h2 className={isActive ? "active" : "inactive"}>
                    {title}
                  </h2>
                  <p style={{ color: "var(--muted)" }}>
                    Inline styles are JavaScript objects.
                  </p>
                  <img src="/logo.svg" alt="Logo" />
                </>
              );
            }
          `}
        />
      </LessonSection>

      <LessonSection step={4} title="Explanation - expressions, attributes and fragments">
        <p>
          Anything inside <code>{'{ }'}</code> is a JavaScript expression. That
          means you can compute values inline, but you cannot write an{" "}
          <code>if</code> statement or a <code>for</code> loop there. Move that
          logic above the <code>return</code>.
        </p>
        <CodeBlock
          label="Expressions allowed in JSX"
          code={`
            const name = "Tebatso";
            const items = ["a", "b"];

            return (
              <div>
                <p>{name}</p>                 {/* a variable */}
                <p>{name.toUpperCase()}</p>   {/* an expression */}
                <p>{items.length} items</p>   {/* computed value */}
                <p>{items.map((item) => item)}</p>
                {/*
                  An if statement would NOT work here:
                  { if (name) { ... } }
                */}
              </div>
            );
          `}
        />

        <p>
          Attributes can take literal strings (<code>alt="Logo"</code>) or
          expressions (<code>{'alt={label}'}</code>). For event handlers and most
          other props, use expressions.
        </p>

        <p>
          A <strong>fragment</strong> (<code>{'<> ... </>'}</code> or{" "}
          <code>{'<Fragment> ... </Fragment>'}</code>) lets a component return
          several elements without adding an extra wrapper to the DOM. This is
          why fragments exist.
        </p>
      </LessonSection>

      <LessonSection step={5} title="Example - a live JSX expression">
        <JSDemo />
        <p>
          The greeting, the colour of the badge and the message all come from a
          single piece of state. Change the input and watch several expressions
          update at once.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <ol>
          <li>
            Build a <code>RecipeCard</code> component that shows a title, a list
            of ingredients rendered with <code>map</code>, and a{" "}
            <code>Badge</code> whose text is a JSX expression.
          </li>
          <li>
            Render two <code>RecipeCard</code>s side by side. Use a fragment so
            you do not add unnecessary wrapper divs.
          </li>
          <li>
            Add an inline style object that changes the card background based on
            a boolean variable.
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="JSX gotchas">
          <ul style={{ margin: 0 }}>
            <li>
              Using <code>class</code> instead of <code>className</code>.
            </li>
            <li>
              Returning two sibling elements without a fragment or a parent.
            </li>
            <li>
              Writing <code>style="color: red"</code> (a string) instead of{" "}
              <code>{'style={{ color: "red" }}'}</code> (an object).
            </li>
            <li>
              Leaving a void tag unclosed: <code>{'<br>'}</code> instead of{" "}
              <code>{'<br />'}</code>.
            </li>
            <li>
              Putting statements like <code>if</code> inside JSX. Compute first,
              then render.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "What does JSX compile into?",
              answer:
                "Calls that create React elements (historically React.createElement, now often the automatic jsx runtime). It is JavaScript, not HTML.",
            },
            {
              question: "Why className instead of class?",
              answer:
                "JSX is JavaScript and class is a reserved word. React uses className as the DOM prop name.",
            },
            {
              question: "When do you need a fragment?",
              answer:
                "When a component needs to return multiple sibling elements but you do not want an extra element in the DOM.",
            },
            {
              question: "Can you put an if statement inside JSX?",
              answer:
                "No. JSX accepts expressions. Use a ternary, logical AND, or compute the value before the return statement.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Live example for Module 3. It shows JSX expressions, a dynamic className and
// an inline style - all driven by one state value.
// ---------------------------------------------------------------------------
function JSDemo() {
  const [name, setName] = useState("");
  const trimmed = name.trim();
  const displayName = trimmed || "friend";

  return (
    <Demo label="Live JSX expressions">
      <div className="field">
        <label htmlFor="jsx-name">Your name</label>
        <input
          id="jsx-name"
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Tebatso"
        />
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Hello, {displayName}!</h3>
        <p className="text-small text-muted">
          This text, the greeting above and the badge below are separate JSX
          expressions reading the same value.
        </p>
        <span
          className={`badge ${trimmed ? "badge--success" : "badge--warning"}`}
        >
          {trimmed ? "Name provided" : "Waiting for a name"}
        </span>
      </div>
    </Demo>
  );
}
