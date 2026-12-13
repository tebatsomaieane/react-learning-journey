// ============================================================================
// Module 8 - Forms and validation
// ----------------------------------------------------------------------------
// Forms are where users enter data. In React the standard approach is a
// "controlled component": the input's value comes from state, and every change
// writes back to state. This makes validation and resetting predictable.
// ============================================================================

import { useState } from "react";
import Callout from "../components/ui/Callout";
import CodeBlock from "../components/ui/CodeBlock";
import Demo from "../components/ui/Demo";
import LessonSection from "../components/ui/LessonSection";
import SelfCheck from "../components/ui/SelfCheck";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "",
  terms: false,
};

function validate(form) {
  const errors = {};

  if (form.name.trim().length < 2) {
    errors.name = "Please enter at least 2 characters.";
  }

  if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (form.password.length < 8 || !/\d/.test(form.password)) {
    errors.password = "Use at least 8 characters, including one number.";
  }

  if (!form.role) {
    errors.role = "Please choose a role.";
  }

  if (!form.terms) {
    errors.terms = "You must accept the terms to continue.";
  }

  return errors;
}

function RegistrationDemo() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  // One handler for every field. The input's `name` attribute decides which
  // key is updated; checkboxes use `checked` instead of `value`.
  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setForm((current) => ({ ...current, [name]: nextValue }));

    // Clear a field's error as soon as the user edits it.
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(null);
      return;
    }

    setSubmitted({ ...form });
    setForm(EMPTY_FORM);
    setErrors({});
  }

  return (
    <Demo label="Controlled form + validation">
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="reg-name">Full name</label>
          <input
            id="reg-name"
            name="name"
            className={"input" + (errors.name ? " is-invalid" : "")}
            value={form.name}
            onChange={handleChange}
            placeholder="Tebatso Maieane"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="field__error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            name="email"
            type="email"
            className={"input" + (errors.email ? " is-invalid" : "")}
            value={form.email}
            onChange={handleChange}
            placeholder="tebatso@example.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="field__error">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            name="password"
            type="password"
            className={"input" + (errors.password ? " is-invalid" : "")}
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password ? (
            <span className="field__error">{errors.password}</span>
          ) : (
            <span className="field__hint">Needs 8+ characters and one number.</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="reg-role">Role</label>
          <select
            id="reg-role"
            name="role"
            className="select"
            value={form.role}
            onChange={handleChange}
            aria-invalid={Boolean(errors.role)}
          >
            <option value="">Choose a role</option>
            <option value="developer">Developer</option>
            <option value="designer">Designer</option>
            <option value="manager">Product manager</option>
          </select>
          {errors.role && <span className="field__error">{errors.role}</span>}
        </div>

        <div className="field">
          <label className="row" style={{ gap: 8 }} htmlFor="reg-terms">
            <input
              id="reg-terms"
              name="terms"
              type="checkbox"
              checked={form.terms}
              onChange={handleChange}
            />
            I accept the terms
          </label>
          {errors.terms && <span className="field__error">{errors.terms}</span>}
        </div>

        <div className="row">
          <button className="btn" type="submit">
            Create account
          </button>
          <button
            className="btn btn--ghost"
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setErrors({});
              setSubmitted(null);
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {submitted && (
        <div className="card" style={{ marginTop: 16 }}>
          <strong className="text-small">Submitted (validation passed)</strong>
          <p className="text-small mb-0" style={{ marginTop: 6 }}>
            {submitted.name} · {submitted.email} · {submitted.role}
          </p>
        </div>
      )}
    </Demo>
  );
}

export default function Module08() {
  return (
    <div>
      <LessonSection step={1} title="Definition - controlled components">
        <p>
          A controlled component is a form element whose value is driven by React
          state. The input displays <code>state</code>, and its{" "}
          <code>onChange</code> handler writes the new text back to state. React is
          the single source of truth.
        </p>
        <CodeBlock
          label="A controlled input"
          code={`
            function NameField() {
              const [name, setName] = useState("");

              return (
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              );
            }
          `}
        />
        <p>
          An <strong>uncontrolled</strong> input keeps its value in the DOM and is
          read with a ref when needed. It is fine for simple cases, but controlled
          inputs are easier to validate, reset and keep consistent.
        </p>
      </LessonSection>

      <LessonSection step={2} title="Purpose - turn input into valid data">
        <p>
          A form is only useful if the data is trustworthy. Controlled components
          let you validate as the user types or on submit, show clear error
          messages, disable the submit button, and reset the form deterministically.
          React Hook Form and schema libraries like Zod (see the roadmap) build on
          these same ideas.
        </p>
      </LessonSection>

      <LessonSection step={3} title="Syntax - all the field types">
        <CodeBlock
          label="Input, textarea, select, checkbox, radio"
          code={`
            <input
              value={form.name}
              onChange={handleChange}
              name="name"
            />

            <textarea
              value={form.bio}
              onChange={handleChange}
              name="bio"
            />

            <select value={form.role} onChange={handleChange} name="role">
              <option value="">Choose</option>
              <option value="dev">Developer</option>
            </select>

            <input
              type="checkbox"
              checked={form.terms}
              onChange={handleChange}
              name="terms"
            />

            <input
              type="radio"
              checked={form.plan === "pro"}
              onChange={handleChange}
              name="plan"
              value="pro"
            />
          `}
        />
        <p>
          For text inputs, <code>textarea</code> and <code>select</code>, bind{" "}
          <code>value</code>. For checkboxes and radios, bind <code>checked</code>.
        </p>
      </LessonSection>

      <LessonSection step={4} title="Explanation - one handler for many fields">
        <p>
          Instead of writing a separate handler per field, give every input a{" "}
          <code>name</code> and use a single handler that reads{" "}
          <code>event.target.name</code> and <code>event.target.value</code>. This
          scales to any number of fields.
        </p>
        <CodeBlock
          label="The generic change handler"
          code={`
            function handleChange(event) {
              const { name, value, type, checked } = event.target;
              const nextValue = type === "checkbox" ? checked : value;

              setForm((current) => ({
                ...current,
                [name]: nextValue,
              }));
            }

            // [name] uses the input's name as a computed key.
          `}
        />

        <p>
          Validation is just a function that returns an errors object. If the
          object is empty, the form is valid. Keeping validation in a pure
          function means you can test it without rendering anything.
        </p>
        <CodeBlock
          label="Validation + submit"
          code={`
            function validate(form) {
              const errors = {};
              if (form.name.trim().length < 2) {
                errors.name = "Too short";
              }
              const emailLooksValid = /^\\S+@\\S+\\.\\S+$/.test(form.email);
              if (!emailLooksValid) errors.email = "Invalid email";
              return errors;
            }

            function handleSubmit(event) {
              event.preventDefault();
              const nextErrors = validate(form);
              setErrors(nextErrors);

              if (Object.keys(nextErrors).length === 0) {
                // send data, then reset the form
                setForm(EMPTY_FORM);
              }
            }
          `}
        />
      </LessonSection>

      <LessonSection step={5} title="Example - a validated registration form">
        <RegistrationDemo />
        <p className="text-small text-muted">
          Submit it empty to see every error, then fill it in and watch errors
          clear as you type. A successful submit shows the collected data and
          resets the form.
        </p>
      </LessonSection>

      <LessonSection step={6} title="Practice">
        <ol>
          <li>
            Add a "confirm password" field and validate that both passwords match.
          </li>
          <li>
            Add a character counter under the name field using{" "}
            <code>form.name.length</code>.
          </li>
          <li>
            Disable the submit button until the form is valid (call{" "}
            <code>validate(form)</code> during render).
          </li>
        </ol>
      </LessonSection>

      <LessonSection step={7} title="Common mistakes">
        <Callout variant="warning" title="Form pitfalls">
          <ul style={{ margin: 0 }}>
            <li>
              Forgetting <code>value</code> or <code>onChange</code>, which turns a
              controlled input into a read-only warning.
            </li>
            <li>
              Using <code>value</code> for a checkbox instead of{" "}
              <code>checked</code>.
            </li>
            <li>
              Mutating the form object directly instead of spreading it into a new
              object.
            </li>
            <li>
              Forgetting <code>event.preventDefault()</code>, so the page reloads on
              submit.
            </li>
            <li>
              Storing an error per input in separate state variables instead of one
              errors object.
            </li>
          </ul>
        </Callout>
      </LessonSection>

      <LessonSection step={8} title="Check your understanding">
        <SelfCheck
          items={[
            {
              question: "What makes an input 'controlled'?",
              answer:
                "Its value is driven by React state (value={state}) and its onChange handler updates that state. React, not the DOM, owns the value.",
            },
            {
              question: "Why bind checked instead of value on a checkbox?",
              answer:
                "Checkboxes represent a boolean on/off state. checked is the boolean; value is the string submitted when checked.",
            },
            {
              question: "How does one handler manage many fields?",
              answer:
                "Give each field a name attribute, then update state using a computed key: { ...form, [event.target.name]: event.target.value }.",
            },
            {
              question: "Why validate with a pure function?",
              answer:
                "It returns an errors object and has no side effects, so it is easy to reuse, test and call both on submit and during render.",
            },
          ]}
        />
      </LessonSection>
    </div>
  );
}
