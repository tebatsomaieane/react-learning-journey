// ============================================================================
// LessonSection.jsx
// ----------------------------------------------------------------------------
// Every lesson follows the same 8-part structure (Definition, Purpose, Syntax,
// Explanation, Examples, Practice, Common mistakes, Assessment). This component
// renders one numbered section so the structure is enforced by the UI rather
// than remembered by the author.
// ============================================================================

export default function LessonSection({ step, title, children }) {
  return (
    <section className="lesson-section">
      <div className="lesson-section__head">
        {step != null && (
          <span className="lesson-section__step" aria-hidden="true">
            {step}
          </span>
        )}
        <h2 className="lesson-section__title">{title}</h2>
      </div>
      <div className="lesson-section__body">{children}</div>
    </section>
  );
}
