// ============================================================================
// Module 1 - React foundations
// ----------------------------------------------------------------------------
// Goal: understand *what* React is, *why* it exists, and how a modern React app
// boots. This module is intentionally light on syntax and heavy on mental
// models, because those models make everything later make sense.
// ============================================================================

import CodeBlock from "../components/ui/CodeBlock";
import Callout from "../components/ui/Callout";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

// ---------------------------------------------------------------------------
// A small tree of components used by the live demo. None of these components
// hold state - they simply describe UI. That is the essence of React.
// ---------------------------------------------------------------------------

function ProductImage({ label }) {
  return (
    <div
      style={{
        height: 96,
        borderRadius: 12,
        display: "grid",
        placeItems: "center",
        color: "#fff",
        fontWeight: 700,
        fontSize: 12,
        letterSpacing: "0.08em",
        background: "linear-gradient(135deg, var(--primary), var(--accent))",
      }}
    >
      {label}
    </div>
  );
}

function PriceTag({ amount }) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

  return <span className="badge badge--success">{formatted}</span>;
}

function ProductCard() {
  return (
    <div className="card" style={{ maxWidth: 280 }}>
      <ProductImage label="PRODUCT" />
      <div className="row row--between" style={{ marginTop: 12 }}>
        <strong>Wireless headphones</strong>
        <PriceTag amount={89.5} />
      </div>
      <p className="text-small text-muted" style={{ margin: "4px 0 0" }}>
        Assembled from three small, reusable components.
      </p>
    </div>
  );
}

export default function Module01() {
  return (
    <div>
      <LessonSection step={1} title="Definition - what is React?">
        <p>
          React is an open-source <strong>JavaScript library</strong> for
          building user interfaces. It was created at Meta and is now maintained
          by Meta and a large community. You describe what the interface should
          look like for a given piece of data, and React keeps the browser DOM
          in sync with that description.
        </p>
        <p>
          React is not a language, a database or a CSS framework. It is not even
          a full framework on its own: it focuses on the <em>view</em> layer.
          Routing, data fetching and state libraries are separate choices you
          make around it.
        </p>

        <div className="grid grid--2" style={{ marginTop: 16 }}>
          <div className="card">
            <h4 className="mt-0">Library</h4>
            <p className="text-small mb-0">
              You call it. It gives you focused tools (components, hooks) and you
              decide how to structure the rest of the app. React is a library.
            </p>
          </div>
          <div className="card">
            <h4 className="mt-0">Framework</h4>
            <p className="text-small mb-0">
              It calls you. It defines the structure and conventions. Next.js is
              a framework built on top of React.
            </p>
          </div>
        </div>
      </LessonSection>

      <LessonSection step={2} title="Purpose - why does React exist?">
        <p>
          In plain JavaScript you update the DOM <em>imperatively</em>: you find
          an element, then change it by hand. As an interface grows, the number of
          manual steps grows with it, and keeping them all in sync becomes the
          hard part.
        </p>

        <CodeBlock
          label="Imperative (plain JavaScript)"
          code={`
            const label = document.querySelector("#count");
            let count = 0;

            button.addEventListener("click", () => {
              count = count + 1;
              label.textContent = count;      // remember to update every place
              document.title = "Count: " + count; // and every other place
            });
          `}
        />

        <p>
          React flips this around. You write <em>declarative</em> code: describe
          what the UI should look like for the current state, and React works out
          the minimal DOM changes needed to get there.
        </p>

        <CodeBlock
          label="Declarative (React)"
          code={`
            function Counter() {
              const [count, setCount] = useState(0);

              return (
                <button onClick={() => setCount(count + 1)}>
                  Count: {count}
                </button>
              );
            }
          `}
        />

        <Callout variant="info" title="The big win">
          <p style={{ margin: 0 }}>
            You stop thinking about <em>how</em> to update the DOM and start
            thinking about <em>what</em> the UI should show. React handles the
            "how", which is the part that gets messy.
          </p>
        </Callout>

        <p>The main benefits, in order of importance:</p>
        <ul>
          <li>
            <strong>Components.</strong> Interfaces are built from small,
            reusable, independent pieces.
          </li>
          <li>
            <strong>Predictable updates.</strong> The UI is a function of state:
            same state, same output.
          </li>
          <li>
            <strong>Efficient rendering.</strong> React updates only what changed.
          </li>
          <li>
            <strong>Ecosystem.</strong> A huge community, tooling and learning
            resources.
          </li>
        </ul>
      </LessonSection>

      <LessonSection step={3} title="The virtual DOM and reconciliation">
        <p>
          The "virtual DOM" is a lightweight JavaScript representation of the UI.
          When state changes, React builds a new tree, compares it with the
          previous one, and computes the smallest set of real DOM operations.
          This comparison process is called <strong>reconciliation</strong>.
        </p>
        <ol>
          <li>State changes and a component re-renders.</li>
          <li>React creates a new virtual tree (cheap, in memory).</li>
          <li>It diffs the new tree against the previous tree.</li>
          <li>It applies only the necessary changes to the real DOM.</li>
        </ol>
        <Callout variant="warning" title="A common myth">
          <p style={{ margin: 0 }}>
            React is not "fast because of the virtual DOM" in a vacuum. The real
            benefit is that it makes updating the DOM <em>predictable and
            maintainable</em>. Well-written plain JavaScript can be just as fast.
          </p>
        </Callout>
        <p>
          A <strong>Single Page Application (SPA)</strong> is a related idea:
          the browser loads one HTML page, and JavaScript swaps the content as
          the user navigates. React fits this model naturally. You will build a
          tiny SPA router yourself later in this repo (see{" "}
          <code>src/hooks/useHashRoute.js</code>).
        </p>
      </LessonSection>

      <LessonSection step={4} title="Syntax - your first component">
        <CodeBlock
          label="A minimal component (src/components/Hello.jsx)"
          code={`
            function Hello() {
              return <h1>Hello, React!</h1>;
            }

            export default Hello;
          `}
        />

        <p>Line by line:</p>
        <ul>
          <li>
            <code>function Hello()</code> declares a normal JavaScript function.
            In React, a function that returns JSX is a component.
          </li>
          <li>
            <code>return ( ... )</code> returns the UI description. The
            parentheses let the JSX span multiple lines.
          </li>
          <li>
            <code>{'<h1>Hello, React!</h1>'}</code> is JSX: it looks like HTML
            but is JavaScript syntax that React converts into elements.
          </li>
          <li>
            <code>export default Hello</code> makes the component importable
            from other files.
          </li>
        </ul>

        <Callout variant="info" title="Where does it start?">
          <p style={{ marginBottom: 8 }}>
            Every React app has one entry point. In this project it is{" "}
            <code>src/main.jsx</code>:
          </p>
          <CodeBlock
            label="src/main.jsx"
            code={`
              import { StrictMode } from "react";
              import { createRoot } from "react-dom/client";
              import App from "./App.jsx";

              createRoot(document.getElementById("root")).render(
                <StrictMode>
                  <App />
                </StrictMode>
              );
            `}
          />
          <p style={{ margin: 0 }}>
            <code>createRoot</code> takes over the <code>#root</code> element,
            and <code>render</code> mounts the component tree inside it.
            <code>StrictMode</code> is a development-only helper that surfaces
            potential problems. It intentionally double-invokes some functions in
            development to help you catch side effects.
          </p>
        </Callout>
      </LessonSection>

      <LessonSection step={5} title="Example - components composing components">
        <p>
          The live demo below is one `ProductCard` built from two smaller
          components, `ProductImage` and `PriceTag`. This is{" "}
          <strong>composition</strong>: small pieces combined into larger ones.
        </p>

        <Demo label="Live component composition">
          <ProductCard />
        </Demo>

        <CodeBlock
          label="Composition in one file"
          code={`
            function ProductImage({ label }) {
              return <div className="thumb">{label}</div>;
            }

            function PriceTag({ amount }) {
              return <span>Price: {amount}</span>;
            }

            function ProductCard() {
              return (
                <article>
                  <ProductImage label="PRODUCT" />
                  <h3>Wireless headphones</h3>
                  <PriceTag amount={89.5} />
                </article>
              );
            }
          `}
        />
        <p>
          You will replace those placeholder props with a real data model in
          Module 4. For now, notice the shape: big interfaces are just small
          components nested together.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <p>Do these in your own editor before moving on:</p>
        <ol>
          <li>
            Write a <code>Footer</code> component that returns a small{" "}
            <code>{'<footer>...</footer>'}</code> and render it inside{" "}
            <code>App</code>.
          </li>
          <li>
            Split that footer into a <code>FooterLinks</code> component and a{" "}
            <code>Copyright</code> component, then compose them.
          </li>
          <li>
            Open the browser DevTools, inspect the page, and find the rendered
            component tree with the React Developer Tools extension.
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="Watch out for these">
          <ul style={{ margin: 0 }}>
            <li>
              <strong>Lowercase components.</strong> <code>{'<welcome />'}</code>{" "}
              is treated as an HTML tag. Component names must start with a
              capital letter: <code>{'<Welcome />'}</code>.
            </li>
            <li>
              <strong>Returning siblings.</strong> A component must return one
              root node. Wrap siblings in a fragment:{" "}
              <code>{'<> ... </>'}</code>.
            </li>
            <li>
              <strong>Calling components like functions.</strong> Write{" "}
              <code>{'<Welcome />'}</code>, not <code>{'Welcome()'}</code>. React
              needs to own the rendering and reconciliation.
            </li>
            <li>
              <strong>Confusing React with a framework.</strong> React handles
              the view. Routing, forms, data fetching are separate tools (some
              built in, some not).
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "Is React a programming language?",
              answer:
                "No. React is a JavaScript library for building user interfaces. You write JavaScript (and JSX) with it.",
            },
            {
              question: "What does 'declarative' mean in practice?",
              answer:
                "You describe what the UI should look like for the current state. React compares the new description with the previous one and updates the real DOM for you.",
            },
            {
              question: "What is reconciliation?",
              answer:
                "The process where React diffs the new virtual tree against the previous one and applies the minimal set of real DOM changes.",
            },
            {
              question: "Which function mounts a React tree in React 19?",
              answer:
                "createRoot(...).render(...). It replaces the older ReactDOM.render API.",
            },
            {
              question: "Why does a component name need a capital letter?",
              answer:
                "JSX uses capitalisation to tell custom components apart from lowercase HTML tags. <welcome /> becomes an HTML element; <Welcome /> renders your component.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
