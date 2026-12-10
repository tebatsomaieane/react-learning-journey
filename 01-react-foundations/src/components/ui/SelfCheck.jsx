// ============================================================================
// SelfCheck.jsx
// ----------------------------------------------------------------------------
// The "assessment" half of each lesson: a set of questions whose answers are
// hidden behind native <details> elements. Using <details> means the browser
// handles the open/closed state for us - no JavaScript required - which is a
// good reminder to reach for platform features before adding state.
// ============================================================================

export default function SelfCheck({ items }) {
  return (
    <div className="self-check">
      {items.map((item, index) => (
        <details className="self-check__item" key={item.question}>
          <summary>
            {index + 1}. {item.question}
          </summary>
          <p className="self-check__answer">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
